---
title: Steps
description: Run JavaScript, Bash, and Prompt steps in order, pass secrets and inputs, and control custom automation execution.
---

A custom automation runs a list of steps in order inside one sandbox, so a later step can read files written by an earlier step.

- A **JavaScript step** (`javascript`) runs as a Node ES module with top-level `await`, `fetch`, and the bundled `@superplane/sdk` client. Use it for structured logic, task updates, and integration calls.
- A **Bash step** (`bash`) runs shell commands with `superplane task` and `superplane integrations` on `PATH`. Use it when you know the command and what its exit status means, such as running tests or builds.
- A **Prompt step** (`prompt`) starts the coding agent with built-in SuperPlane and integration MCP tools. Use it for work that needs judgment, such as explaining a failing test. Later Prompt steps continue the same agent session.

## Write steps

This **Verify** automation runs tests in Bash, records a structured check and log artifact in JavaScript, and asks the agent to summarize failures.

```yaml
apiVersion: v2
kind: Automation
name: Verify checkout tests
timeout: 30m
agent:
  thinking_level: low
triggers:
  - uses: pull_request_updated
steps:
  - name: Run tests
    bash: |
      status=0
      npm --prefix repo test > "$SUPERPLANE_TASK_DIR/test.log" 2>&1 || status=$?
      echo "$status" > "$SUPERPLANE_TASK_DIR/test.status"
  - name: Record check and report
    javascript: |
      import { readFile } from "node:fs/promises";
      import path from "node:path";
      import superplane from "@superplane/sdk";

      const taskDir = process.env.SUPERPLANE_TASK_DIR;
      const exitCode = Number((await readFile(path.join(taskDir, "test.status"), "utf8")).trim());
      const log = await readFile(path.join(taskDir, "test.log"), "utf8");
      const passed = exitCode === 0;

      await superplane.checks.add({
        checks: [
          {
            key: "checkout-tests",
            name: "Checkout tests",
            score: passed ? 1 : 0,
            max_score: 1,
            level: passed ? "positive" : "critical",
            reason: passed ? "All checkout tests passed." : "Checkout tests failed.",
          },
        ],
      });

      await superplane.artifacts.add({
        type: "markdown",
        key: "checkout-test-log",
        title: "Checkout test output",
        body: "```text\n" + log.slice(-4000) + "\n```",
      });

      if (!passed) console.error("Checkout tests failed; continuing to summary step.");
  - name: Summarize failures
    prompt: |
      Read $SUPERPLANE_TASK_DIR/test.status and $SUPERPLANE_TASK_DIR/test.log.
      If the status is nonzero, explain the root cause in a concise summary.
```

Each step requires a `name` and one of `javascript`, `bash`, or `prompt`.

## Execution order and environment

Steps execute sequentially from top to bottom. A nonzero Bash exit status, an uncaught JavaScript exception, or a failed Prompt step fails the run and skips all remaining steps.

- **Working directory:** Custom automation steps do not support `working_directory`. Use `process.cwd()` in JavaScript or relative paths in Bash, and read files from the repository checkout (`repo/` for the primary repository, `context/<owner>/<name>/` for additional repositories).
- **JavaScript runtime:** JavaScript steps run as Node ES modules without a `main()` wrapper. SuperPlane bundles `@superplane/sdk` and supplies run credentials automatically, so do not install the package or configure a token.
- **Environment variables:** JavaScript steps see the same environment variables as Bash steps, including `SUPERPLANE_TASK_DIR`, `SUPERPLANE_TASK_ID` (on task runs), and available repository or pull request values.
- **Logs:** `console.log` and `console.error` output appears under the step name in live run logs.
- **Timeouts and cancellation:** The automation `timeout` and manual cancellation stop the active step.

## Task versus workspace context

The trigger that starts a run sets whether it runs on a task or in the workspace without one. See [Triggers](/automations/triggers/) for `run_context` rules.

- **Task runs** start from `task_enters_stage`, `task_leaves_stage`, `pull_request_updated`, or a task `manual` launch. `SUPERPLANE_TASK_ID` is set. The run can read and update its own task, owner, checks, artifacts, and pull requests, find or create tasks, and call selected organization integrations.
- **Workspace runs** start from `schedule`, `webhook`, `pull_request_opened`, `github_pull_request`, or a board `manual` launch. `SUPERPLANE_TASK_ID` is unset (`tasks.getCurrent()` returns `null`). The run can list, find, create, and import tasks, attach to and move eligible tasks waiting in the automation's stage after stage work passes, and call selected organization integrations.

## Secrets and inputs

Both `bash` and `javascript` steps accept `secrets`, a list of organization secret names. Selected secrets become environment variables for the run, and SuperPlane hides their values in logs. Prompt steps cannot declare `secrets`. See [Secrets](/agent-environment/secrets/).

```yaml
steps:
  - name: Notify external webhook
    secrets: [DEPLOY_WEBHOOK]
    javascript: |
      const response = await fetch(process.env.DEPLOY_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "verified" }),
      });
      if (!response.ok) throw new Error(`Webhook failed: ${response.status}`);
```

If your automation declares `inputs`, reference them with `{{ inputs.name }}`. In JavaScript steps, put input references inside single quotes, double quotes, or template strings:

```javascript
const environment = "{{ inputs.environment }}";
```

SuperPlane escapes quotes, backslashes, newlines, and template characters (`$` and backticks) to preserve the input value as a literal string.

## Automation settings

| Field | What it sets |
| --- | --- |
| `timeout` | Maximum duration for one run, from `0s` to `24h` in whole seconds. Zero or omitting the field uses the default of `1h`. |
| `max_simultaneous_runs` | Maximum concurrent runs for this automation (`1` or higher). |
| `fleet` | Runner fleet ID. Defaults to `e1-large-amd64`. See [Self-hosted runners](/agent-environment/self-hosted-runners/). |
| `integrations` | Organization connections pinned to this automation. See [Integration access](/automations/integrations/). |
| `github_pull_request_tools` | Optional. Allows linked GitHub pull request tools, which are off by default. See [JavaScript SDK](/automations/javascript-sdk/#permissions-and-run-context). |
| `agent.enable_reviewer` | Enable the [code review tools](/integrations/agent-tools/#code-review) for a task with a linked GitHub pull request. |
| `publish_review_check` | Track the review on the GitHub commit. Requires the [code reviewer setup](/automations/code-reviewer/#set-up-the-reviewer) in **Verify**. |
| `agent.model` | Model for Prompt steps from the workspace's [model list](/billing/models/). |
| `agent.thinking_level` | Reasoning level for Prompt steps: `minimal`, `low`, `medium`, `high`, or `xhigh`. |
| `agent.skip_repository_checkout` | Start without cloning [repositories](/agent-environment/repositories/) when the job does not need repository files. |
| `agent.skip_setup_commands` | Start without running the workspace's [setup steps](/agent-environment/setup-steps/). |

Every automation inherits the workspace's [Agent settings](/concepts/agents/): repositories, setup steps, MCP servers, and skills.

## Rules

- If a step fails, the run stops and fails. To inspect a failing command before failing the run, capture its exit status and fail a later step.
- Use one step type or mix JavaScript, Bash, and Prompt steps in any order.
- Only `bash` and `javascript` steps can name `secrets`.

## Next steps

- Use the [JavaScript SDK](/automations/javascript-sdk/) to manage tasks, checks, artifacts, and linked pull requests.
- Configure [Integration access](/automations/integrations/) to call organization integrations from JavaScript, Bash, or Prompt steps.
