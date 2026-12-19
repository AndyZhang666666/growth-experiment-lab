# Growth Experiment Lab

[First export exercise](https://andyzhang666666.github.io/growth-experiment-lab/#activate) · Diagnose two synthetic cohorts with equal conversion and different drop-offs. Try one intervention, recheck reuse and complaints, then export the decision. The calculator preview leaves personal drafts intact.

[中文](README.md) · [Project index](https://github.com/AndyZhang666666/AndyZhang666666/blob/main/PROJECTS.en.md) · [Live demo](https://andyzhang666666.github.io/growth-experiment-lab/#read)

**p = 0.0492. What still stands in the way of a rollout?**

The [results view](https://andyzhang666666.github.io/growth-experiment-lab/#read) opens a synthetic experiment in Chinese. Change the retention, refund, complaint and cost guardrail to failed. Conversion is unchanged. Check allocation, the stopping rule and the minimum useful lift before recommending a rollout.

Run `npm test` for the statistical workflow and `npm run verify:readme` for the published figures.

![Actual Growth Experiment Lab interface](docs/assets/growth-preview.jpg)

<!-- github-evidence-20261031 -->

[Design decisions](docs/DECISIONS.md) · [Validation records](docs/VALIDATION.md) · [PR core checks](https://github.com/AndyZhang666666/growth-experiment-lab/actions/workflows/checks.yml)

## From statistical evidence to a rollout decision

- Define the plan before reading results; do not change stopping rules to suit a p-value.
- Separate statistical evidence, minimum practical effect and external guardrails.
- A person records the rollout decision; changed inputs invalidate old confirmations.

## Walkthrough

1. Plan baseline, minimum effect, traffic and time budget.
2. Use the peeking simulator to compare checking strategies.
3. Enter conversion counts, inspect business thresholds and guardrails, and export a decision.

## Run mode and limits

Local statistical tools with synthetic cases and seeded simulations. Revenue is a conditional scenario. The OBF-like approximation is not calibrated to the input alpha and is not a production sequential design.

The examples support product reasoning, not measured business outcomes. Inspect population definitions, costs and uncalibrated assumptions before applying the result to a real experiment.

## Develop locally

```sh
npm ci
npm run dev
```

Open `http://localhost:3000/growth-experiment-lab/`. The repository base path is part of the URL.

## Reproduce the core checks

```sh
npm test
npm run check:release
npm run verify:readme
npm run build
```

These commands are provided for reproduction; this documentation update did not run a new model benchmark.

## Documentation

- [Product scope](docs/PRD.md)
- [Statistical assumptions](docs/ASSUMPTIONS.md)
- [Design decisions](docs/DECISIONS.md)
- [Validation records](docs/VALIDATION.md)
- [Implementation details and original records, Chinese](README.md)

Use the repository’s existing licence and notices. This update does not change usage rights.

[PR core checks](https://github.com/AndyZhang666666/growth-experiment-lab/actions/workflows/checks.yml) reuse the deterministic checks and static build. Only the main-branch Pages workflow deploys.
