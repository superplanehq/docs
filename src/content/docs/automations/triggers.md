---
title: Triggers
description: The events that start an automation run, and which ones run on a task.
---

A trigger is the event that starts an automation run. It also decides whether the automation run works on a task or runs in the workspace without one.

## Available triggers

| Trigger | `uses` | Starts when | Runs on |
| --- | --- | --- | --- |
| Task enters stage | `task_enters_stage` | A task arrives in the automation's stage. | The task |
| Task leaves stage | `task_leaves_stage` | A task leaves the automation's stage. | The task |
| Pull request updated | `pull_request_updated` | The task's pull request changes. Only in **Verify**. | The task |
| On PR opened | `pull_request_opened` | A pull request opens in a workspace repository. Only in **Verify**. | The workspace |
| Manual | `manual` | A person starts the automation. | A task or the workspace |
| Schedule | `schedule` | A cron schedule fires. See [Schedules](/automations/schedules/). | The workspace |
| Webhook | `webhook` | Another tool sends a request to a workspace webhook. See [Webhooks](/automations/webhooks/). | The workspace |

## Add a trigger

List triggers under `triggers` in the automation file. Each trigger starts its own automation run.

```yaml
apiVersion: v2
kind: Automation
name: Prepare release
triggers:
  - uses: task_enters_stage
  - uses: manual
steps:
  - name: Prepare the release checklist
    prompt: |
      Read the task description and its pull requests.
      Attach a Markdown note titled "Release checklist" to the task.
```

Set `run_context` on each trigger to control where it runs. Task triggers default to `task`. Schedules and webhooks default to `workspace`. Apply the file with [Workspace as code](/workspaces/workspace-as-code/), or pick the trigger when you create the automation on the board.

An automation run in the workspace has no task, but it can create tasks. An automation that creates tasks is an [intake](/concepts/automations/#intakes).

## Filter PR openings by GitHub organization membership

In **On PR opened**, select **Only PRs from GitHub organization members** to require active membership in the organization that owns the base repository. A pull request from a fork qualifies if its author is an active member. Outside collaborators do not qualify. SuperPlane checks the pull request author, regardless of who sent the event.

The filter is off by default. Personal GitHub repositories and other providers do not support it. In a workspace with both organization and personal GitHub repositories, SuperPlane skips events from personal repositories.

Set `only_org_members: true` in YAML to enable the filter. Use `include_drafts` separately to control whether drafts can start a run.

```yaml
triggers:
  - uses: pull_request_opened
    config:
      include_drafts: false
      only_org_members: true
```

If SuperPlane cannot verify active membership, it skips the event and shows the latest reason in the automation configuration. Before you enable the filter, check [GitHub membership permissions](/self-hosting/github-app/#verify-pull-request-author-membership).

## Manual launches

A new **Manual** trigger defaults to **From a task**. In **Backlog**, **Implement**, **Verify**, and stages you add, you can also select **From the board**. Keep at least one option selected. To start a run without a task, select **Run now** on the automation row.

In YAML, put `run_context` on the `manual` trigger. Use `[task]` for task-only launches, `[workspace]` for board-only launches, or both values to allow both:

```yaml
triggers:
  - uses: manual
    run_context: [task, workspace]
```

If you omit `run_context`, Manual uses `[task]`. **Done** and automations in a line execution plan support task launches only. A board run does not count as work on an existing task.

## Rules

- An automation can have one each of `manual`, `task_enters_stage`, `task_leaves_stage`, `pull_request_updated`, and `pull_request_opened`. It can have several schedules and several webhooks, each webhook once.
- Task triggers use `run_context: [task]`. Schedule and webhook triggers use `run_context: [workspace]`.
- In **Verify**, use `pull_request_updated` instead of `task_enters_stage`. `pull_request_updated` works only in **Verify**.
- In a stage you added, automations use **Task enters stage**, **Manual**, or **Webhook**.
- Give each trigger a unique `id` if you set one.
