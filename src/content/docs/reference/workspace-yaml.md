---
title: Factory YAML
description: Fields, file paths, and validation rules for the v2 workspace manifest.
---

A `kind: Factory` manifest defines a workspace's name, its ordered stages, and the automations attached to those stages. Start with an export of the workspace you want to change. See [Workspace as code](/workspaces/workspace-as-code/) for commands and GitHub sync.

## Manifest fields

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `apiVersion` | String | Yes | Use `v2`. |
| `kind` | String | Yes | Use `Factory`. |
| `name` | String | Yes | Display name of the workspace. The CLI targets the workspace you pass with `--workspace`, using its key or UUID. |
| `stages` | List of mappings | Yes | List every stage in board order. Keep **Backlog** first and **Done** last. A line can have up to 64 stages. |

Use one YAML document per file. Mapping keys must be strings and unique within each mapping. The planner rejects unknown fields, YAML anchors, and aliases. Store configuration files with a `.yml` or `.yaml` extension.

## Stages

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `stages[].id` | String | Yes | Use a unique, nonempty ID without surrounding spaces. Keep the exported ID when editing or renaming a stage. |
| `stages[].name` | String | Yes | Use 1 to 64 characters without surrounding spaces. Names are unique regardless of case. |
| `stages[].auto_advance` | Boolean | No | Defaults to `true`. Set to `false` to require a manual move after the stage's work finishes. |
| `stages[].run` | String | For a stage with an exported phase runner | Keep the exported automation ID and include that automation in the manifest. Omit `run` on new board stages. |
| `stages[].automations` | List of mappings | Yes | Use `[]` for an empty stage. |

Keep stages that came from the workspace's execution line and their original IDs. You can add, reorder, and remove custom board stages subject to the line's stage rules. Removing a custom stage also requests removal of its automations unless you keep them in compatible stages. The planner checks whether the removals are allowed.

## Automation entries

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `stages[].automations[].id` | String | Yes | Use a unique, nonempty ID without surrounding spaces. Keep the exported ID to edit or move a custom automation without losing its history. |
| `stages[].automations[].name` | String | For built-ins | Use a unique workspace display name. For a custom automation, omission uses the name in its Automation YAML. If you supply a name, it takes precedence. |
| `stages[].automations[].uses` | String | Yes | Use an exported `"@superplane/…"` alias for a built-in, or a YAML file path relative to the manifest for a custom automation. Quote aliases beginning with `@`. |
| `stages[].automations[].with` | Mapping | No | Holds built-in settings or, for a custom automation, values for its [declared inputs](/reference/automation-yaml/#inputs). |
| `stages[].automations[].binding` | Mapping | No | Holds supported built-in provider filters. Keep the exported values unless you intend to change the filter. |

Paths must stay inside the repository for sync and the bundle root for CLI commands. The CLI uses the manifest's directory as the default bundle root. For files elsewhere in the repository, run `plan` or `apply` with `--root .` from the repository root.

Move a custom automation by moving its entry to a board stage that supports its triggers. Omit an automation to request its removal. Review removals in the plan before applying.

## Built-in settings

Use the alias, stage, and settings from your export as a starting point. The accepted `with` fields depend on the alias. For example, `with.template.draft_pull_requests` is a boolean for `"@superplane/implement"`, and `with.pr_feedback.maximum_attempts` accepts an integer from 1 to 10 for `"@superplane/pr-checks"`. Built-ins that run an agent can expose fields under `with.agent`, such as `model`, `additional_instructions`, and `thinking_level`. Omitted overrides use the applicable defaults. Check the plan before removing an override.

The catalog below lists placement and the settings groups for each alias. Field names in the last column are relative to `with`.

| `uses` alias | Stage | Settings |
| --- | --- | --- |
| `@superplane/task-analysis` | Backlog | `agent` |
| `@superplane/scheduled-intake` | Backlog | `agent` and `type`, `hour`, `minute`, `timezone`, `cron_expression`, `prompt` under `template` |
| `@superplane/issue-intake` | Backlog | Use existing settings. |
| `@superplane/implement` | Execution phase | `agent` and `template.draft_pull_requests` |
| `@superplane/merge-confidence` | Verify | `agent` and `enabled_checks`, `risk_rules`, `publish_pr_check`, `publish_results`, `results_body`, `results_comment` under `template` |
| `@superplane/review-request` | Verify | `agent` and `merge_confidence`, `fallback_reviewer`, `review_threshold`, `review_checks`, `publish_pr_check`, `publish_review_findings`, `review_findings_body`, `review_findings_comment` under `template` |
| `@superplane/visual-evidence` | Verify | `agent` |
| `@superplane/pr-discussion` | Verify | `agent` and `mention`, `ignore_bots`, `address_all_bots`, `allowed_bots` under `pr_feedback` |
| `@superplane/pr-checks` | Verify | `agent`, `pr_feedback.check_names`, and `pr_feedback.maximum_attempts` |
| `@superplane/pr-closure` | Done | Use existing settings. |
| `@superplane/intake/github-issues`, `@superplane/intake/dependabot-alerts`, `@superplane/intake/jira-issues`, `@superplane/intake/sentry-exceptions`, `@superplane/intake/pagerduty-incidents`, `@superplane/intake/datadog`, `@superplane/intake/linear-issues`, `@superplane/intake/webhook` | Backlog | `intake` fields vary by source. |

For intakes, add the intake and select its connection in **Backlog**, then export to see its alias and settings. Supported provider filters use `binding.resource_id`. A Linear intake can also use `binding.team_id`. Manage repository connections, intake connections and default owners, and PR check runner integrations in the app. These settings stay outside the manifest.

## Example bundle

This example uses the stage IDs and phase runner binding of an example workspace. For your own workspace, keep those values from your export and copy the `deploy` entry into its `stages` list. Save the second file relative to the manifest.

```yaml
# .superplane/main.yml
apiVersion: v2
kind: Factory
name: Web delivery
stages:
  - id: backlog
    name: Backlog
    automations: []
  - id: implement
    name: Implement
    run: implement
    automations:
      - id: implement
        name: Implement
        uses: "@superplane/implement"
  - id: verify
    name: Verify
    automations: []
  - id: deploy
    name: Deploy
    auto_advance: false
    automations:
      - id: prepare-release
        uses: automations/prepare-release.yml
  - id: done
    name: Done
    automations: []
```

```yaml
# .superplane/automations/prepare-release.yml
apiVersion: v2
kind: Automation
name: Prepare release
triggers:
  - uses: manual
steps:
  - name: Prepare the release checklist
    prompt: |
      Read the task and its pull requests.
      Attach a Markdown note titled "Release checklist" to the task.
```

Replace `WEB` with the key or UUID of your workspace and preview the change.

```bash
superplane workspace plan --workspace WEB -f .superplane/main.yml
```
