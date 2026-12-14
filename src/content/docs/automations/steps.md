---
title: Steps
description: Run JavaScript, Bash, and Prompt steps in order, pass secrets and inputs, and control custom automation execution.
---

A custom automation runs a list of steps in order inside one sandbox. Use JavaScript steps for structured API calls and checks, Bash steps for shell commands, and Prompt steps for agent work that needs judgment. Because every step shares the same filesystem and environment, later steps can read files written by earlier ones.

## Choose a step type

Each step requires a `name` and one of `javascript`, `bash`, or `prompt`.

| Step type | Key | Best for | Runs with |
| --- | --- | --- | --- |
| **JavaScript** | `javascript` | Structured logic, task updates, and GitHub or Jira calls | Node ES module with top-level `await`, `fetch`, and `@superplane/sdk` |
| **Bash** | `bash` | Test suites, builds, linters, and shell scripts | Shell with `superplane task` and `superplane integrations` on `PATH` |
| **Prompt** | `prompt` | Analysis, code edits, and summaries that need judgment | Workspace coding agent with SuperPlane and integration MCP tools |

Later Prompt steps continue the same agent session. You can use only one step type or mix all three in the same automation.

## Example: Verify pull request checks

This **Verify** automation runs tests in Bash, records a structured check and report in JavaScript, and asks the agent to summarize any failure.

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

## Execution order and runtime environment

Steps run sequentially from top to bottom. If a Bash step exits with a nonzero status, a JavaScript step throws an uncaught exception, or a Prompt step fails, the run stops and skips all remaining steps.

- **Working directory:** Custom automation steps do not support `working_directory`. Use `process.cwd()` in JavaScript or relative paths in Bash, and read repository files from the workspace checkout location (`repo/` for the primary repository, `context/<owner>/<name>/` for additional repositories).
- **JavaScript runtime:** JavaScript steps execute as Node ES modules. Top-level `await`, `import`, and `fetch` work out of the box without a `main()` wrapper. SuperPlane bundles `@superplane/sdk` and supplies run credentials automatically, so do not install the package or configure a token.
- **Environment variables:** JavaScript steps receive the same environment variables as Bash steps, including `SUPERPLANE_TASK_DIR`, `SUPERPLANE_TASK_ID` (on task runs), and available repository or pull request values.
- **Logs:** Output from `console.log` and `console.error` appears under the step name in live run logs.
- **Timeouts and cancellation:** The automation `timeout` and manual run cancellation stop whichever step is currently running.

## Task versus workspace context

The trigger that starts the run determines whether it executes with a task or in the workspace without one. See [Triggers](/automations/triggers/) for how to configure `run_context`.

| Context | Started by | `SUPERPLANE_TASK_ID` | Allowed SuperPlane operations |
| --- | --- | --- | --- |
| **Task run** | `task_enters_stage`, `task_leaves_stage`, `pull_request_updated`, or task `manual` | Set to the current task | Read and update the current task, owner, checks, artifacts, and pull requests; list, get, and create tasks; call selected organization integrations |
| **Workspace run** | `schedule`, `webhook`, `pull_request_opened`, `github_pull_request`, or workspace `manual` | Unset (`tasks.getCurrent()` returns `null`) | List, get, create, and import tasks; attach to and move eligible tasks waiting in the automation's stage; call selected organization integrations |

## Secrets and inputs

Both `bash` and `javascript` steps accept `secrets`, a list of organization secret names. Each key in a selected secret becomes an environment variable available to the run, and SuperPlane hides secret values in run logs. Prompt steps cannot declare `secrets`. See [Secrets](/agent-environment/secrets/).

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

If your automation declares `inputs`, reference them with `{{ inputs.name }}`. In JavaScript steps, place input references inside single quotes, double quotes, or template strings:

```javascript
const environment = "{{ inputs.environment }}";
```

SuperPlane escapes quotes, backslashes, newlines, and template interpolation characters (`$` and backticks) so the input value stays a literal string.

## Automation settings

| Field | What it sets |
| --- | --- |
| `timeout` | Maximum duration for one run, from `0s` to `24h` in whole seconds. `0s` or omitting the field uses the default of `1h`. |
| `max_simultaneous_runs` | Maximum number of concurrent runs for this automation (`1` or higher). |
| `fleet` | Runner fleet ID. Defaults to `e1-large-amd64`. |
| `integrations` | Organization GitHub or Jira connections pinned to this automation. See [Integration access](/automations/integrations/). |
| `github_pull_request_tools` | Explicit grants for linked GitHub pull request actions. See [JavaScript SDK](/automations/javascript-sdk/#permissions-and-run-context). |
| `agent.model` | Model for Prompt steps from the workspace's [model list](/billing/models/). |
| `agent.thinking_level` | Reasoning level for Prompt steps: `minimal`, `low`, `medium`, `high`, or `xhigh`. |
| `agent.skip_repository_checkout` | Start without cloning [repositories](/agent-environment/repositories/) when the job does not need repository files. |
| `agent.skip_setup_commands` | Start without running the workspace's [setup steps](/agent-environment/setup-steps/). |

Every automation inherits the workspace's [Agent settings](/concepts/agents/): repositories, setup steps, MCP servers, and skills.

## Next steps

- Use the [JavaScript SDK](/automations/javascript-sdk/) to manage tasks, checks, artifacts, and linked pull requests with `@superplane/sdk`.
- Configure [Integration access](/automations/integrations/) to call organization GitHub and Jira actions from JavaScript, Bash, or Prompt steps.
