---
title: Steps
description: The Bash and Prompt steps an automation runs, and the settings that apply to its agent.
---

An automation runs a list of steps. They run in order, in one sandbox, so a later step can read the files an earlier step wrote.

- A **Bash step** runs shell commands. Use it when you know the command and what its exit status means, like running a test suite.
- A **Prompt step** starts the agent with a prompt. Use it for work that needs judgment, like explaining a failing test. Later Prompt steps continue the same agent session.

See the [custom automation YAML reference](/reference/automation-yaml/#steps) for accepted action fields, including JavaScript on versions that support it.

## Write steps

This **Verify** automation runs the `lint` script from the repository's `web/` directory. It saves the output so the agent can report findings even if the linter fails.

```yaml
apiVersion: v2
kind: Automation
name: Lint review
timeout: 30m
agent:
  thinking_level: low
triggers:
  - uses: pull_request_updated
steps:
  - name: Run the linter
    bash: |
      cd repo/web || exit 1
      npm run lint > /tmp/lint.log 2>&1 || true
  - name: Summarize the findings
    prompt: |
      Read /tmp/lint.log.
      Record a check on this task with the key lint, and explain each finding.
```

In this example, each step has a `name` and either `bash` or `prompt`. Every step starts in the task launch directory, including the Prompt step after `cd repo/web`. To refer to a repository file in a prompt, use its path from the launch directory, such as `repo/web/package.json`.

A Bash step can also list `secrets` by name. See [Secrets](/agent-environment/secrets/).

## Automation settings

| Field | What it sets |
| --- | --- |
| `timeout` | How long one automation run can take, from `0s` to `24h` in whole seconds. The default is one hour. |
| `agent.model` | The model for Prompt steps. Choose one from the workspace's [model list](/billing/models/). |
| `agent.thinking_level` | How much the model reasons before it acts. Use `low`, `medium`, or `high`. The Codex runner also accepts `minimal` and `xhigh`. |
| `agent.skip_repository_checkout` | Start without cloning the [repositories](/agent-environment/repositories/), for jobs that don't need the code. |
| `agent.skip_setup_commands` | Start without running the workspace's [setup steps](/agent-environment/setup-steps/). |

Every agent also starts from the workspace's [Agent settings](/concepts/agents/): repositories, setup steps, MCP servers, and skills.

## Rules

- If a step fails, the automation run stops and fails. To keep going after a failing command, save its status and fail a later step instead. See the [Automations example](/concepts/automations/#example-review-checkout-on-every-revision).
- Mix Bash, Prompt, and any other step types your version supports.
- Bash steps can name secrets. Versions with JavaScript steps also support secrets in those steps.
