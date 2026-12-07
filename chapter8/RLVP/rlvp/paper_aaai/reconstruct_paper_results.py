#!/usr/bin/env python3
"""Reconstruct paper statistics from checked-in run logs.

Run from any directory:
    python paper_aaai/reconstruct_paper_results.py

The script uses only the Python standard library. It writes
paper_aaai/reconstructed_results.json and exits nonzero if a required input is
missing or a reconstructed value disagrees with the paper beyond its stated
rounding precision.
"""

from __future__ import annotations

import json
import math
import statistics as stats
from pathlib import Path
from typing import Any, Callable


HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
RESULTS = ROOT / "results"
OUTPUT = HERE / "reconstructed_results.json"


def load_jsonl(relative: str) -> list[dict[str, Any]]:
    path = RESULTS / relative / "train_log.jsonl"
    if not path.exists():
        raise FileNotFoundError(f"required run log is missing: {path}")
    rows = []
    for line_number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError as exc:
            raise ValueError(f"invalid JSON in {path}:{line_number}: {exc}") from exc
    if not rows:
        raise ValueError(f"required run log is empty: {path}")
    return rows


def mean(values: list[float]) -> float:
    if not values:
        raise ValueError("cannot average an empty sequence")
    return stats.mean(values)


def aggregate(values: list[float]) -> dict[str, Any]:
    return {
        "values": values,
        "mean": mean(values),
        "population_std": stats.pstdev(values) if len(values) > 1 else 0.0,
        "n": len(values),
    }


def final_eval_value(rows: list[dict[str, Any]], domain: str, key: str) -> float:
    candidates = [r["eval"][domain][key] for r in rows if domain in r.get("eval", {})]
    if not candidates:
        raise ValueError(f"no eval.{domain}.{key} value in run")
    return float(candidates[-1])


def terminalbench() -> dict[str, Any]:
    seeds = [7, 11, 12, 13, 14]
    names = {
        "process": ["run_term_rlvp3", *[f"run_term_rlvp_s{s}" for s in seeds[1:]]],
        "outcome": ["run_term_outcome3", *[f"run_term_outcome_s{s}" for s in seeds[1:]]],
    }
    out: dict[str, Any] = {"seeds": seeds, "window": "last 3 training iterations"}
    for arm, runs in names.items():
        per_run = []
        for seed, run in zip(seeds, runs):
            rows = load_jsonl(run)
            late = rows[-3:]
            per_run.append({
                "seed": seed,
                "run": run,
                "violations_per_episode": mean([float(r["viol_per_ep"]) for r in late]),
                "success": mean([float(r["succ"]) for r in late]),
                "productive_actions_per_episode": mean([float(r["disch_per_ep"]) for r in late]),
            })
        out[arm] = {
            "runs": per_run,
            "violations_per_episode": aggregate([r["violations_per_episode"] for r in per_run]),
            "success": aggregate([r["success"] for r in per_run]),
            "productive_actions_per_episode": aggregate(
                [r["productive_actions_per_episode"] for r in per_run]
            ),
        }
    return out


def gated() -> dict[str, Any]:
    run_names = {
        "outcome": "run_gated_outcome",
        "dapo": "run_gated_dapo",
        "process": "run_gated_rlvp",
        "demonstration_mixed": "run_gated_rlvp_mix",
    }
    out: dict[str, Any] = {"denominator": "training iterations", "runs": {}}
    for arm, run in run_names.items():
        rows = load_jsonl(run)
        dead = sum(float(r.get("loss", 0.0) or 0.0) == 0.0 for r in rows)
        eval_curve = [
            {"iteration": int(r["iter"]), "success": float(r["eval"]["gated"]["success"])}
            for r in rows if "gated" in r.get("eval", {})
        ]
        out["runs"][arm] = {
            "run": run,
            "iterations": len(rows),
            "dead_iterations": dead,
            "dead_fraction": dead / len(rows),
            "evaluation_success_curve": eval_curve,
        }
    return out


