---
title: Install and connect the CLI
description: Install the SuperPlane CLI, validate workspace files, and run and inspect workspace automations.
---

Use the SuperPlane command-line interface (CLI) to validate local workspace files and run automations from your terminal or scripts. This guide covers installation, authentication, and how to inspect the tasks and logs from a run.

## Install the CLI

The npm package supports macOS and Linux on x64 and arm64. With Node.js and npm installed, run:

```bash
npm install -g @superplane/cli
superplane --help
```

The package downloads the matching platform binary from [the SuperPlane installer service](https://install.superplane.com/install.sh). For installation without npm, download and review the installer, then run it:

```bash
curl -fsSL https://install.superplane.com/install.sh -o install-superplane.sh
sh install-superplane.sh
superplane --help
```

Windows is not supported by the npm distribution. See [the CLI distribution instructions](https://github.com/superplanehq/superplane/blob/main/release/superplane-cli-npm/README.md) for supported platforms and installation alternatives.

## Authenticate with an API token

Obtain an API token for the organization you intend to use. For scripts and CI, create an [API key](/organization/api-keys/). For your own terminal, create a [personal API token](/organization/api-keys/#personal-api-tokens). Set the installation URL and token in your shell; replace `your_access_token_here` with your token:

```bash
export SUPERPLANE_URL=https://app.superplane.com
export SUPERPLANE_TOKEN=your_access_token_here
superplane whoami
```

For unattended scripts, inject the token through your secret manager or CI secret configuration. Do not commit tokens to source control or include them in shared logs.

To save the organization as your current CLI context, run:

```bash
superplane connect "$SUPERPLANE_URL" "$SUPERPLANE_TOKEN"
```

The command validates the token and saves a local context. Environment variables override the saved context. To use the saved context in later commands, remove the environment overrides:

```bash
unset SUPERPLANE_URL SUPERPLANE_TOKEN
superplane whoami
```

## Set up a workspace without the terminal wizard

If you set `SUPERPLANE_URL` and `SUPERPLANE_TOKEN` earlier, unset them to use browser sign-in. Sign in once and approve the request in your browser. Then list your organizations and select one by slug or ID. Replace `your_organization_slug` with a slug from the list.

```bash
superplane auth login
superplane organizations list
superplane context your_organization_slug
```

List the repositories and templates available in that organization:

```bash
superplane workspace repositories list
superplane workspace templates list
```

From your repository root, run `workspace init` with a repository and template from those lists:

```bash
superplane workspace init --repo acme/project --template @acme/review
```

Both flags let the command run without terminal prompts. If the command returns a setup URL, open it to complete the required browser steps. Then run the same command again.

## Inspect workspaces and tasks

List the workspaces you can access:

```bash
superplane workspace list
```

Select an active workspace, replacing `your_workspace_key` with a key from the list, then list its tasks:

```bash
superplane workspace active your_workspace_key
superplane tasks list
```

For structured output in a script, request JSON:

```bash
superplane tasks list --output json
```

Use command help to inspect the options supported by your installed version:

```bash
superplane workspace --help
superplane tasks --help
```

## Validate workspace files offline

Run `validate` from your repository root. It reads `.superplane/main.yml` and checks the manifest and its referenced automation files without login or network access.

```bash
superplane workspace validate
superplane workspace validate -f config/workspace.yml --root . -o json
```

Use `-f -` to read a self-contained manifest from standard input. A manifest on standard input cannot reference other files. JSON and YAML output include `valid` and `diagnostics`. Invalid input exits with status 1.

After local validation, run `superplane workspace plan --workspace PAY`. Plan checks live settings, bindings, and the server catalog. Apply your configuration before you start an automation.

## Start and watch a workspace automation

This example uses an applied automation named `osv-vulnerability-scan` in workspace `PAY`. For another automation, use its manifest ID or canvas UUID from `automations list`.

```bash
superplane workspaces describe PAY
superplane automations list --workspace PAY
superplane automations describe osv-vulnerability-scan --workspace PAY
superplane automation run osv-vulnerability-scan --workspace PAY --watch
```

Check `Workspace start` in the description. If the automation requires a task, start it from that task. Without `--watch`, the start command returns the run ID and link. With `--watch`, it also shows step status and links to tasks the run creates. Press Ctrl+C to stop waiting while the run continues on SuperPlane.

After a completed run, open any task link from the output. If the run reports `PAY-42`, use the following commands to find and inspect the draft task:

```bash
superplane tasks list --workspace PAY --state draft
superplane tasks describe --workspace PAY --task PAY-42
```

If the watch reports zero tasks, SuperPlane confirmed that the run created none. An unknown outcome means the run did not report enough information to confirm the task outcome.

## Recover after a failed run

A failed or canceled watched run exits with a nonzero status. It keeps the run ID and any task links. Run the logs command that the CLI prints. Replace `your_run_id` with the ID of the failed run when you enter the command yourself:

```bash
superplane runs logs your_run_id --workspace PAY
```

Use the step and attempt headings to locate the failure. If logs are not ready, run the same logs command again. If the start command could not confirm the request, check the workspace run history before starting another run.

Use `-o json` or `-o yaml` for scripts. With `--watch`, progress goes to standard error. The final result goes to standard output and keeps the run ID and known tasks on failure.

## Connect to a self-hosted installation

Set `SUPERPLANE_URL` to your installation's public origin and use a token issued by that installation. Do not append `/api/v1` to the base URL. See [self-hosting](/self-hosting/overview/) for deployment setup.

## Related tools

- [Connect an MCP client](/agents/mcp/) for editor and agent access through OAuth.
- [API reference](https://superplane.com/api/) for endpoint definitions and client generation.
