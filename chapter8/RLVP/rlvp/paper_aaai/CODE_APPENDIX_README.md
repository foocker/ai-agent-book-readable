# Anonymous Code and Data Appendix

This archive contains the code and data resources for the submitted paper. It
is an anonymous snapshot of the authoritative research repository; paths below
are relative to the archive root. For the novel controlled datasets, the
deterministic generators and the seed-based training and held-out split
definitions constitute the distributed data appendix: they reproduce every
instance used by the corresponding experiment protocols.

## Contents

- `rlvp/`: GRPO training, token-local credit assignment, deterministic
  verifiers, benchmark adapters, and the novel FileOps, CSOps, Chain, and
  Gated task generators in `rlvp/envs/`.
- `scripts/`: experiment launchers, dataset selection/filtering, evaluation,
  and aggregation programs.
- `tests/`: verifier and credit-assignment tests.
- `leanprove/`, `termbench/`, and `swegym/`: benchmark-specific
  loaders, preprocessing, task selection, and validation utilities.
- `paper_aaai/figures/`: programs used to analyze results and generate the
  paper's figures and tables, plus their compact machine-readable inputs.
- `paper_aaai/reconstruct_paper_results.py`: deterministic reconstruction and
  numeric checks for reported results whose run records are included.
- `results/`: the compact set of run logs and configurations consumed by the
  reconstruction utility.
- `requirements.txt`: Python dependencies.
- `LICENSE`: MIT license permitting free research use.

## Novel datasets and splits

The novel controlled datasets are generated deterministically from integer
seeds rather than stored as redundant collections of serialized instances.
`rlvp/envs/fileops.py`, `rlvp/envs/csops.py`, and `rlvp/envs/gated.py` contain
the complete generators; Chain tasks are composed by the FileOps generator.
The experiment drivers in `scripts/` record the seed conventions and task
selection used for training and evaluation. The main paper identifies the
evaluation sets as fixed held-out sets. Together, these generators and split
definitions specify the complete novel data used by the paper.

External benchmarks are not redistributed where their own distribution terms
or packages govern access. Their loaders, filters, fixed selections where
available, and preprocessing code are included so the evaluated subsets can
be reconstructed from the cited public sources.

## Preprocessing

No learned or opaque preprocessing pipeline is used. Dataset acquisition,
filtering, task selection, and conversion are implemented in the benchmark
loaders and experiment scripts included above. In particular, SWE-bench
small-patch filtering and reachability analysis are in `rlvp/swe_adapter.py`
and `scripts/ec_f2p.py`; miniF2F loading/filtering is in
`leanprove/load_minif2f.py`; TerminalBench task selection is in
`scripts/termbench_train.py`; and tau-bench task selection is in
`scripts/tau2_train.py` and `scripts/tau2_eval.py`.

## Reproduction map

The paper's semantic LaTeX labels are referenced directly in implementation
comments. Start with `rlvp/grpo.py`, `rlvp/rollout.py`, and
`scripts/recipe_run.py`. Benchmark-specific experiment drivers in `scripts/`
contain their executed configurations and point to the corresponding adapters.

Run the lightweight unit tests with:

```bash
python3 tests/test_rules.py
python3 tests/test_credit.py
```

From the archive root, reconstruct the supported displayed values with:

```bash
python3 paper_aaai/reconstruct_paper_results.py
```

Some experiments require external benchmark packages, model weights, Docker,
Lean, or a CUDA GPU. These dependencies are documented in `requirements.txt`
and the relevant adapter or experiment driver.

## Scope and limitations

The combined code-and-data appendix contains all repository source needed to
conduct and analyze the reported experiment families and to regenerate the
novel controlled datasets. Large model checkpoints and run outputs not
consumed by the reconstruction utility are intentionally excluded and can be
regenerated. A small number of historical results survive only as aggregates;
the archive does not represent missing historical run records as recoverable.
This limitation concerns archived experimental outputs, not omission of the
implementing source code.

The complete source snapshot will be made public upon publication under the
included MIT license.
