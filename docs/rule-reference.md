# Rule reference

MaintainerFlow lowercases the issue or pull request title and body, then checks the following keywords in order.

| Keyword | Priority |
| --- | --- |
| `security` | `critical` |
| `vulnerability` | `critical` |
| `data loss` | `critical` |
| `crash` | `high` |
| `regression` | `high` |
| `broken` | `high` |
| `documentation` | `low` |
| `docs` | `low` |
| `typo` | `low` |

If no keyword matches, the priority is `normal`.

Every triage result includes one priority label and one type label. Existing labels are preserved. Pull requests receive `type:pull-request`. Issues receive `type:issue`.

## Label namespaces

Set `MAINTAINERFLOW_LABEL_PREFIX` in the action environment or pass `labelPrefix` to `triageIssue` in JavaScript.

```text
team:priority:high
team:type:issue
```
