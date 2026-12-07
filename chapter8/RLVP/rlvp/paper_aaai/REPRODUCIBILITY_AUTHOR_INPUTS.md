# Reproducibility Checklist: Author Information Request

This is the single internal working document for unresolved reproducibility
checklist inputs. It records the current state of items 4.2, 4.7, 4.8, 4.10,
and 4.13; the facts already recovered; the remaining author, archive, or
training-environment inputs; and where verified information should be added.
It is excluded from the anonymous code-and-data appendix. Resolved checklist
items and editing history are intentionally not tracked here.

## 4.13: Final hyperparameters for every reported configuration

### Current location in the paper

- `AnonymousSubmission2027.tex`, **Experimental setup**, configuration
  paragraph beginning “Controlled recipe runs use Qwen3-4B for 60
  iterations.”
- The same section's preceding paragraphs provide model families, run counts,
  metric conventions, and experiment-specific evaluation windows.
- Checklist status: **partial**, under Computational Experiments item 4.13.

### Already recovered

- **Shared controlled configuration:** Qwen3 models; 60 iterations; 16 tasks
  per iteration; group size 8; AdamW with learning rate `6e-6`, betas
  `(0.9, 0.95)`, and zero weight decay; three inner epochs; warmup 5; clipping
  epsilon `0.2`; gradient clipping `1.0`; temperature `1.1`; training-task
  seeds 0--499; 24 evaluation tasks beginning at seed 1000; evaluation every
  10 iterations with two rollouts per task.
- **Controlled recipe arms:** Qwen3-4B, 60 iterations, generation batch 48.
  The full recipe uses `lambda=0.5`, `beta=0.5`, scripted mixing, token-local
  script credit, and annealing after iteration 40. Outcome, penalty-only,
  no-mixing, and omission arms are explicitly defined in
  `scripts/recipe_run.py`.
- **TerminalBench:** Qwen3-4B; group size 6; four tasks/iteration; 15 steps;
  40 executed iterations; AdamW `2e-5`; two inner epochs; warmup 3; LoRA
  rank/alpha 32/64; temperature 1.0; maximum 200 generated tokens per turn and
  3,500 episode tokens; `lambda=beta=0.25`.
- **Historical Lean:** Qwen3-4B; group size 6; four theorems/iteration; 10
  steps; AdamW `2e-5`; two inner epochs; warmup 3; LoRA 32/64; and
  `lambda=beta=0.25`.
- **Principal 30B miniF2F trainer:** group size 8; six theorems/iteration;
  eight steps; 30 reported iterations; LoRA 32/64 on attention projections;
  4-bit NF4 backward model and FP8 vLLM rollout model; Muon learning rate
  `5e-3` or AdamW `3e-5`; temperature 1.0; maximum 200 generated tokens;
  warmup 5; micro-token budget 2,048; and divergence thresholds now defined in
  the paper.
- **SWE-smith:** Qwen3-8B; 20 iterations; three tasks/iteration; group size 6;
  20 steps; AdamW `2e-5`; two inner epochs; warmup 3; LoRA 32/64; temperature
  1.0; maximum 320 generated tokens and 4,096 episode tokens;
  `lambda=beta=0.25`.
- **Tau-bench base trainer:** Qwen3-4B policy and user model; 30 default
  iterations; four tasks/iteration; group size 6; 10 steps; AdamW `2e-5`; two
  inner epochs; warmup 3; LoRA 32/64; temperature 1.0; and
  `lambda=beta=0.25`. Individual tiers override iterations, annealing, and rule
  mode.
- **Same-model critic:** 24 iterations; eight tasks/iteration; group size 8;
  AdamW `1e-5`; two inner epochs; LoRA rank 16; temperature 1.0; generation
  batch 4; final evaluation on 16 tasks with two rollouts each.

### Author knowledge or archived evidence still needed

1. **Controlled recipe, Figures 3--4**
   - Confirm that the five-run campaign used the current
     `scripts/recipe_run.py` settings without unrecorded command-line, source,
     or environment overrides.
   - Provide the five run identifiers/seeds per displayed arm.
   - Confirm the final checkpoint/evaluation iteration used for each bar.

