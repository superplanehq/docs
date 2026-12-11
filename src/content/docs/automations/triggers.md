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
| On PR opened | `pull_request_opened` | A pull request opens in a workspace repository. | The workspace |
| Every pull request commit | `pull_request_updated` | A new pull request revision qualifies for the task's current stage. | The task |
| Manual | `manual` | A person starts the automation. | A task or the workspace |
| Schedule | `schedule` | A cron schedule fires. See [Schedules](/automations/schedules/). | The workspace |
| Webhook | `webhook` | Another tool sends a request to a workspace webhook. See [Webhooks](/automations/webhooks/). | The workspace |

## Add a trigger

List triggers under `triggers` in the automation file. Each trigger starts its own automation run.

```yaml
apiVersion: v2
kind: Automation
name: Prepare release
run_context: task
triggers:
  - uses: task_enters_stage
  - uses: manual
steps:
  - name: Prepare the release checklist
    prompt: |
      Read the task description and its pull requests.
      Attach a Markdown note titled "Release checklist" to the task.
```

`run_context` sets where the automation runs: `task` or `workspace`. If you leave it out, an automation with a schedule, or with only webhook triggers, runs in the workspace. Apply the file with [Workspace as code](/workspaces/workspace-as-code/), or pick the trigger when you create the automation on the board.

An automation run in the workspace has no task, but it can create tasks. An automation that creates tasks is an [intake](/concepts/automations/#intakes).

## Pull request triggers

You can use both pull request triggers in any board column or custom stage that supports custom automations. Both use the workspace's GitHub or Bitbucket connection.

**On PR opened** starts a workspace run even if no task tracks the pull request. To include draft pull requests, set `config.include_drafts: true` on the trigger. The trigger itself does not create or move tasks.

**Every pull request commit** runs with the task that tracks the pull request. The task must be in the automation's stage. In **Verify**, the task must also be waiting after its line stage passed.

## Rules

- An automation can have one each of `manual`, `task_enters_stage`, `task_leaves_stage`, `pull_request_opened`, and `pull_request_updated`. It can have several schedules and several webhooks, each webhook once.
- Task triggers and pull request updates need `run_context: task`. Schedules, webhooks, and pull request openings need `run_context: workspace`.
- Task triggers and schedules can't share an automation.
- **Verify** does not support `task_enters_stage`.
- In a stage you added, automations can use **Task enters stage**, **Manual**, **Webhook**, or either pull request trigger.
- Give each trigger a unique `id` if you set one.
