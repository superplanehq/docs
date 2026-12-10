---
title: Custom automation YAML
description: Fields, trigger contexts, step types, inputs, and agent settings for a v2 custom automation.
---

A `kind: Automation` file defines when a custom automation runs and what it does. Reference the file in your [Factory YAML](/reference/workspace-yaml/#automation-entries) to place the automation on a workspace stage. Use [Workspace as code](/workspaces/workspace-as-code/) to validate the files together.

This reference follows the current v2 schema. Self-hosted releases can support fewer fields. For example, v1.1.1 predates JavaScript steps and typed inputs. Use the schema at your installed release tag to check what that release accepts. [Current automation JSON Schema](https://github.com/superplanehq/superplane/blob/main/pkg/automationspec/automation-v2.schema.json) · [v1.1.1 automation JSON Schema](https://github.com/superplanehq/superplane/blob/v1.1.1/pkg/automationspec/automation-v2.schema.json)

## Document fields

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `apiVersion` | String | Yes | Use `v2`. |
| `kind` | String | Yes | Use `Automation`. |
| `name` | String | Yes | Nonblank display name. Make it unique in the target workspace. |
| `triggers` | List of mappings | Yes | Include at least one [trigger](#triggers). |
| `steps` | List of mappings | Yes | Include at least one [step](#steps). |
| `icon` | String | No | Defaults to `sparkles`. Use a value from the schema's icon list. |
| `timeout` | Duration string | No | Accepts whole seconds from `0s` through `24h`, for example `30m`. Omission and `0s` use the one-hour default unless `agent.timeout` supplies a value. |
| `max_simultaneous_runs` | Integer | No | Caps simultaneous runs for this automation. Accepts 1 through 2,147,483,647. |
| `fleet` | String | No | Runner fleet ID. Defaults to `e1-large-amd64`. Select a fleet available to the workspace. |
| `agent` | Mapping | No | [Agent settings](#agent) for this automation. |
| `inputs` | Mapping | No | [Named values](#inputs) that the Factory entry can supply. |
| `integrations.github.uses`, `integrations.jira.uses` | String | No | Name of a ready organization connection for the corresponding provider. |
| `github_pull_request_tools` | List of strings | No | Opt in to GitHub pull request tools for the automation. See [Agent tools](/integrations/agent-tools/). |

Use one YAML document per file, with unique string keys. Unknown fields, anchors, and aliases are invalid.

The values for `github_pull_request_tools` are `list_pull_request_review_candidates`, `ensure_pull_request_reviewers`, `add_pull_request_comment`, `close_pull_request`, and `merge_pull_request`. Each value can appear once.

## Triggers

Each entry requires `uses`. An optional `id` identifies a trigger within the automation and must be unique. Set `run_context` on the trigger as a list. A manual trigger can use `[task]`, `[workspace]`, or `[task, workspace]` where the stage supports it. For all other triggers, use the default context or omit the field.

| `uses` | Default context | `config` |
| --- | --- | --- |
| `manual` | `[task]` | Omit. |
| `task_enters_stage` | `[task]` | Omit. In **Verify**, use `pull_request_updated`. |
| `task_leaves_stage` | `[task]` | Omit. |
| `pull_request_updated` | `[task]` | Omit. Runs on updates to a task's pull request. |
| `pull_request_opened` | `[workspace]` | Optional booleans `include_drafts` and `only_org_members`. Both default to `false`. |
| `github_pull_request` | `[workspace]` | Requires `repository` as `owner/repo`. Optional `actions` defaults to `[opened]`. Allowed actions are `opened`, `synchronize`, `reopened`, `ready_for_review`, and `closed`. |
| `schedule` | `[workspace]` | Requires `cron` as a string. Optional `timezone` is a string UTC offset in hours from −12 through 14 and defaults to `"0"`. See [Schedules](/automations/schedules/). |
| `webhook` | `[workspace]` | Requires `webhook_id`, the UUID of a [workspace webhook](/automations/webhooks/). |

Use each trigger type once, except for schedules and webhooks. You can use multiple schedules and one trigger per webhook ID. Each trigger starts its own run.

Workspace manual runs are available in **Backlog**, **Implement**, **Verify**, and custom board stages. **Done** requires task context for manual runs. Custom stages accept `manual`, `task_enters_stage`, `webhook`, `github_pull_request`, `pull_request_opened`, and `pull_request_updated`. An automation bound as a phase runner requires exactly one `manual` trigger in task context.

In v1.1.1, workspace manual runs require **Backlog** or **Verify**, `pull_request_updated` requires **Verify**, and custom stages accept `manual`, `task_enters_stage`, and `webhook`. The `pull_request_opened` and `github_pull_request` trigger types appear in the newer schema.

## Steps

Steps run in list order. Each step requires a nonblank `name` and one action field.

| Action field | Value |
| --- | --- |
| `bash` | Shell commands. |
| `javascript` | JavaScript source. |
| `prompt` | Instructions for the coding agent. Later prompts continue the same agent session. |

Bash and JavaScript steps can list organization secret names under `secrets`. Create the [secrets](/agent-environment/secrets/) before planning or applying the automation. See [Steps](/automations/steps/) for an example that combines shell commands and a prompt.

## Agent

| Field | Type | Rules |
| --- | --- | --- |
| `agent.harness` | String | Use `superplane`, `claude-code`, `codex`, or `openrouter`. Omit to inherit the workspace choice. |
| `agent.model` | String | A portable model ID supported by the selected source. Omit to use the applicable default. See [Models](/billing/models/). |
| `agent.credentials.source` | String | `hosted` or `subscription`. Requires `agent.harness`. Only `codex` supports `subscription`. The `superplane` harness disallows this field. |
| `agent.additional_instructions` | String | Extra instructions for the agent. |
| `agent.thinking_level` | String | Model reasoning level. Start with `low`, `medium`, or `high` where supported. |
| `agent.timeout` | Duration string | Alternate location for the run timeout. If both timeout fields are present, they must represent the same duration. |
| `agent.skip_repository_checkout` | Boolean | Set to `true` to skip cloning the workspace's repositories. |
| `agent.skip_setup_commands` | Boolean | Set to `true` to skip the workspace's setup steps. |

## Inputs

Declare reusable inputs under `inputs`. Names start with a lowercase letter and contain only lowercase letters, digits, and underscores. Each declaration requires `type` (`string`, `boolean`, or `number`) and can include `description`, a typed `default`, or an `enum` of allowed values. For string inputs, use `format: uuid` to require a UUID. If you omit `default`, supply the value under the Factory entry's `with` mapping. Any supplied value must match the declared type and constraints.

Reference an input as `{{ inputs.environment }}` in a step body or in `agent.additional_instructions`. For example, save this Automation file as `.superplane/automations/release-notes.yml`:

```yaml
apiVersion: v2
kind: Automation
name: Release notes
inputs:
  environment:
    type: string
    enum: [staging, production]
    default: staging
triggers:
  - uses: manual
steps:
  - name: Draft release notes
    prompt: |
      Draft release notes for {{ inputs.environment }} using this task's changes.
```

Reference it in a stage's `automations` list. This entry overrides the default environment.

```yaml
- id: release-notes
  uses: automations/release-notes.yml
  with:
    environment: production
```