2. **Principal miniF2F matrix, Figure 6**
   - Provide the exact launch command or saved configuration for every 4B and
     30B configuration: aligned Muon, outcome Muon, and outcome AdamW.
   - Confirm, per model scale: model checkpoint/revision; optimizer; learning
     rate; iterations; group size; theorems per iteration; maximum proof steps;
     LoRA rank/alpha/dropout/target modules; quantization; warmup; clipping;
     micro-token budget; sampling temperature; maximum generated tokens; and
     reward coefficients.
   - Provide the five run identifiers per configuration and identify which
     runs were classified as divergence aborts.
   - Confirm that all runs used the currently documented divergence rule.

3. **SWE-smith behavioral comparison**
   - Confirm that the reported runs used the current
     `scripts/swesmith_train.py` settings without overrides.
   - Provide the four original run directories/configurations: outcome and
     process arms for identifiers 7 and 11.
   - Provide or identify the exact `slice.json` and selected 60 instance IDs.

4. **Tau-bench boundary experiments**
   - Map every reported tier/arm to its exact run directory and launch command.
   - Confirm iterations, annealing point, rule mode, policy-prompt setting,
     training/evaluation task IDs, evaluation `k`, and averaging window.
   - Identify the tau2 package/dataset revision used.

5. **Aggregate-only or historical claims**
   - Confirm whether any reported configuration differed from the current
     source defaults because the source was edited after the run.
   - For each difference, provide the executed value or state that it cannot be
     recovered. Do not substitute current defaults for unknown historical
     values.

### Desired output

An author-verified configuration record covering every reported configuration.
It should capture `result`, `model/revision`, `data/split`, `optimizer`,
`learning rate`, `iterations`, `tasks per iteration`, `group size`, `maximum
steps/tokens`, `temperature/top-p`, `LoRA/quantization`, `epochs`, `warmup`,
`clipping`, `reward coefficients/annealing`, `evaluation protocol`, and `run
IDs`. The exhaustive record may be a compact machine-readable JSON/CSV file or
an appendix table; it does not need to occupy a dedicated table in the
seven-page main body.

### Where the finished result should go

- Integrate only the missing high-value settings into the existing compact
  prose in `AnonymousSubmission2027.tex`; do not add a dedicated main-paper
  table solely for checklist compliance.
- Put the exhaustive record, including per-arm overrides and run IDs, in the
  submitted reproducibility/supplementary appendix and as an immutable
  machine-readable manifest in the anonymous code-and-data appendix.
- Change checklist item 4.13 from **partial** to **yes** only after every
  reported configuration is represented and the resulting submission
  materials satisfy AAAI's interpretation of what the paper must list.

## 4.7: Randomness and seed setting

### Current location in the paper

- `AnonymousSubmission2027.tex`, **Experimental setup**, in the first setup
  paragraph beginning with the sentence “Run identifiers seed Python task
  sampling.”
- The following run-count paragraph records how many independent runs support
  each result, but not every missing identifier.
- Checklist status: **partial**, under Computational Experiments item 4.7.

### Already recovered

- The main paper now states that run identifiers seed Python task sampling.
- TerminalBench, Lean, miniF2F, and SWE-smith explicitly call
  `torch.manual_seed`; controlled and same-model-critic runs pass the run
  identifier as `data_seed` to Python task sampling.
- Known identifiers are TerminalBench `{7,11,12,13,14}`, historical Lean
  `{7,11,12}`, controlled-chain `{7,11,12}`, SWE-smith `{7,11}`, and
  live/frozen critics `{11,22,33}`.
- MiniF2F and the SWE reachability probe use vLLM without an explicit serving
  seed. Controlled and tau-bench rollout sampling is also not explicitly
  seeded. These runs are independent stochastic executions, not deterministic
  replays.
- The paper now communicates this limitation and does not claim exact replay.

### Author knowledge or archived evidence still needed

1. Provide the exact run identifiers for every multi-run result, especially:
   - the five controlled-recipe runs per displayed arm;
   - the five runs per principal miniF2F configuration;
   - the three pure-penalty/fulfillment-sweep runs;
   - any repeated tau-bench configurations not already documented.
