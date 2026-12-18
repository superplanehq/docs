---
title: Install and connect the CLI
description: Install the SuperPlane CLI, authenticate with an API token and inspect workspace tasks.
---

Use the SuperPlane command-line interface (CLI) to inspect workspaces and tasks from your terminal or scripts. This guide covers installation, API token authentication and read-only commands for users who already have access to a SuperPlane organization.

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

For an interactive terminal, use [browser sign-in](/cli/authentication/#sign-in-with-a-browser) if `superplane --help` lists `auth`. For older versions, use a [personal API token](/organization/api-keys/#personal-api-tokens). For scripts and agents, use an [organization API key](/organization/api-keys/).

Set `SUPERPLANE_TOKEN` through your secret manager. Set the URL to the installation that issued the token. For SuperPlane Cloud, verify access with these commands.

```bash
export SUPERPLANE_URL=https://app.superplane.com
superplane whoami
```

Check the organization ID before you continue. The two environment variables override saved credentials. See [CLI authentication](/cli/authentication/) to save a credential or switch organizations.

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

## Connect to a self-hosted installation

Set `SUPERPLANE_URL` to your installation's public origin and use a token issued by that installation. Do not append `/api/v1` to the base URL. See [self-hosting](/self-hosting/overview/) for deployment setup.

## Related tools

- [Connect an MCP client](/agents/mcp/) for editor and agent access through OAuth.
- [API reference](https://superplane.com/api/) for endpoint definitions and client generation.
