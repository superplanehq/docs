---
title: JavaScript SDK
description: Use @superplane/sdk in JavaScript automation steps to manage tasks, checks, artifacts, pull requests, and error handling.
---

Use `@superplane/sdk` in JavaScript automation steps to read and update SuperPlane tasks, checks, artifacts, and linked GitHub pull requests. SuperPlane bundles the package and supplies run-scoped credentials automatically, so you do not install dependencies or configure API tokens.

```javascript
import superplane, { SuperPlaneError } from "@superplane/sdk";
```

The default export `superplane` is a ready-to-use client. The named `SuperPlane` class remains available for existing scripts (`new SuperPlane()`). Every method returns a Promise and uses the same input field names and backend permission checks as runner MCP tools and the runner CLI.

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

To import an existing open GitHub or Bitbucket pull request directly into **Verify** from a workspace run, call `tasks.importPullRequest`:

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

Linked GitHub pull request mutations require explicit `github_pull_request_tools` grants in the published automation YAML. This manual task automation requests an eligible human reviewer and posts a conversation comment on GitHub. Both `ensureReviewers` and `addComment` modify external data on GitHub.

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

Calling an SDK method does not grant permission to execute it. SuperPlane checks the run context, execution state, and published grants on every request.

| Run context or grant | Allowed operations | Restrictions |
| --- | --- | --- |
| **Task run** | `members.list`, `tasks.list`, `tasks.get`, `tasks.getCurrent`, `tasks.create`, `tasks.close`, `tasks.move` (current task), `tasks.suggestOwner`, `tasks.assignOwner`, `checks.*`, `artifacts.*`, `pullRequests.list`, `pullRequests.open` | Cannot call `tasks.importPullRequest` or `tasks.attach`; omit `task` in `tasks.move` |
| **Workspace run** | `tasks.list`, `tasks.get`, `tasks.getCurrent` (returns `null`), `tasks.create`, `tasks.importPullRequest`, `tasks.attach`, `tasks.move` (with `task`) | Can only attach to and move eligible tasks waiting in this automation's stage after stage work passed; cannot modify another task's checks, artifacts, owner, or PRs |
| **`github_pull_request_tools` grants** | `pullRequests.listReviewCandidates`, `pullRequests.ensureReviewers`, `pullRequests.addComment`, `pullRequests.close`, `pullRequests.merge` | Task runs only; applies to linked GitHub pull requests; each tool must be listed in the published automation's `github_pull_request_tools` |

For organization GitHub and Jira actions (`superplane.github.*` and `superplane.jira.*`), see [Integration access](/automations/integrations/).

## SDK reference

List methods return wrapper objects such as `{ tasks: [...] }`, not bare arrays. All methods accept a single input object (or no argument when every field is optional).

### Members and tasks