2. Confirm whether launch scripts, environment variables, distributed
   workers, vLLM, CUDA, NumPy, or any benchmark simulator received additional
   seeds not visible in the checked-in trainers.
3. Confirm whether deterministic-algorithm settings were enabled in PyTorch or
   CUDA. If not, explicitly record that GPU kernels were not required to be
   deterministic.
4. Confirm whether model initialization was identical across runs and only
   rollout/task randomness varied, or whether any adapters/checkpoints were
   independently initialized.
5. For external simulators such as tau-bench, identify any simulator/user-model
   randomness and whether it was seeded.

### Desired output

For each experiment family, record:

`run IDs`, `Python RNG seed`, `PyTorch CPU/CUDA seed`, `NumPy seed`,
`serving-engine seed`, `environment/simulator seed`, `task-sampling method`,
and `exactly replayable: yes/no and why`.

### Where the finished result should go

- Keep the concise RNG and non-replayability statement in the main
  experimental setup of `AnonymousSubmission2027.tex`.
- Add the complete per-family seed table to the submitted reproducibility
  appendix and the anonymous code appendix README/configuration manifest.
- Preserve actual run identifiers in immutable result manifests rather than
  relying only on directory-name conventions.
- Change checklist item 4.7 to **yes** only after all multi-run campaigns and
  simulator RNGs are accounted for.

## 4.8: Computing infrastructure

### Current location in the paper

- `AnonymousSubmission2027.tex`, **Experimental setup**, first setup
  paragraph: “We run all experiments on a single NVIDIA RTX PRO 6000 Blackwell
  GPU with 96 GB of memory.”
- No other main-paper passage currently specifies CPU, host RAM, OS, Python,
  driver/CUDA, framework, container, or benchmark-toolchain versions.
- Checklist status: **partial**, under Computational Experiments item 4.8.

This item should be completed from the actual training machine, environment
export, or immutable job logs—not from the current paper-editing computer.

### Already recovered

- The paper states that experiments used one NVIDIA RTX PRO 6000 Blackwell GPU
  with 96 GB of GPU memory.
- The repository reports PyTorch tested at 2.10 with CUDA 12.8, Transformers
  tested at 4.57, PEFT tested at 0.19, and vLLM tested at 0.19. These are useful
  leads but are not yet verified as the environments used for every reported
  run and therefore must not yet be presented as executed infrastructure.
- No verified CPU, host-memory, OS, kernel, Python, driver, container-runtime,
  Lean/Mathlib, or complete benchmark-version record is currently available.

### Information to capture from the training environment

1. **Host hardware**
   - CPU manufacturer and exact model.
   - Number of physical cores/logical processors used.
   - Total host RAM.
   - Storage type only if it materially affected benchmark/container execution.
2. **Operating environment**
   - Operating system/distribution and version.
   - Kernel version.
   - Container runtime and version (Docker/Podman), where applicable.
3. **GPU stack**
   - Exact GPU model and count.
   - NVIDIA driver version.
   - CUDA runtime/toolkit version.
   - cuDNN version if used directly or reported by the framework.
4. **Language and ML stack**
   - Python version.
   - PyTorch, Transformers, PEFT, vLLM, bitsandbytes, NumPy, and Muon
     implementation/revision.
   - Any FlashAttention, Triton, Accelerate, or other relevant execution
     library and version.
5. **External benchmark/toolchain versions**
   - TerminalBench package/data version or commit.
   - tau2 package/data version or commit.
   - SWE-bench and SWE-smith dataset revisions.
   - Docker images or image digests used for software-repair/terminal tasks.
   - Lean, elan/lake, and Mathlib versions/commits.
6. **Per-family differences**
   - Record any experiments run on different hardware, OS images, CUDA stacks,
     or library environments rather than assuming one global environment.

### Useful evidence to save

- `nvidia-smi` output.
- `lscpu` (or equivalent) and total-memory output.
- OS release and kernel output.
- `python --version` and a frozen package export.
- Docker version plus relevant image digests.
- Lean/Mathlib version or Git revision.
- Benchmark package versions and Git revisions.

Secrets, hostnames, usernames, IP addresses, and local absolute paths must be
removed before any environment report is placed in the anonymous supplement.

