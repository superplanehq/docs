---
title: Non-interactive workspace init
description: Create a SuperPlane workspace without prompts for agents, scripts, and CI. Discover repositories and templates, use JSON output, and handle retries.
---

Use non-interactive workspace init from agents, scripts, or continuous integration (CI). Pass both `--repo` and `--template` to `superplane workspace init` to skip the wizard. Add `--output json` for structured output. The command creates an empty workspace in SuperPlane and writes the template to `./.superplane/`. Run it once per new workspace. For an existing workspace, use [plan and apply](/workspaces/workspace-as-code/#plan-and-apply-changes).

## Check the target organization

Run `superplane workspace init --help` in the [SuperPlane CLI](/cli/). Check for `--repo`, `--template`, and `--model-source`. If the command or any of these flags is missing, [create the workspace in the browser](/get-started/quickstart/).

For an unattended job, use an organization-wide [API key](/organization/api-keys/) with the **Maintainer** role. Set `SUPERPLANE_URL` and `SUPERPLANE_TOKEN` through your secret manager. Before the job runs, complete billing and grant the organization access to the repository for tasks.

An API key needs a ready [model source](/billing/model-sources/) that uses hosted models or a provider key. Personal subscriptions require a member account.

For a saved browser session, run `superplane organizations list` to find the slug or ID. If `list` is unavailable, copy the slug from organization settings. Run `superplane context acme` with your slug or ID in place of `acme`. An API key already selects its organization.

Before you create the workspace, check that `organization.metadata.id` matches your target.

```bash
superplane organizations get --output json
```

## Find the repository and template

List available repositories and registered templates. Use the exact repository name and template handle from the results.

```bash
superplane workspace repositories list --output json
superplane workspace templates list --output json
```

- Read the `repositories` array. To search by name, add `--search widget`. If the result includes `nextCursor`, pass its value to `--cursor` with the same search.
- GitHub.com is the default. For [other Git hosts](/integrations/source-control/), add `--host acme.ghe.com` or `--host bitbucket.org` to both repository discovery and `init`. Bitbucket requires a linked member account and the SuperPlane app.
- The template list is an array. Choose a `handle` from that array and record its `sha` for review. If the list is empty, ask your installation administrator to register a template.

## Create the workspace once

Run the command at the repository root. Replace `acme/widget` and `@superplanehq/code-review` with your selections. The CLI stops before creation if a destination file already exists.

```bash
superplane workspace init \
  --repo acme/widget \
  --template @superplanehq/code-review \
  --output json
```

The CLI uses the only ready model source or the default. If several sources are ready without a default, the error lists their IDs. Add `--model-source` with one of those IDs. For example, `--model-source anthropic` uses a connected Anthropic API key.

[Claude Code subscriptions](/billing/claude-code/) are experimental and available only on self-hosted SuperPlane. If the installation has no default hosted model, a member who connected Claude can use `--model-source claude-subscription` after browser sign-in.

Read standard output even if the command exits with an error. The CLI can return a setup link as JSON.

| Result | Next action |
| --- | --- |
| Exit `0` with `workspace_key` | Save the key and `workspace_url`. Verify `repository` and compare `template_revision` with the recorded `sha`. The local `manifest_path` is `.superplane/main.yml`. |
| Exit `1` with `status: needs_user_action` | Pause the script. Have the signed-in member open `next_action.url` within 30 minutes. After setup, repeat the same command with the same CLI context. |
| Other failure | Check `error` or standard error. Run `superplane workspace list` before retrying. A failed download can leave an empty workspace. |

Only browser sign-in supports the setup link. Keep the URL out of shared logs. With an API token, complete missing setup in SuperPlane first. If the error identifies a workspace that already exists, stop. A second `init` can create a duplicate.

## Apply the reviewed files

Keep the downloaded files available through the apply step. Replace `WEB` with the `workspace_key` from the successful response. Inspect the manifest and referenced automation files, then preview the changes.

```bash
superplane workspace plan --workspace WEB --output json
```

Stop on a nonzero exit. Resolve any `diagnostics` and review `changes`. After approval, apply the files from the same directory.

```bash
superplane workspace apply --workspace WEB --yes --output json
```

The apply command recalculates the plan. With `--yes`, it skips confirmation. It writes the plan to standard error and the result to standard output.

After a successful apply, check that `lines` includes the `Delivery` line.

```bash
superplane workspace describe WEB --output json
```
