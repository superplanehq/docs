---
title: Install and connect the CLI
description: Install the SuperPlane CLI, sign in, and select organizations and workspaces.
---

Use the SuperPlane command-line interface (CLI) to inspect workspaces and tasks from your terminal or scripts. Sign in with your browser or use an API token for one organization.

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

## Sign in with your browser

Run `superplane auth login` to sign in to the hosted service. For another installation, pass its hostname:

```bash
superplane auth login --hostname staging.superplane.com
superplane auth status
```

`auth status` lists saved sign-ins by hostname. If you have multiple accounts on one host, select the active account with `auth switch`:

```bash
superplane auth switch --hostname staging.superplane.com --user alice@example.com
```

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

## Discover model sources

Sign in with `superplane auth login` to see your [model sources](/billing/model-sources/) before you choose a repository or workspace:

```bash
superplane model-sources list
superplane model-sources list --org acme -o json
```

The list shows source IDs, the workspace creation default, connection status, and workspace creation eligibility. A connected subscription can appear even when `workspace init` cannot use it. A personal sign-in shows your subscription connections. To see the organization's provider key status, you need permission to read integrations.

Use `--org` with an organization slug or ID to override `SUPERPLANE_ORG` and the saved context. An explicit `-W org/workspace` can select the organization and must agree with `--org` if you pass both. These overrides do not change your saved context. An API token only applies to its issuing organization.

**Breaking change:** Replace `superplane workspace model-sources list --repo your_org/your_repo` with `superplane model-sources list`. Remove `--repo` and `--host` from the discovery command. Keep `--repo` and any repository `--host` on `superplane workspace init`. Use `SUPERPLANE_HOST` to select a SuperPlane installation for both commands.

Run `superplane model-sources list` without overrides only if the default host and organization match where you'll create the workspace. If the default organization on the selected host differs, pass the same `--org your_target_org` to both commands.

In JSON scripts, replace the `ready` array with IDs from `sources` where `workspaceCreation` is `eligible`. Pass an eligible ID to `superplane workspace init --model-source`.

## Inspect workspaces and tasks

After browser sign-in, `workspace list` shows workspaces from all your organizations on the current host. The organization column gives the slug or ID to use with the workspace key. With a default organization, `--org`, or an API token, the command lists only workspaces in that organization. JSON and YAML output include each workspace's organization.

```bash
superplane workspace list
superplane workspace list --org acme
```

Use `-W` or `--workspace` to select a workspace for one command. Use a key, `ORG/WORKSPACE`, `HOST/ORG/WORKSPACE`, or a workspace URL:

```bash
superplane tasks list -W acme/DEMO
superplane tasks list -W staging.superplane.com/acme/DEMO
superplane tasks list -W https://staging.superplane.com/acme/workspaces/demo-abcd1234
```

To save defaults for the active account, select an organization, then select a workspace:

```bash
superplane organizations set acme
superplane workspace active DEMO
superplane tasks list
```

Use `SUPERPLANE_HOST`, `SUPERPLANE_ORG`, and `SUPERPLANE_WORKSPACE` to set defaults for a process without changing saved settings. Explicit targets take precedence over environment defaults. Environment defaults take precedence over saved defaults.

An API token only applies to its issuing host and organization. If the Git `origin` remote matches more than one workspace in scope, pass an explicit workspace.

For structured output in a script, request JSON:

```bash
superplane tasks list --output json
```

Use command help to inspect the options supported by your installed version:

```bash
superplane workspace --help
superplane tasks --help
```

## Connect to a self-hosted installation

Set `SUPERPLANE_URL` to your installation's public origin and use a token issued by that installation. Do not append `/api/v1` to the base URL. See [self-hosting](/self-hosting/overview/) for deployment setup.

## Related tools

- [Connect an MCP client](/agents/mcp/) for editor and agent access through OAuth.
- [API reference](https://superplane.com/api/) for endpoint definitions and client generation.
