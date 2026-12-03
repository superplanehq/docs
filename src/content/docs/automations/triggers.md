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
    run_context: [task]
steps:
  - name: Prepare the release checklist
    prompt: |
      Read the task description and its pull requests.
      Attach a Markdown note titled "Release checklist" to the task.
```

Each trigger has its own `run_context` list. Schedule and webhook triggers default to `[workspace]`. All other triggers default to `[task]`.

In **Backlog** and **Verify**, a manual trigger also accepts `[workspace]` or `[task, workspace]`. Other stages allow only `[task]` for manual runs. Apply the automation with [Workspace as code](/workspaces/workspace-as-code/).

An automation run in the workspace has no task, but it can create tasks. An automation that creates tasks is an [intake](/concepts/automations/#intakes).

## Rules

- An automation can have one each of `manual`, `task_enters_stage`, `task_leaves_stage`, and `pull_request_updated`. It can have several schedules and several webhooks, each webhook once.
- Task events run on their task. A schedule or webhook can share the automation and start a separate workspace run in a stage that supports both triggers.
- In **Verify**, use `pull_request_updated` instead of `task_enters_stage`. `pull_request_updated` works only in **Verify**.
- In a stage you added, automations use **Task enters stage**, **Manual**, or **Webhook**.
- Give each trigger a unique `id` if you set one.