| Method | Inputs | Returns | Restrictions |
| --- | --- | --- | --- |
| `members.list()` | None | `{ members }` with `user_id`, `name`, `email`, `github_login`, `roles`, `open_tasks` | Task runs |
| `tasks.list({ state, limit })` | Optional `state` (`draft`, `open`, `closed`, or an array of up to 3 states); optional `limit` (`1`–`100`, default `100`) | `{ tasks }` sorted by newest update first; archived tasks are hidden | Task and workspace runs |
| `tasks.get(input)` | Exactly one selector: `{ task }`, `{ pull_request }`, `{ number, repository? }`, `{ commit }`, or `{ origin }` | `TaskDetails` (`id`, `key`, `title`, `description`, `state`, `url`, `origin`, `stage`, `next_stage`, `previous_stage`, `pull_requests`) | Fails if a selector matches more than one task |
| `tasks.getCurrent()` | None | `TaskDetails` for `SUPERPLANE_TASK_ID`, or `null` when the run has no task | Task and workspace runs |
| `tasks.create({ title, description, origin })` | Required `title` (max 256 chars); optional `description` (max 20,000 chars); optional HTTP(S) `origin` URL | `Task & { created }` (`created: false` if an open or draft task already has the same `origin`) | Creates an unassigned draft task in **Backlog** |
| `tasks.importPullRequest({ pull_request_url, line_id, owner_from_pr })` | Required `pull_request_url` (GitHub or Bitbucket) and `line_id`; optional `owner_from_pr` boolean | `Task & { created }` (`created: false` if already tracked) | Workspace runs only; imports into **Verify**; owner lookup checks PR author then assignees |
| `tasks.close({ result })` | Optional `result`: `completed` (default), `rejected`, or `failed` | Closed `Task` | Task runs; draft tasks accept only `rejected`; closed or archived tasks fail |
| `tasks.move({ task, stage, next, previous })` | Exactly one of `stage` (key or name), `next: true`, or `previous: true`; optional `task` | `Task & { from_stage, stage, changed }` | Task runs omit `task`; workspace runs pass `task` after `tasks.attach`; superseded runs lose move permission |
| `tasks.attach({ task })` | Required `task` (ID, number, or key) | `TaskDetails` | Workspace runs only; target task must wait in the automation's stage after stage work passed; attach before calling `tasks.move` |
| `tasks.suggestOwner({ paths })` | Optional `paths` (up to 10 repository-relative paths, most specific first) | `{ paths, current_owners, code_owners, members, history_note? }` | Task runs only; `code_owners` includes members with linked GitHub accounts |
| `tasks.assignOwner({ user, reason, only_if_unassigned })` | Required `user` (`user_id` or `github_login`); optional `reason` (max 280 chars); optional `only_if_unassigned` boolean | `{ status: "assigned", owner }` or `{ status: "kept", owners }` | Task runs only; replaces current owners unless `only_if_unassigned: true`; closed or archived tasks fail |

### Checks

| Method | Inputs | Returns | Restrictions |
| --- | --- | --- | --- |
| `checks.list({ task })` | Optional `task` (ID or key; defaults to `SUPERPLANE_TASK_ID`) | `{ checks }` (includes plan scores, merge confidence checks, and runner checks) | Task runs |
| `checks.add({ checks })` | Required `checks` array (1–20 items), each with `key` (max 255 bytes), `name` (max 255 bytes), `score` (`0` to `max_score`), `max_score` (`> 0`), `level` (`positive`, `caution`, or `critical`), and `reason` (max 1,000 chars) | `{ checks }` | Task runs; matching `key` replaces an earlier runner check; cannot replace plan scores or merge confidence checks |
| `checks.remove({ keys })` | Required `keys` array (1–20 check keys) | `{ removed }` | Task runs; removes only checks created through runner tools |

### Artifacts

| Method | Inputs | Returns | Restrictions |
| --- | --- | --- | --- |
| `artifacts.list({ type })` | Optional `type`: `markdown`, `link`, or `file` | `{ artifacts }` (metadata only, newest first) | Task runs |
| `artifacts.get({ id, key, path })` | Exactly one of `id`, `key`, or `path` | Stored `Artifact` (with `body`, `url`, or `public_url`), or local file metadata and image content blocks for `path` | Task runs; local `path` starts at `SUPERPLANE_TASK_DIR`; reading an image via JavaScript does not count as model inspection |
| `artifacts.add(input)` | Required `type`; `markdown` needs `body`; `link` needs HTTP(S) `url`; `file` needs `path` (and optional `posterPath` for video); optional `title` (max 1,024 chars) and `key` (max 475 bytes, or 468 bytes for video with poster) | `AddedArtifact` (`artifact_id`, `type`, `title`, `key`, `url`, plus file metadata and `markdown` snippet for files) | Task runs; files must stay inside `SUPERPLANE_TASK_DIR`, support PNG, JPEG, WebP, WebM, and MP4 up to 100 MiB; screenshots and video posters require prior model inspection via MCP `get_artifact` |
| `artifacts.remove({ key, title })` | `key` or `title` (at least one required) | `{ id, title }` | Task runs; `title` removes the newest matching artifact that has no key; closed or archived tasks fail |

### Pull requests

Methods marked **External write** push Git branches or change pull request state on GitHub (or Bitbucket for `pullRequests.open`).

