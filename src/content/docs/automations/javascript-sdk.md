---
title: JavaScript SDK
description: Use @superplane/sdk in JavaScript automation steps to manage tasks, checks, artifacts, pull requests, and error handling.
---

Use `@superplane/sdk` in JavaScript automation steps to read and update SuperPlane tasks, checks, artifacts, and linked GitHub pull requests. SuperPlane bundles the package and supplies run-scoped credentials automatically, so you do not install dependencies or configure API tokens.

```javascript
import superplane, { SuperPlaneError } from "@superplane/sdk";
```

The default export `superplane` is a ready-to-use client. The named `SuperPlane` class remains available for existing scripts (`new SuperPlane()`). Every method returns a Promise, accepts an input object (or no argument when all fields are optional), and uses the same backend permissions as runner MCP tools and `superplane task`.

## Examples by stage

### Intake in Backlog

A **Backlog** automation running in workspace context can create tasks from a schedule, webhook, or external report. Pass `origin` so repeated runs return the existing open or draft task (`created: false`) instead of creating duplicates.

```yaml
apiVersion: v2
kind: Automation
name: Nightly dependency intake
triggers:
  - uses: schedule
    config:
      cron: "0 6 * * 1-5"
steps:
  - name: Create dependency task
    javascript: |
      import superplane from "@superplane/sdk";

      const task = await superplane.tasks.create({
        title: "Update runtime dependencies",
        description: "Review outdated packages and open an upgrade pull request.",
        origin: "https://example.com/reports/dependencies/2026-12",
      });

      console.log(task.created ? `Created ${task.key}` : `Reused ${task.key}`);
```

To import an open GitHub or Bitbucket pull request directly into **Verify** from a workspace run, call `tasks.importPullRequest`:

```javascript
const imported = await superplane.tasks.importPullRequest({
  pull_request_url: "https://github.com/acme/api/pull/42",
  line_id: "your_workspace_line_id",
  owner_from_pr: true,
});
console.log(imported.created ? `Imported ${imported.key}` : `Already tracked as ${imported.key}`);
```

Created and imported tasks remain linked to the automation run in stage run history.

### Pull request checks in Verify

A **Verify** automation runs on a task when its pull request changes. This example runs tests in Bash, reads the current task and test output in JavaScript, and saves a check and Markdown artifact.

```yaml
apiVersion: v2
kind: Automation
name: Verify test suite
triggers:
  - uses: pull_request_updated
steps:
  - name: Run unit tests
    bash: |
      status=0
      npm --prefix repo test > "$SUPERPLANE_TASK_DIR/unit.log" 2>&1 || status=$?
      echo "$status" > "$SUPERPLANE_TASK_DIR/unit.status"
  - name: Publish check and report
    javascript: |
      import { readFile } from "node:fs/promises";
      import path from "node:path";
      import superplane from "@superplane/sdk";

      const task = await superplane.tasks.getCurrent();
      const taskDir = process.env.SUPERPLANE_TASK_DIR;
      const exitCode = Number((await readFile(path.join(taskDir, "unit.status"), "utf8")).trim());
      const output = await readFile(path.join(taskDir, "unit.log"), "utf8");
      const passed = exitCode === 0;

      await superplane.checks.add({
        checks: [
          {
            key: "unit-tests",
            name: "Unit tests",
            score: passed ? 1 : 0,
            max_score: 1,
            level: passed ? "positive" : "critical",
            reason: passed ? "All unit tests passed." : `Unit tests failed with exit code ${exitCode}.`,
          },
        ],
      });

      await superplane.artifacts.add({
        type: "markdown",
        key: "unit-test-log",
        title: `Unit test log (${task?.key ?? "task"})`,
        body: "```text\n" + output.slice(-4000) + "\n```",
      });

      if (!passed) throw new Error("Unit tests failed.");
```

Reusing the same check `key` and artifact `key` replaces the previous revision's result instead of adding duplicates.