### Where the finished result should go

- Expand the infrastructure sentence in `AnonymousSubmission2027.tex` with the
  verified CPU, RAM, OS, Python, CUDA/driver, and principal framework versions.
- Put the full environment export, benchmark revisions, container digests, and
  per-family exceptions in the submitted reproducibility appendix and code
  appendix.
- Retain a sanitized immutable environment file in the public repository.
- Change checklist item 4.8 to **yes** only after the values are captured from
  the actual training environment or trustworthy historical job records.

## 4.2: Development-time hyperparameter search and selection

### Current location in the paper

- `AnonymousSubmission2027.tex`, **Experimental setup**, at the end of the
  configuration paragraph beginning “Hyperparameter development was targeted
  rather than an exhaustive sweep.”
- The miniF2F results paragraph later in **Reachable progress can improve
  sample efficiency** also explains that a `2.4x` single-run pilot was replaced
  by the repeated five-run comparison after its sign reversed.
- Checklist status: **partial**, under Computational Experiments item 4.2.

This item concerns what was genuinely tried during development, not merely the
final settings. It cannot be reconstructed by treating current defaults or
prospective research plans as executed experiments.

### Already recovered

- The paper records that a dramatic `2.4x` single-run miniF2F pilot was rejected
  after its sign flipped under repetition; the final selection criterion became
  consistency over five independent runs.
- The repository records comparison of Muon and AdamW for miniF2F. The current
  30B trainer documents Muon `5e-3`, AdamW `3e-5`, and that AdamW `1e-4`
  diverged in an earlier 30B QLoRA attempt.
- The development plan proposed a penalty-weight sweep over
  `{0.1, 0.3, 1.0}`, but no complete execution record currently proves that
  every value was run. It therefore remains prospective evidence only.
- Reward-design ablations cover outcome-only, penalty-only,
  penalty-plus-fulfillment, no demonstration mixing, omission penalties,
  scalar-fold credit, no fulfillment, no annealing, and meta-rules. These
  establish design comparisons but do not by themselves reconstruct the full
  numerical hyperparameter search.
- Several memory-related settings—LoRA rank, quantization, generation batch,
  and micro-token budget—are documented in source as feasibility choices, but
  the alternative values tried and formal selection process are incomplete.

### Author knowledge or archived evidence still needed

For every parameter adjusted during development, provide:

1. Parameter name and experiment family.
2. Every value or range actually tried, including failed or abandoned values.
3. Number of runs performed for each value when known.
4. Dataset/split and model scale on which tuning occurred.
5. Selection criterion, such as validation success, stability, compliance,
   compute feasibility, or a fixed pre-declared rule.
6. Whether any test or final evaluation results influenced the choice.
7. Whether the selected setting was transferred unchanged to other domains or
   retuned per domain.
8. Evidence source: run directory, log, launch script, lab note, or author
   recollection. Author recollection should be labeled as such.

At minimum, reconstruct the histories of:

- penalty and fulfillment weights (`lambda`, `beta`);
- annealing time;
- optimizer choice and learning rate, especially miniF2F Muon versus AdamW;
- group size, tasks per iteration, and number of training iterations;
- LoRA rank/quantization and memory-driven settings;
- rollout temperature and token/step limits;
- demonstration-mixing rate;
- divergence thresholds;
- benchmark/task filtering choices when selected after preliminary results.

### Desired output

Use one row per tuned parameter:

| Experiment family | Parameter | Values actually tried | Runs/value | Selection criterion | Data used for selection | Evidence |
|---|---|---|---:|---|---|---|

If the complete history cannot be recovered, retain **partial** rather than
inventing a systematic search after the fact. A transparent partial answer is
preferable to an unsupported **yes**.

### Where the finished result should go

- Put a compact tuning-history statement or table in
  `AnonymousSubmission2027.tex`, because item 4.2 asks what the paper states.
- Put the complete parameter/value/criterion/evidence table in the submitted
  reproducibility appendix.
- Do not put private deliberation or unsupported reconstructed history in the
  anonymous code appendix; include only the finalized, evidence-backed table.
