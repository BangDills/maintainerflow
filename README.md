# MaintainerFlow

MaintainerFlow is a small, dependency-free GitHub Action and CLI for open-source maintainers. It turns incoming issues and pull requests into consistent priority/type labels and catches missing release metadata before a tag is cut.

## Why
Small projects lose time to repetitive triage and avoidable release mistakes. MaintainerFlow is intentionally transparent: deterministic rules, local execution, no AI account, no network calls, and easy-to-review output.

## CLI

```bash
node src/cli.mjs triage examples.issue.json
node src/cli.mjs release-check examples.release.json
npm test
```

## GitHub Action

The action entry point is committed in `dist/` and runs on Node 20+. The core module is also directly usable from the CLI and is covered by tests.

## Roadmap

- configurable label rules in `.maintainerflow.json`
- GitHub Action writes labels through the official event token
- release checklist comments with dry-run mode
- reusable JSON output for other CI systems

## Contributing

Issues and pull requests are welcome. Every behavior change should include a focused test. MIT licensed.

## Minimal workflow

```yaml
- uses: EllieRamirez/maintainerflow@v0.1.0
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

The action is deterministic and supports `MAINTAINERFLOW_DRY_RUN=true` for safe previews. It only labels the issue or pull request from the current GitHub event.

## What it does

MaintainerFlow applies deterministic labels such as `priority:critical`, `priority:high`, and `type:pull-request`. It preserves labels already present on an issue and never sends source code or issue content to a third-party service.

## Configuration

Set `MAINTAINERFLOW_LABEL_PREFIX` to namespace labels, for example `team:`. Set `MAINTAINERFLOW_DRY_RUN=true` to print the labels without changing GitHub.

For the CLI, pass `-` to read JSON from standard input.
