---
title: Integration access
description: Bind organization GitHub and Jira connections to custom automations and call them through the JavaScript SDK, runner CLI, or Prompt MCP tools.
---

Custom automations can call organization GitHub and Jira integrations from JavaScript steps (`superplane.github.*`, `superplane.jira.*`), Bash steps (`superplane integrations`), and Prompt steps (MCP tools). Provider credentials stay on the SuperPlane server; runs authenticate through an automatically renewed, run-scoped SuperPlane token.

## Select organization connections

Select a ready organization connection in automation settings, or reference its unique name in automation YAML under `integrations`:

```yaml
apiVersion: v2
kind: Automation
name: Sync issue triage
integrations:
  github:
    uses: engineering-github
  jira:
    uses: engineering-jira
triggers:
  - uses: manual
steps:
  - name: Sync GitHub issue to Jira
    javascript: |
      import superplane from "@superplane/sdk";

      const issue = await superplane.github.getIssue({
        repository: "acme/api",
        issueNumber: "42",
      });

      const ticket = await superplane.jira.createIssue({
        project: "ENG",
        issueType: "Task",
        summary: issue.title,
        description: `Imported from ${issue.html_url}`,
      });

      await superplane.github.createIssueComment({
        repository: "acme/api",
        issueNumber: "42",
        body: `Tracked in Jira as ${ticket.key}.`,
      });

      console.log(`Linked GitHub #${issue.number} to Jira ${ticket.key}`);