- Change checklist item 4.2 to **yes** only if the actual development search is
  complete enough to support every stated range and selection criterion.

## 4.10: Number of runs for every reported result

### Current location in the paper

- `AnonymousSubmission2027.tex`, **Experimental setup**, paragraph beginning
  “We use five runs per displayed controlled...”
- Checklist status is currently **yes**, but that answer must be reconsidered
  because the paper's one-run-per-configuration statement for the tau-bench
  experiments has not been mapped authoritatively to the available artifacts.

### Already recovered

- Five runs per displayed controlled, TerminalBench, and principal miniF2F
  configuration are reported.
- Three runs per controlled-chain mechanism, historical miniF2F dead-update,
  pure-penalty, and live/frozen-critic configuration are reported.
- Two runs per SWE-smith configuration are reported.
- The gated comparison is verified as one 80-iteration run per principal
  configuration. Outcome and DAPO are dead on 80/80 iterations; the path
  channel is dead on 61/80 = 76.25%.
- SWE reachability is described as one 256-rollout probe.
- The repository contains named tau-bench training logs, evaluation JSON
  files, exploratory-tier scripts, and Cell-C reports. Their existence does
  not by itself establish which artifacts support each compressed-paper claim.

### Author or archive inputs still needed

1. For each tau-bench result retained in the paper, identify the exact
   configuration, training run directory, evaluation file, exploratory tier,
   and number of independent runs.
2. State the averaging window and experimental unit behind “on average.”
3. Confirm whether Cell-C repetitions contribute to the paper claim or are a
   separate diagnostic.
4. Produce a claim-specific run-count table for the remaining chain
   ablations, distinguishing single-run ablations from repeated headline
   configurations.
5. Confirm the five controlled-recipe run identifiers and the complete five-
   run miniF2F configuration matrix, whose original run directories are not
   present in the current checkout.
6. Confirm the two SWE-smith run identifiers and recover their logs and exact
   filtered `slice.json` if available.
7. Reconcile the archived SWE-bench rollout groups with the separately
   reported 32 groups x 8 = 256 campaign and preserve its immutable manifest.

### Desired output

Use one row per paper claim:

| Paper claim/figure | Configuration | Run IDs | Independent runs | Evaluation/aggregation | Evidence artifact |
|---|---|---|---:|---|---|

### Where the finished result should go

- Keep a concise, fully supported run-count sentence in the main experimental
  setup.
- Put the complete claim-to-run table in the submitted reproducibility
  appendix and anonymous code-and-data appendix.
- Change checklist item 4.10 to **no** unless every reported result has a
  supported count; the checklist provides no **partial** option for this item.

## Archived evidence still requested

These artifacts are not substitutes for author confirmation, but recovering
them would strengthen items 4.4, 4.7, 4.10, 4.11, and 4.13 and allow the
submitted appendix to reproduce more reported values directly.

1. The ten controlled-recipe `run_rvp_*` directories, or an immutable export
   of their per-run values, configurations, and identifiers.
2. The complete 4B/30B miniF2F run matrix used by the scale figure.
3. The four SWE-smith run directories and exact external `slice.json`.
4. A single immutable record for the reported 256-rollout SWE-bench probe.
5. The exact two theorem-proving runs behind the illustrative gradient-norm
   comparison below 1.5 versus above 1e9, including their shared learning
   rate, optimizer, and divergence criterion.
6. Frozen external-benchmark provenance: TerminalBench version/commit and task
   IDs; tau-bench package version and task IDs; SWE-bench/SWE-smith revisions;
   and miniF2F, Lean, and Mathlib revisions.

If an artifact cannot be recovered, do not infer its contents from current
defaults. Retain the corresponding partial/no answer, identify aggregate-only
evidence in the appendix, and weaken or remove any paper statement that needs
the missing artifact for support.

## Recommended completion order

1. Resolve 4.10 by mapping every retained claim to its independent runs,
   beginning with tau-bench.
2. Recover 4.13 launch configurations and run identifiers; these also resolve
   much of 4.7.
3. Capture 4.8 directly from the training environment when access returns.
4. Conduct an author interview/log audit for 4.2 after final configurations
   are fixed, so final settings are not confused with development trials.