| Method | Effect | Inputs | Returns | Permissions and restrictions |
| --- | --- | --- | --- | --- |
| `pullRequests.list()` | Read | None | `{ pull_requests }` with `id`, `repository`, `number`, `url`, `title`, `state` | Task runs |
| `pullRequests.open({ title, body, base, draft, directory })` | **External write** | Required `title` (max 256 chars); optional `body`, `base`, `draft`, `directory` (defaults to `repo`; use `context/<owner>/<name>` for another repository) | `PullRequest` | Task runs; commits remaining changes with sign-off (`git commit -s`), pushes branch, and opens or updates the PR; fails if HEAD is on `base` or has no commits ahead |
| `pullRequests.listReviewCandidates({ pull_request_id })` | Read | Optional `pull_request_id` | `{ candidates, head_sha, state }` | Requires `list_pull_request_review_candidates` in `github_pull_request_tools` |
| `pullRequests.ensureReviewers({ pull_request_id, reviewers, expected_head_sha })` | **External write** | Required `reviewers` array of `{ id, login }`; optional `pull_request_id` and `expected_head_sha` | `{ status, reason, head_sha, requested, already_covered }` | Requires `ensure_pull_request_reviewers` in `github_pull_request_tools` |
| `pullRequests.addComment({ pull_request_id, body })` | **External write** | Required `body` (Markdown); optional `pull_request_id` | `{ id, url }` | Requires `add_pull_request_comment` in `github_pull_request_tools` |
| `pullRequests.close({ pull_request_id })` | **External write** | Optional `pull_request_id` | `{ state, changed }` | Requires `close_pull_request` in `github_pull_request_tools`; closes without merging |
| `pullRequests.merge({ pull_request_id, method, expected_head_sha })` | **External write** | Required `method` (`merge`, `squash`, or `rebase`) and `expected_head_sha`; optional `pull_request_id` | `{ merged, sha }` | Requires `merge_pull_request` in `github_pull_request_tools`; Factory checks and GitHub branch protection rules still apply |

For the last five methods, omit `pull_request_id` only when the run already identifies the pull request or the task has one linked GitHub pull request. When a task has multiple linked pull requests, pass the `id` returned by `pullRequests.list()`.

## Error handling and retry limits

Failed SDK calls throw `SuperPlaneError` with a stable `code`, a `retryable` boolean, and an optional HTTP `status`.

| `error.code` | HTTP status | `error.retryable` | Common cause |
| --- | --- | --- | --- |
| `invalid_input` | `400` or client validation | `false` | Missing required fields, invalid selector, or constraint violation |
| `unauthorized` | `401` | `false` | Missing or expired runner token file or invalid `SUPERPLANE_BASE_URL` |
| `forbidden` | `403` | `false` | Missing `github_pull_request_tools` grant, wrong run context, unselected integration, or inactive run |
| `not_found` | `404` | `false` | Task, artifact, pull request, or action does not exist |
| `conflict` | `409` | `false` | Stale `expected_head_sha`, concurrent stage change, or closed task state |
| `rate_limited` | `429` | `true` | SuperPlane or upstream provider rate limit reached |
| `provider_error` | `502` or Git error | `false` | Upstream GitHub, Jira, or Git push error |
| `unavailable` | `500`, `503`, or network failure | `true` | Temporary server or network outage |
| `timeout` | `408`, `504`, or request deadline | `true` | Standard requests time out after 60s; artifact uploads time out after 240s |

**Warning:** The SDK never retries automatically. Even when `error.retryable` is `true`, do not blindly retry mutations such as `pullRequests.addComment`, `pullRequests.open`, `pullRequests.ensureReviewers`, `pullRequests.close`, `pullRequests.merge`, or external integration writes. A request can finish on the server or external provider before the connection times out, so blind retries can post duplicate comments or trigger unintended changes. Check the current state before retrying a mutation, or rely on idempotent fields such as `origin` on `tasks.create`, `key` on `checks.add` and `artifacts.add`, and `expected_head_sha` on pull request calls.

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

`@superplane/sdk` authenticates with an automatically renewed, run-scoped SuperPlane token stored at `SUPERPLANE_RUNNER_TOKEN_FILE` and never exposes organization integration secrets to your script. See [Credentials and token renewal](/automations/integrations/#credentials-and-token-renewal) for how runs longer than five minutes continue working.
