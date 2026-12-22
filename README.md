# MaintainerFlow

[![CI](https://github.com/BangDills/maintainerflow/actions/workflows/ci.yml/badge.svg)](https://github.com/BangDills/maintainerflow/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

MaintainerFlow is a dependency-free GitHub Action and CLI for open-source maintainers. It applies consistent priority and type labels to issues and pull requests, and checks release metadata before a version is published.

## Why it exists

Small projects spend valuable time repeating the same triage steps and catching release mistakes late. MaintainerFlow uses transparent, deterministic rules that can run locally or inside GitHub Actions. It makes no AI calls, stores no issue data, and has no runtime dependencies.

## Features

- Classifies issue and pull request text into `critical`, `high`, `normal`, or `low` priority
- Adds stable `priority:*` and `type:*` labels while preserving existing labels
- Supports label namespaces such as `team:priority:high`
- Checks semantic versions, changelog content, package privacy, and package license metadata
- Supports dry-run previews and JSON output
- Runs on Node.js 20+ with zero third-party runtime dependencies

## CLI

```bash
npm test
npm run lint
node src/cli.mjs triage examples.issue.json
node src/cli.mjs release-check examples.release.json
cat examples.issue.json | node src/cli.mjs triage -
```

The CLI prints JSON. `release-check` exits with status 1 when the release is not ready.

## GitHub Action

Add this workflow to the repository you want to maintain. The `issues: write` and `pull-requests: write` permissions are required to apply labels.

```yaml
name: MaintainerFlow

on:
  issues:
    types: [opened, edited, labeled, unlabeled]
  pull_request_target:
    types: [opened, edited, synchronize, reopened]

permissions:
  contents: read
  issues: write
  pull-requests: write

jobs:
  triage:
    runs-on: ubuntu-latest
    steps:
      - uses: BangDills/maintainerflow@v0.2.0
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

Use `MAINTAINERFLOW_DRY_RUN=true` to preview labels without writing to GitHub. Use `MAINTAINERFLOW_LABEL_PREFIX=team:` to namespace labels.

### Release checks in GitHub Actions

Set `command: release-check` and point `MAINTAINERFLOW_RELEASE_FILE` at a JSON manifest.

```yaml
- uses: BangDills/maintainerflow@v0.2.0
  with:
    command: release-check
  env:
    MAINTAINERFLOW_RELEASE_FILE: examples.release.json
```

## Rule reference

The default priority rules are documented in [`docs/rule-reference.md`](docs/rule-reference.md). Rules are intentionally simple and reviewable. A matching keyword in the title or body determines the highest-priority match in the rule table.

## Project status

MaintainerFlow is an early release. The core behavior is stable and covered by tests. Configuration files and richer release automation are planned in the roadmap. See [`CHANGELOG.md`](CHANGELOG.md) for the current release history.

## Contributing

Issues and pull requests are welcome. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) before contributing. Every behavior change should include a focused test and pass `npm test` plus `npm run lint`.

## Security and privacy

MaintainerFlow sends label updates only to the GitHub API when the action has a `GITHUB_TOKEN`. It does not send issue content to an AI service. See [`SECURITY.md`](SECURITY.md) for vulnerability reporting.

## License

MIT. See [`LICENSE`](LICENSE).