```

In this example, `github.getIssue` reads from GitHub, while `jira.createIssue` and `github.createIssueComment` create data in Jira and GitHub.

### Connection binding rules

- **One connection per provider:** You can select at most one `github` connection and one `jira` connection per automation.
- **Pinned at publication:** Publishing resolves each `uses` name in your organization and pins the connection's ID to that published revision. The connection must be in the `ready` state for that provider.
- **Renames:** Renaming a connection does not break already published automations, because they stay pinned by ID. Update the `uses` name in YAML before publishing a new revision.
- **Deletions:** Deleting a connection stops calls from automations pinned to it. Creating a new connection with the same name does not switch existing automations automatically; republish the automation to bind the replacement.
- **Capabilities:** Each selected connection enables every catalog action that the connection's configured capabilities permit. Unselected connections, non-ready connections, or revoked capabilities fail with `SuperPlaneError` (`code: "forbidden"`).

## GitHub actions (`superplane.github.*`)

The synchronous catalog includes 28 GitHub actions. Issue, pull request, comment, deployment, and release identifiers are passed as strings (`issueNumber`, `pullNumber`, `commentId`, `deploymentId`, `releaseId`). Methods return the GitHub response directly, including arrays for label actions and `null` when `findPullRequest` or `getRepositoryPermission` finds no match. Unknown provider fields have the TypeScript type `unknown`.

Partial-update actions (`updateIssue`, `updateIssueComment`, `updatePullRequest`, `updateRelease`) keep current values for omitted fields and preserve explicit `false` values or empty arrays (`labels: []`, `assignees: []`).

Actions marked **External write** create, modify, or delete data in GitHub.

| Method | Effect | Required inputs (and optional inputs) | Returns |
| --- | --- | --- | --- |
| `addIssueAssignee` | **External write** | `repository`, `issueNumber`, `assignees` (`string[]`) | `GitHubIssue` |
| `addIssueLabel` | **External write** | `repository`, `issueNumber`, `labels` (`string[]`) | `GitHubLabel[]` |
| `addPullRequestReviewers` | **External write** | `repository`, `pullNumber` (`reviewers`, `teamReviewers`) | `GitHubPullRequest` |
| `addReaction` | **External write** | `repository`, `commentId` (`content`, `target`: `issueComment` or `reviewComment`) | `GitHubReaction` |
| `createDeployment` | **External write** | `repository`, `ref`, `environment` (`autoMerge`, `description`, `productionEnvironment`, `requiredContexts`, `task`, `transientEnvironment`) | `GitHubDeployment` |
| `createDeploymentStatus` | **External write** | `repository`, `deploymentId`, `state` (`pending`, `queued`, `in_progress`, `success`, `failure`, `error`, `inactive`; optional `description`, `environment`, `environmentUrl`, `logUrl`) | `GitHubDeploymentStatus` |
| `createIssue` | **External write** | `repository`, `title` (`body`, `assignees`, `labels`) | `GitHubIssue` |
| `createIssueComment` | **External write** | `repository`, `issueNumber`, `body` (works on issues and pull requests) | `GitHubComment` |
| `createPullRequest` | **External write** | `repository`, `head`, `title` (`base`, `body`, `draft`) | `GitHubPullRequest` |
| `createRelease` | **External write** | `repository`, plus `tagName` when `versionStrategy` is omitted or `manual` (optional `versionStrategy`: `patch`, `minor`, `major`; `name`, `body`, `draft`, `prerelease`, `generateReleaseNotes`) | `GitHubRelease` |
| `createReview` | **External write** | `repository`, `pullNumber`, `event` (`APPROVE`, `REQUEST_CHANGES`, `COMMENT`; `body` required for `REQUEST_CHANGES` and `COMMENT`) | `GitHubReview` |
| `deleteRelease` | **External write** | `repository`, plus `tagName` when `releaseStrategy` is omitted or `specific` (optional `releaseStrategy`: `latest`, `latestDraft`, `latestPrerelease`; `deleteTag`) | `GitHubDeletedRelease` |
| `findPullRequest` | Read | `repository`, `head` (`base`, `state`: `open`, `closed`, `all`) | `GitHubPullRequest \| null` |
| `getCombinedCommitStatus` | Read | `repository`, `ref` | `GitHubCombinedCommitStatus` |
| `getIssue` | Read | `repository`, `issueNumber` | `GitHubIssue` |
| `getRelease` | Read | `repository`, plus `tagName` for `specific` (default) or `releaseId` for `byId` (or `releaseStrategy`: `latest`, `latestDraft`, `latestPrerelease`) | `GitHubRelease` |
| `getRepositoryPermission` | Read | `repository`, `username` (`fallbackUsername`) | `GitHubRepositoryPermission \| null` |
| `getWorkflowUsage` | Read | Optional `repositories` | `GitHubWorkflowUsage` |
| `listCheckRunsForRef` | Read | `repository`, `ref` (`checkName`, `filter`: `latest` or `all`, `status`: `queued`, `in_progress`, `completed`) | `GitHubCheckRuns` |
| `listPullRequestReviewCandidates` | Read | `repository`, `pullNumber` | `GitHubReviewCandidates` |
| `markPullRequestReadyForReview` | **External write** | `repository`, `pullNumber` | `GitHubPullRequest` |
| `publishCommitStatus` | **External write** | `repository`, `sha`, `state` (`pending`, `success`, `failure`, `error`), `context` (`description`, `targetUrl`) | `GitHubCommitStatus` |
| `removeIssueAssignee` | **External write** | `repository`, `issueNumber`, `assignees` (`failIfNotFound`) | `GitHubIssue` |
| `removeIssueLabel` | **External write** | `repository`, `issueNumber`, `labels` (`failIfNotFound`) | `GitHubLabel[]` |
| `updateIssue` | **External write** | `repository`, `issueNumber` (`title`, `body`, `state`, `assignees`, `labels`) | `GitHubIssue` |
| `updateIssueComment` | **External write** | `repository`, `commentId`, `body` | `GitHubComment` |
| `updatePullRequest` | **External write** | `repository`, `pullNumber` (`title`, `body`, `state`, `base`, `labels`, `assignees`) | `GitHubPullRequest` |
| `updateRelease` | **External write** | `repository`, plus `tagName` when `releaseStrategy` is omitted or `specific` (`name`, `body`, `draft`, `prerelease`, `generateReleaseNotes`) | `GitHubRelease` |

### Actions outside the catalog

Raw `github.mergePullRequest` is not exposed through `superplane.github.*`, `superplane integrations`, or integration MCP tools. To merge a task's pull request, use the guarded task pull request operation (`superplane.pullRequests.merge`, `superplane task pr merge`, or MCP `merge_pull_request`) with `github_pull_request_tools`, which enforces Factory checks, `expected_head_sha`, and GitHub branch protection rules. See [JavaScript SDK](/automations/javascript-sdk/#pull-requests).

Other providers and actions that depend on durable scheduling or canvas publication state (such as workflow dispatch, waiting for checks, or managed PR review and check publications) also remain outside this synchronous catalog.

## Jira actions (`superplane.jira.*`)

The catalog exposes all six Jira actions. When you supply `project`, SuperPlane verifies that the target issue belongs to that project before making changes. In `updateIssue`, omitted fields stay unchanged, while explicit `false` (`notifyUsers: false`) and empty arrays (`labels: []`) are preserved.

```javascript
const updated = await superplane.jira.updateIssue({
  project: "ENG",
  issueKey: "ENG-128",
  labels: [],
  notifyUsers: false,
});

const workflow = await superplane.jira.getWorkflow({
  project: "ENG",
  issueKey: updated.key,
});

console.log(workflow.availableTransitions);
```

Actions marked **External write** create, modify, or delete data in Jira.

| Method | Effect | Required inputs (and optional inputs) | Returns |
| --- | --- | --- | --- |
| `createIssue` | **External write** | `project`, `issueType`, `summary` (`description`, `assignee`, `status`) | `JiraIssue` (`id`, `key`, `self`, `fields`) |
| `deleteIssue` | **External write** | `project`, `issueKey` (`deleteSubtasks`, default `false`) | `JiraDeletedIssue` (`id`, `key`, `deleted`) |
| `getIssue` | Read | `project`, `issueKey` (`expand`) | `JiraIssue` |
| `getWorkflow` | Read | `project`, `issueKey` | `JiraWorkflow` (`issueKey`, `currentStatus`, `statuses`, `availableTransitions`) |
| `transitionIssue` | **External write** | `issueKey`, `targetStatus` (`project`, `comment`, `resolution`) | `JiraIssue` |
| `updateIssue` | **External write** | `project`, `issueKey` (`summary`, `description`, `issueType`, `assignee`, `priority`, `labels`, `notifyUsers`) | `JiraIssue` |

## Equivalent calls in Bash and Prompt steps

The same selected connections, capabilities, and server-side checks work across JavaScript, Bash, and Prompt steps.

### Runner CLI in Bash steps

Use `superplane integrations` in Bash steps to list permitted actions, inspect their JSON schemas, and invoke them with JSON:

```bash
superplane integrations list
superplane integrations describe github.createIssueComment
superplane integrations call github.createIssueComment --json \
  '{"repository":"acme/api","issueNumber":"42","body":"Checks passed."}'