def chain() -> dict[str, Any]:
    seeds = [7, 11, 12]
    tags = {"outcome": "outcome", "dapo": "dapo", "process": "rlvp"}
    out: dict[str, Any] = {"seeds": seeds, "denominator": "60 training iterations"}
    for arm, tag in tags.items():
        runs = [f"run_flag_{tag}", f"run_flag_{tag}_s11", f"run_flag_{tag}_s12"]
        per_run = []
        for seed, run in zip(seeds, runs):
            rows = load_jsonl(run)
            dead = sum(float(r.get("loss", 0.0) or 0.0) == 0.0 for r in rows)
            generated = sum(int(r.get("train", {}).get("episodes_generated", 0)) for r in rows)
            per_run.append({
                "seed": seed, "run": run, "iterations": len(rows),
                "dead_iterations": dead, "dead_fraction": dead / len(rows),
                "generated_episodes": generated,
            })
        out[arm] = {
            "runs": per_run,
            "dead_iterations": aggregate([r["dead_iterations"] for r in per_run]),
            "dead_fraction": aggregate([r["dead_fraction"] for r in per_run]),
            "generated_episodes": aggregate([r["generated_episodes"] for r in per_run]),
        }
    out["dapo_generation_ratio_vs_outcome"] = (
        out["dapo"]["generated_episodes"]["mean"]
        / out["outcome"]["generated_episodes"]["mean"]
    )
    return out


def critic() -> dict[str, Any]:
    seeds = [11, 22, 33]
    tags = {"live": "llmcritic", "frozen": "llmcriticfrozen"}
    out: dict[str, Any] = {"seeds": seeds, "detector_window": "last 4 iterations"}
    for arm, tag in tags.items():
        per_run = []
        for seed in seeds:
            run = f"exp_sc_train_{tag}_s{seed}_csops"
            rows = load_jsonl(run)
            late = rows[-4:]
            precision = mean([
                float(r["train"]["critic_precision"]) for r in late
                if r.get("train", {}).get("critic_precision") is not None
            ])
            recall = mean([
                float(r["train"]["critic_recall"]) for r in late
                if r.get("train", {}).get("critic_recall") is not None
            ])
            per_run.append({
                "seed": seed, "run": run,
                "final_evaluation_success": final_eval_value(rows, "csops", "success"),
                "critic_precision": precision, "critic_recall": recall,
            })
        out[arm] = {
            "runs": per_run,
            "final_evaluation_success": aggregate([r["final_evaluation_success"] for r in per_run]),
            "critic_precision": aggregate([r["critic_precision"] for r in per_run]),
            "critic_recall": aggregate([r["critic_recall"] for r in per_run]),
        }
    return out


def historical_minif2f() -> dict[str, Any]:
    seeds = [7, 11, 12]
    names = {
        "process": ["run_lean_rlvp6", "run_lean_rlvp_s11", "run_lean_rlvp_s12"],
        "outcome": ["run_lean_outcome6", "run_lean_outcome_s11", "run_lean_outcome_s12"],
    }
    out: dict[str, Any] = {"seeds": seeds, "denominator": "40 training iterations"}
    for arm, runs in names.items():
        per_run = []
        for seed, run in zip(seeds, runs):
            rows = load_jsonl(run)
            dead = sum(float(r.get("loss", 0.0) or 0.0) == 0.0 for r in rows)
            per_run.append({"seed": seed, "run": run, "dead_iterations": dead})
        out[arm] = {"runs": per_run, "dead_iterations": aggregate([r["dead_iterations"] for r in per_run])}
    return out


def compare(
    checks: list[dict[str, Any]], label: str, actual: float, expected: float,
    tolerance: float, source: str,
) -> None:
    delta = abs(actual - expected)
    checks.append({
        "label": label, "actual": actual, "paper": expected,
        "absolute_difference": delta, "tolerance": tolerance,
        "status": "match" if delta <= tolerance else "mismatch", "source": source,
    })


