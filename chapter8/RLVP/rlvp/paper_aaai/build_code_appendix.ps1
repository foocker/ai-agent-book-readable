param(
    [string]$Output = "AnonymousCodeDataAppendix.zip"
)

$ErrorActionPreference = "Stop"
$paperDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoDir = Split-Path -Parent $paperDir
$stageDir = Join-Path $paperDir ("_code_appendix_stage_" + [guid]::NewGuid().ToString("N"))
$outputPath = Join-Path $paperDir $Output
New-Item -ItemType Directory -Path $stageDir | Out-Null

$directories = @(
    "rlvp",
    "scripts",
    "tests",
    "leanprove",
    "termbench",
    "swegym"
)
foreach ($directory in $directories) {
    Copy-Item -LiteralPath (Join-Path $repoDir $directory) -Destination $stageDir -Recurse
}

$paperStage = Join-Path $stageDir "paper_aaai"
New-Item -ItemType Directory -Path $paperStage | Out-Null
Copy-Item -LiteralPath (Join-Path $paperDir "figures") -Destination $paperStage -Recurse
Get-ChildItem -LiteralPath (Join-Path $paperStage "figures") -File |
    Where-Object { $_.Extension -notin ".py", ".json" } |
    Remove-Item -Force

# Exclude experiment families that are not reported in the compressed paper.
@(
    (Join-Path $stageDir "rlvp\endless_adapter.py"),
    (Join-Path $stageDir "rlvp\webarena_adapter.py"),
    (Join-Path $stageDir "scripts\overnight_orchestrator.py")
) | Where-Object { Test-Path -LiteralPath $_ } | Remove-Item -Force
Get-ChildItem -LiteralPath (Join-Path $stageDir "scripts") -File |
    Where-Object { $_.Name -match "^(endless|webarena)_" } |
    Remove-Item -Force

# Minimal raw inputs used by reconstruct_paper_results.py. Keeping this list
# explicit prevents unrelated checkpoints and exploratory outputs from entering
# the anonymous appendix.
$resultRuns = @(
    "run_term_rlvp3", "run_term_rlvp_s11", "run_term_rlvp_s12", "run_term_rlvp_s13", "run_term_rlvp_s14",
    "run_term_outcome3", "run_term_outcome_s11", "run_term_outcome_s12", "run_term_outcome_s13", "run_term_outcome_s14",
    "run_gated_outcome", "run_gated_dapo", "run_gated_rlvp", "run_gated_rlvp_mix",
    "run_flag_outcome", "run_flag_outcome_s11", "run_flag_outcome_s12",
    "run_flag_dapo", "run_flag_dapo_s11", "run_flag_dapo_s12",
    "run_flag_rlvp", "run_flag_rlvp_s11", "run_flag_rlvp_s12",
    "exp_sc_train_llmcritic_s11_csops", "exp_sc_train_llmcritic_s22_csops", "exp_sc_train_llmcritic_s33_csops",
    "exp_sc_train_llmcriticfrozen_s11_csops", "exp_sc_train_llmcriticfrozen_s22_csops", "exp_sc_train_llmcriticfrozen_s33_csops",
    "run_lean_rlvp6", "run_lean_rlvp_s11", "run_lean_rlvp_s12",
    "run_lean_outcome6", "run_lean_outcome_s11", "run_lean_outcome_s12"
)
$resultsStage = Join-Path $stageDir "results"
New-Item -ItemType Directory -Path $resultsStage | Out-Null
foreach ($run in $resultRuns) {
    $source = Join-Path (Join-Path $repoDir "results") $run
    if (-not (Test-Path -LiteralPath $source)) {
        throw "Required reconstruction input is missing: $source"
    }
    Copy-Item -LiteralPath $source -Destination $resultsStage -Recurse
}

$paperFiles = @(
    "reconstruct_paper_results.py",
    "reconstructed_results.json"
)
foreach ($file in $paperFiles) {
    $source = Join-Path $paperDir $file
    if (Test-Path -LiteralPath $source) {
        Copy-Item -LiteralPath $source -Destination $paperStage
    }
}

Copy-Item -LiteralPath (Join-Path $paperDir "CODE_APPENDIX_README.md") -Destination (Join-Path $stageDir "README.md")
Copy-Item -LiteralPath (Join-Path $repoDir "requirements.txt") -Destination $stageDir
Copy-Item -LiteralPath (Join-Path $paperDir "CODE_APPENDIX_LICENSE.txt") -Destination (Join-Path $stageDir "LICENSE")

# Submission-facing documentation is intentionally limited to the curated
# root README. Internal pipeline reports and research notes are not part of
# the anonymous artifact.
Get-ChildItem -LiteralPath $stageDir -Recurse -File -Filter "*.md" |
    Where-Object { $_.FullName -ne (Join-Path $stageDir "README.md") } |
    Remove-Item -Force

Get-ChildItem -LiteralPath $stageDir -Recurse -Directory |
    Where-Object { $_.Name -eq "__pycache__" } |
    Remove-Item -Recurse -Force
Get-ChildItem -LiteralPath $stageDir -Recurse -File |
    Where-Object { $_.Extension -in ".pyc", ".pyo" } |
    Remove-Item -Force

# Prevent source modification times or local packaging time from becoming an
# identifying side channel in the submitted archive.
$neutralTimestamp = [datetime]::SpecifyKind(
    [datetime]"2000-01-01T00:00:00",
    [DateTimeKind]::Utc
)
Get-ChildItem -LiteralPath $stageDir -Recurse -Force | ForEach-Object {
    $_.CreationTimeUtc = $neutralTimestamp
    $_.LastAccessTimeUtc = $neutralTimestamp
    $_.LastWriteTimeUtc = $neutralTimestamp
}
(Get-Item -LiteralPath $stageDir).CreationTimeUtc = $neutralTimestamp
(Get-Item -LiteralPath $stageDir).LastAccessTimeUtc = $neutralTimestamp
(Get-Item -LiteralPath $stageDir).LastWriteTimeUtc = $neutralTimestamp

if (Test-Path -LiteralPath $outputPath) {
    Remove-Item -LiteralPath $outputPath -Force
}
# Use PowerShell's ZIP writer rather than bsdtar. Creating the archive from
# `-C $stageDir .` gives every member a leading `./`, which some versions of
# Windows Explorer incorrectly display as an empty compressed folder.
Compress-Archive -Path (Join-Path $stageDir "*") `
    -DestinationPath $outputPath -CompressionLevel Optimal
Remove-Item -LiteralPath $stageDir -Recurse -Force
(Get-Item -LiteralPath $outputPath).CreationTimeUtc = $neutralTimestamp
(Get-Item -LiteralPath $outputPath).LastAccessTimeUtc = $neutralTimestamp
(Get-Item -LiteralPath $outputPath).LastWriteTimeUtc = $neutralTimestamp

Write-Output $outputPath