superplane integrations call jira.updateIssue --file update.json
cat update.json | superplane integrations call jira.updateIssue --file -
```

- Pass input with either `--json` or `--file` (use `-` to read JSON from stdin).
- Successful calls write the provider response as JSON to stdout.
- Failed calls write the error message to stderr and exit with status `1`. Mutations are not retried.

For linked task pull request operations governed by `github_pull_request_tools`, Bash steps use the separate `superplane task pr` commands:

```bash
superplane task pr review-candidates
superplane task pr ensure-reviewers --reviewers-file reviewers.json --expected-head-sha "$HEAD_SHA"
superplane task pr comment --body-file comment.md
superplane task pr close
superplane task pr merge --method squash --expected-head-sha "$HEAD_SHA"
```

`reviewers.json` holds an array of reviewer objects such as `[{"id":123,"login":"reviewer"}]`. Add `--pull-request-id` when the task links multiple pull requests.

### MCP tools in Prompt steps

Prompt agents receive named snake_case MCP tools from the same catalog, such as `github_create_issue_comment`, `github_get_issue`, `jira_create_issue`, and `jira_update_issue`. Each tool exposes its typed input schema, output schema, and `readOnlyHint` annotation.

- Tool discovery lists only actions for ready, selected connections whose capabilities allow that action.
- Every tool call revalidates the binding, execution state, and capabilities on the server.
- Structured MCP results wrap the provider response in `{ result: ... }` so arrays and `null` satisfy the MCP object contract.

## Error handling and mutation retries

Integration calls time out on the server after 55 seconds (and on the runner client after 60 seconds). Upstream errors map to `SuperPlaneError` codes in JavaScript, exit status `1` in Bash, and error tool results in MCP:

- `invalid_input` (`400`): invalid action arguments or mismatched Jira `project`.
- `forbidden` (`403`): connection unselected, not ready, deleted, missing capability, or run inactive.
- `not_found` (`404`): unknown action or missing upstream resource.
- `rate_limited` (`429`, `retryable: true`): upstream GitHub or Jira rate limit.
- `provider_error` (`502`): upstream provider returned an error or missing OAuth credentials.
- `timeout` (`504`, `retryable: true`): action exceeded its deadline or run cancelled.

**Warning:** Neither `@superplane/sdk` nor `superplane integrations` retries automatically. Before retrying an external write (such as `github.createIssueComment`, `github.createIssue`, `github.createRelease`, `jira.createIssue`, or `jira.transitionIssue`) after a timeout or rate limit, query GitHub or Jira first to confirm whether the change already took effect.

## Credentials and token renewal

SuperPlane never sends organization GitHub or Jira credentials (OAuth tokens, GitHub App keys, or Jira API tokens) to the runner sandbox. All integration API calls execute on the SuperPlane server using the pinned organization connection.

Inside the runner, `@superplane/sdk`, `superplane task`, `superplane integrations`, and the built-in MCP server authenticate to SuperPlane using a short-lived, run-scoped access token:

1. **No lifetime lost in queue:** The dispatch worker stores encrypted authorization metadata with the task instead of minting a long-lived token up front. The runner confirms task receipt and requests the first access token only when execution begins (retrying up to three times on temporary errors).
2. **Short token TTL:** Each access token lasts at most five minutes and never outlives the run's execution timeout.
3. **Why runs longer than five minutes still work:** While the automation runs, the trusted runner process automatically requests a fresh access token after three-fifths of the token's lifetime (three minutes for a five-minute token) using its own runner process credential. The runner atomically replaces the token file at `SUPERPLANE_RUNNER_TOKEN_FILE` (mounted read-only in container tasks so replacements are immediately visible). Every SDK, CLI, and MCP request reads `SUPERPLANE_RUNNER_TOKEN_FILE` right before sending the HTTP request, so scripts, multi-step automations, and agent sessions run continuously up to the automation `timeout` (up to `24h`) without re-authenticating.
4. **Immediate revocation and fixed permissions:** Renewal cannot add permissions or change integration bindings. SuperPlane checks execution state, published bindings, and active grants on every renewal and every tool call. Cancelling or finishing a run blocks further tool calls immediately, even before the current five-minute token expires. If renewal stays unavailable when a token expires, the runner stops the run and deletes the token file.

An automation step with shell access can read its current token from `SUPERPLANE_RUNNER_TOKEN_FILE`, so short token lifetimes limit the window if a run token leaks while keeping provider credentials off the runner. Model provider sessions, Git credentials, selected automation `secrets`, and external MCP server credentials are managed separately.