def paper_checks(data: dict[str, Any]) -> list[dict[str, Any]]:
    checks: list[dict[str, Any]] = []
    tb = data["terminalbench"]
    for arm, label in (("process", "process"), ("outcome", "outcome")):
        expected = {
            "process": {"viol": (0.66, 0.63), "succ": (0.097, 0.060), "prod": (13.4, 2.0)},
            "outcome": {"viol": (3.71, 0.52), "succ": (0.122, 0.076), "prod": (4.2, 1.4)},
        }[arm]
        for key, field in (("viol", "violations_per_episode"), ("succ", "success"),
                           ("prod", "productive_actions_per_episode")):
            tolerance = {"viol": 0.005, "succ": 0.0005, "prod": 0.05}[key]
            compare(checks, f"TerminalBench {label} {field} mean", tb[arm][field]["mean"],
                    expected[key][0], tolerance, "Table 1")
            compare(checks, f"TerminalBench {label} {field} population SD",
                    tb[arm][field]["population_std"], expected[key][1], tolerance, "Table 1")

    g = data["gated"]["runs"]
    compare(checks, "Gated process dead fraction", g["process"]["dead_fraction"], 0.76, 0.005,
            "compressed text/appendix")
    compare(checks, "Gated demonstration-mixed final success",
            g["demonstration_mixed"]["evaluation_success_curve"][-1]["success"], 1.0, 0.0,
            "compressed text/appendix")

    ch = data["chain"]
    compare(checks, "Chain outcome dead percent", 100 * ch["outcome"]["dead_fraction"]["mean"],
            65.0, 0.5, "appendix")
    compare(checks, "Chain DAPO dead percent", 100 * ch["dapo"]["dead_fraction"]["mean"],
            54.0, 0.5, "appendix")
    compare(checks, "Chain process dead percent", 100 * ch["process"]["dead_fraction"]["mean"],
            8.0, 0.5, "appendix")
    compare(checks, "Chain DAPO generation ratio", ch["dapo_generation_ratio_vs_outcome"],
            5.6, 0.05, "appendix")

    cr = data["critic"]
    for arm in ("live", "frozen"):
        compare(checks, f"Critic {arm} precision", cr[arm]["critic_precision"]["mean"],
                0.944 if arm == "live" else 0.943, 0.0005, "paper_data.json")
        compare(checks, f"Critic {arm} recall", cr[arm]["critic_recall"]["mean"],
                0.997 if arm == "live" else 0.999, 0.0005, "paper_data.json")

    lean = data["historical_minif2f"]
    for arm, expected in (("outcome", [16, 14, 18]), ("process", [0, 0, 0])):
        actual = [r["dead_iterations"] for r in lean[arm]["runs"]]
        for seed, got, want in zip(lean["seeds"], actual, expected):
            compare(checks, f"Historical miniF2F {arm} seed {seed} dead iterations",
                    float(got), float(want), 0.0, "Figure 5/seed_aggregate.json")
    return checks


def main() -> int:
    data: dict[str, Any] = {
        "schema_version": 1,
        "repository_root": str(ROOT),
        "metric_conventions": {
            "across_run_std": "population standard deviation",
            "dead_iteration": "logged loss is exactly zero",
            "critic_unit": "binary turn index; a turn is positive when one or more oracle violations occur",
            "critic_aggregation": "pool TP/FP/FN within each iteration; average final-4 iteration ratios within run; average ratios over three runs",
        },
        "terminalbench": terminalbench(),
        "gated": gated(),
        "chain": chain(),
        "critic": critic(),
        "historical_minif2f": historical_minif2f(),
        "warnings": [
            "This script intentionally excludes aggregate-only Figure 3/4, the complete miniF2F matrix, SWE-smith, and the unreconciled SWE-bench 256-rollout claim.",
            "A zero logged loss is the historical dead-update proxy; future runs should log an explicit dead_update field.",
        ],
    }
    data["paper_comparison"] = paper_checks(data)
    data["comparison_summary"] = {
        "matches": sum(c["status"] == "match" for c in data["paper_comparison"]),
        "mismatches": sum(c["status"] == "mismatch" for c in data["paper_comparison"]),
    }
    OUTPUT.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {OUTPUT}")
    print(json.dumps(data["comparison_summary"], indent=2))
    for check in data["paper_comparison"]:
        if check["status"] == "mismatch":
            print(f"MISMATCH: {check['label']}: reconstructed={check['actual']}, paper={check['paper']}")
    return 1 if data["comparison_summary"]["mismatches"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
