> **Replaced by the "submit only what is missing" step in
> [causal-impact-campaign](https://github.com/wan-huiyan/causal-impact-campaign/blob/main/plugins/causal-impact-campaign/references/cloud_run.md).**
> No further changes are planned here.
>
> **Do not rely on the cache check in this skill.** One finished shuffle marks a whole spec as done, and
> changes to the data or the code are ignored, so it can reuse stale results.
>
> ```bash
> /plugin marketplace add wan-huiyan/causal-impact-campaign
> /plugin install causal-impact-campaign@wan-huiyan-causal-impact-campaign
> ```

# Batch Experiment Cost Optimizer

Minimize cloud batch experiment costs by checking for cached results before submitting new tasks. Works with any cloud batch system (GCP Cloud Run Jobs, AWS Batch, Azure Container Instances) that writes results to object storage.

## Quick Start

```
You: "Run permutation tests on the top 48 specs, 30 shuffles each"
Claude: Checking GCS cache... 20 specs already have results. Submitting 28 new specs x 30 shuffles = 840 tasks (~$5-8, vs $14 without cache).
```

## Installation

**Claude Code (plugin install — recommended):**
```bash
# Add the marketplace, then install the plugin
claude plugin marketplace add wan-huiyan/batch-experiment-cost-optimizer
claude plugin install batch-experiment-cost-optimizer@wan-huiyan-batch-experiment-cost-optimizer
```

**Claude Code (git clone):**
```bash
git clone --depth 1 https://github.com/wan-huiyan/batch-experiment-cost-optimizer.git /tmp/batch-experiment-cost-optimizer
mkdir -p ~/.claude/skills && cp -R /tmp/batch-experiment-cost-optimizer/plugins/batch-experiment-cost-optimizer ~/.claude/skills/batch-experiment-cost-optimizer
```

**Cursor** (2.4+):
```bash
# Per-project rule (most reliable)
mkdir -p .cursor/rules
# Copy plugins/batch-experiment-cost-optimizer/SKILL.md content into .cursor/rules/batch-experiment-cost-optimizer.mdc with alwaysApply: true

# Or via npx skills CLI
npx skills add wan-huiyan/batch-experiment-cost-optimizer --global
```

## What You Get

| Without this skill | With this skill |
|---|---|
| Re-run all 1,440 tasks every time (~$14) | Check cache, submit only 840 new tasks (~$5) |
| No cost visibility before submission | Cost table with scenarios before committing |
| All-or-nothing runs | Additive shuffles with seed offset |
| Manual tracking of what's been computed | Automatic cache detection from file naming |

## The 5 Patterns

1. **Cache Check** -- List existing results in object storage, skip already-computed specs
2. **Cost Estimation** -- Present cost scenarios (with cache deduction) before submitting
3. **Additive Runs** -- Add more samples to existing results with shuffle offset for seed determinism
4. **Spec Exclusion** -- Filter contaminated/invalid configs before cost estimation AND submission
5. **Mixed Aggregation** -- Seamlessly combine cached + new results in the final analysis

## How It Works

| Step | What happens | Cloud-agnostic? |
|------|-------------|-----------------|
| 1. List cached results | `gsutil ls` / `aws s3 ls` / `az storage blob list` | Yes |
| 2. Parse spec IDs from filenames | `results_spec_{idx}_shuffle_{n}.json` pattern | Yes |
| 3. Filter selected specs | Remove cached + contaminated specs | Yes |
| 4. Show cost estimate | `new_tasks x $0.01/task` (conservative) | Yes |
| 5. Submit delta only | Cloud Run / AWS Batch / Azure CI | Platform-specific |
| 6. Aggregate all results | Read ALL files (cached + new) | Yes |

## Key Design Decisions

- **File naming convention drives cache detection** -- predictable patterns like `results_spec_{idx}_shuffle_{n}.json` allow parsing without reading file contents
- **Conservative cost estimates** -- $0.01/task is a rough upper bound for a 2 min, 1 vCPU task; at list price such a task with 2 GiB is about $0.003
- **Seed determinism via offset** -- `seed = base + spec_id * 1000 + (shuffle_idx + offset)` ensures no collisions between runs

## Limitations

- Requires predictable file naming in object storage (not for unstructured result dumps)
- Cost estimates are rough upper bounds, not precise billing predictions
- Cache check adds ~30-60s of `gsutil ls` latency before submission
- Does not handle partial results within a single spec (all-or-nothing per spec)

## Related Skills

- [`cloud-run-batch-experiment`](https://github.com/wan-huiyan/cloud-run-batch-experiment) -- Set up the initial batch infrastructure (Dockerfile, Cloud Build, gcloud run jobs)
- [`gcp-pipeline-cost-analysis`](https://github.com/wan-huiyan/gcp-pipeline-cost-analysis) -- Broader GCP cost estimation across multiple services

## Version History

- **1.1.1** (2026-12) -- Retired: points to causal-impact-campaign. Warns that the cache check is unsafe, fixes the cost wording and the manual install path.
- **1.0.0** (2026-04-02) -- Initial release. Extracted from a real session where cache-then-submit saved 42% on a 48-spec permutation test run (~$5 vs ~$14).

## License

MIT