### Manual comments and reviewer handoff in PR handoff

Linked GitHub pull request operations require explicit `github_pull_request_tools` grants in the published automation YAML. This manual task automation requests an eligible human reviewer and posts a conversation comment on GitHub. Both `ensureReviewers` and `addComment` modify external data on GitHub.

```yaml
apiVersion: v2
kind: Automation
name: Request reviewer and comment
github_pull_request_tools:
  - list_pull_request_review_candidates
  - ensure_pull_request_reviewers
  - add_pull_request_comment
triggers:
  - uses: manual
steps:
  - name: Hand off pull request
    javascript: |
      import superplane from "@superplane/sdk";

      const { candidates, head_sha } = await superplane.pullRequests.listReviewCandidates();
      if (candidates.length === 0) {
        console.log("No eligible human reviewers found.");
      } else {
        const chosen = candidates[0];
        await superplane.pullRequests.ensureReviewers({
          reviewers: [{ id: chosen.id, login: chosen.login }],
          expected_head_sha: head_sha,
        });
        await superplane.pullRequests.addComment({
          body: `Requested review from @${chosen.login} for commit \`${head_sha.slice(0, 7)}\`.`,
        });
      }
```

To merge a linked pull request after checks pass, grant `list_pull_request_review_candidates` and `merge_pull_request`, then pass `expected_head_sha`:

```javascript
const { head_sha } = await superplane.pullRequests.listReviewCandidates();
await superplane.pullRequests.merge({
  method: "squash",
  expected_head_sha: head_sha,
});
```

To close a linked pull request without merging, grant `close_pull_request` and call `await superplane.pullRequests.close()`.

## Permissions and run context

Calling a method never grants permission to run it. SuperPlane checks the run context, execution state, and published grants on every request.

- **Task runs** can read and modify their own task, owner, checks, artifacts, and pull requests, list members, find tasks, and create new tasks. Task runs cannot call `tasks.importPullRequest` or `tasks.attach`, and omit `task` in `tasks.move`.
- **Workspace runs** can list, get, create, and import tasks. They can also `attach` to and `move` eligible tasks waiting in the automation's stage after stage work passed (pass `task` to `tasks.move` after attaching). Workspace runs cannot modify another task's checks, artifacts, owner, or pull requests.
- **`github_pull_request_tools` grants** are required on task runs for `pullRequests.listReviewCandidates`, `ensureReviewers`, `addComment`, `close`, and `merge`. Each tool name must appear in the published automation's `github_pull_request_tools` list.

For organization integrations (`superplane.github.*`, `superplane.gitlab.*`, `superplane.jira.*`, `superplane.linear.*`, `superplane.sentry.*`, `superplane.slack.*`), see [Integration access](/automations/integrations/).

## SDK reference

List methods return wrapper objects such as `{ tasks: [...] }`, not bare arrays. Input field names match the runner tool inputs.

### Members and tasks

- `superplane.members.list()` — Returns `{ members }` with `user_id`, `name`, `email`, `github_login`, `roles`, and `open_tasks`. Task runs only.
- `superplane.tasks.list({ state, limit })` — Lists workspace tasks, newest update first, hiding archived tasks. Optional `state` (`draft`, `open`, `closed`, or an array of up to 3 values) and `limit` (`1`–`100`, default `100`). Returns `{ tasks }`.
- `superplane.tasks.get(input)` — Finds one task using one selector: `{ task }`, `{ pull_request }`, `{ number, repository? }`, `{ commit }`, or `{ origin }`. Returns task details with `stage`, `next_stage`, `previous_stage`, and `pull_requests`. Fails if more than one task matches.
- `superplane.tasks.getCurrent()` — Returns details for the task identified by `SUPERPLANE_TASK_ID`, or `null` on workspace runs.
- `superplane.tasks.create({ title, description, origin })` — Creates an unassigned draft task in **Backlog**. Requires `title` (max 256 chars); optional `description` (max 20,000 chars) and HTTP(S) `origin`. Returns task fields plus `created` (`false` if a non-closed task already shares `origin`).
- `superplane.tasks.importPullRequest({ pull_request_url, line_id, owner_from_pr })` — Workspace runs only. Imports an open GitHub or Bitbucket PR into **Verify** on `line_id`. Optional `owner_from_pr` assigns the GitHub author or assignees when available. Returns task fields plus `created`.
- `superplane.tasks.close({ result })` — Closes the current task. Optional `result`: `completed` (default), `rejected`, or `failed`. Draft tasks accept only `rejected`; closed or archived tasks fail. Returns the closed task.
- `superplane.tasks.move({ task, stage, next, previous })` — Moves an open task immediately to a stage key or name (`stage`), `next: true`, or `previous: true` on its recorded line. Task runs omit `task`; workspace runs pass `task` after attaching. Returns task fields plus `from_stage`, `stage`, and `changed`. Superseded runs lose move permission.
- `superplane.tasks.attach({ task })` — Workspace runs only. Links the run to an eligible waiting task in the automation's stage so it appears in the task timeline. Call before `tasks.move`. Returns task details.
- `superplane.tasks.suggestOwner({ paths })` — Task runs only. Optional `paths` (up to 10 repository-relative paths, most specific first). Returns `{ paths, current_owners, code_owners, members, history_note? }`.
- `superplane.tasks.assignOwner({ user, reason, only_if_unassigned })` — Task runs only. Assigns one member by `user_id` or `github_login`, replacing current owners unless `only_if_unassigned: true`. Optional `reason` (max 280 chars). Returns `{ status: "assigned", owner }` or `{ status: "kept", owners }`.

### Checks

- `superplane.checks.list({ task })` — Reads all checks on a task (plan scores, merge confidence checks, and runner checks). Optional `task` defaults to `SUPERPLANE_TASK_ID`. Returns `{ checks }`.
- `superplane.checks.add({ checks })` — Adds or replaces 1–20 checks on the current task. Each item requires `key` (max 255 bytes), `name` (max 255 bytes), `score` (`0` to `max_score`), `max_score` (`> 0`), `level` (`positive`, `caution`, or `critical`), and `reason` (max 1,000 chars). Returns `{ checks }`. Cannot replace plan scores or merge confidence checks.
- `superplane.checks.remove({ keys })` — Removes 1–20 checks created through runner tools on the current task. Returns `{ removed }`.

### Artifacts

- `superplane.artifacts.list({ type })` — Lists artifacts on the current task without reading bodies, newest first. Optional `type`: `markdown`, `link`, or `file`. Returns `{ artifacts }`.
- `superplane.artifacts.get({ id, key, path })` — Pass one selector. `id` or `key` returns the stored artifact and its content (`body`, `url`, or `public_url`). `path` reads a file inside `SUPERPLANE_TASK_DIR` and returns file metadata (and image content blocks for images). Reading an image via JavaScript does not count as model inspection.
- `superplane.artifacts.add(input)` — Attaches an artifact to the current task. Requires `type`: `markdown` (with `body`), `link` (with HTTP(S) `url`), or `file` (with `path` inside `SUPERPLANE_TASK_DIR` and optional video `posterPath`). Optional `title` (max 1,024 chars) and stable `key` (max 475 bytes, or 468 bytes for a video with a poster). File uploads support PNG, JPEG, WebP, WebM, and MP4 up to 100 MiB. Screenshots and video posters require prior model inspection through MCP `get_artifact`. Returns the saved artifact metadata (and a `markdown` embed snippet for files).
- `superplane.artifacts.remove({ key, title })` — Removes an artifact from the current task by `key` or `title` (`title` removes the newest matching artifact that has no key). Returns `{ id, title }`.

### Pull requests

Methods marked **(External write)** push Git commits or change pull request state on GitHub (or Bitbucket for `pullRequests.open`).

- `superplane.pullRequests.list()` — Lists pull requests linked to the current task. Returns `{ pull_requests }`, each with its linked `id`, `repository`, `number`, `url`, `title`, and `state`.
- `superplane.pullRequests.open({ title, body, base, draft, directory })` **(External write)** — Commits remaining changes with sign-off (`git commit -s`), pushes the branch, and opens or updates the pull request. Requires `title` (max 256 chars); `directory` defaults to `repo` (use `context/<owner>/<name>` for another workspace repository). Fails if `HEAD` is on `base` or has no commits ahead. Returns the linked `PullRequest`.
- `superplane.pullRequests.listReviewCandidates({ pull_request_id })` — Lists eligible human reviewers and the current head commit SHA. Requires `list_pull_request_review_candidates`. Returns `{ candidates, head_sha, state }`.
- `superplane.pullRequests.ensureReviewers({ pull_request_id, reviewers, expected_head_sha })` **(External write)** — Requests reviews from eligible `{ id, login }` reviewers who do not already have a pending request or current-head approval. Requires `ensure_pull_request_reviewers`. Returns `{ status, reason, head_sha, requested, already_covered }`.
- `superplane.pullRequests.addComment({ pull_request_id, body })` **(External write)** — Posts a Markdown conversation comment on the linked pull request. Requires `add_pull_request_comment`. Returns `{ id, url }`.
- `superplane.pullRequests.close({ pull_request_id })` **(External write)** — Closes the linked pull request without merging. Requires `close_pull_request`. Returns `{ state, changed }`.
- `superplane.pullRequests.merge({ pull_request_id, method, expected_head_sha })` **(External write)** — Merges the linked pull request using `merge`, `squash`, or `rebase` when `expected_head_sha` matches and Factory checks and GitHub branch protection rules pass. Requires `merge_pull_request`. Returns `{ merged, sha }`.

For the last five methods, omit `pull_request_id` only when the run already identifies the pull request or the task has one linked GitHub pull request. When a task has multiple linked pull requests, pass the `id` from `pullRequests.list()`.

## Error handling and retry limits

Failed SDK calls throw `SuperPlaneError` with `code`, `retryable`, and (on HTTP responses) `status`.

- **Not retryable (`retryable: false`):** `invalid_input` (`400` or client validation), `unauthorized` (`401` or missing credentials), `forbidden` (`403`, missing grant, wrong context, or inactive run), `not_found` (`404`), `conflict` (`409`, stale `expected_head_sha`, or stage contention), and `provider_error` (`502` or Git push failure).
- **Retryable (`retryable: true`):** `rate_limited` (`429`), `unavailable` (`500`, `503`, or network failure), and `timeout` (`408`, `504`, 60s request deadline, or 240s upload deadline).

**Warning:** The SDK does not retry automatically. Even when `error.retryable` is `true`, do not blindly retry mutations such as `pullRequests.addComment`, `pullRequests.open`, `pullRequests.ensureReviewers`, `pullRequests.close`, `pullRequests.merge`, or external integration writes. A request can finish on the server or provider before the connection times out, so blind retries can post duplicate comments or apply unintended changes. Check the current state before retrying a mutation, or use idempotent keys (`origin` on `tasks.create`, `key` on `checks.add` and `artifacts.add`, `expected_head_sha` on PR calls).

```javascript
import superplane, { SuperPlaneError } from "@superplane/sdk";

try {
  await superplane.tasks.move({ stage: "Done" });
} catch (error) {
  if (error instanceof SuperPlaneError && error.code === "conflict") {
    console.log(`Task stage already changed: ${error.message}`);
  } else {
    throw error;
  }
}
```

## Credentials and long runs

`@superplane/sdk` authenticates with an automatically renewed, run-scoped SuperPlane token read from `SUPERPLANE_RUNNER_TOKEN_FILE` and never exposes organization integration secrets to your script. See [Credentials and token renewal](/automations/integrations/#credentials-and-token-renewal) for how runs longer than five minutes continue working.
