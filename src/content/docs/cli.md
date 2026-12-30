---
title: Install and connect the CLI
description: Install the SuperPlane CLI, sign in from your browser or use an API token, and inspect workspace tasks.
---

Use the SuperPlane command-line interface (CLI) to inspect workspaces and tasks from your terminal or scripts. Sign in with your browser for interactive use. Use an API token for scripts and continuous integration (CI).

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

## Sign in from your browser

Run `superplane auth login`. In your browser, sign in to SuperPlane and enter the code from your terminal. Select **Approve sign-in**. If the browser does not open, use `superplane auth login --no-browser` and open the link from your terminal.

Check your account and select an organization. Replace `your_org` with an organization slug or ID from the list:

```bash
superplane whoami
superplane organizations list
superplane context your_org
```

On installations that support renewal, the CLI renews your sign-in when a command needs a new access token. Access tokens last eight hours. Each renewal starts a new 180-day period. If 180 days pass without renewal, run `superplane auth login` again.

If your organization requires single sign-on (SSO), sign in through that organization in your browser. Run `superplane auth login` again if the CLI reports that your SSO sign-in expired. If you signed in before your installation supported renewal, sign in again to receive renewable credentials.

## Sign out of the CLI

Run `superplane auth logout` to revoke the CLI session and remove its saved credentials. The browser session stays signed in. If you cannot reach the installation, run `superplane auth logout --local` to remove your saved credentials. The remote CLI session can remain active.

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

For browser sign-in, run `superplane auth login --url https://superplane.example.com` with your installation's public URL. For scripts, set `SUPERPLANE_URL` and use an API token from that installation. Do not append `/api/v1` to the URL. See [self-hosting](/self-hosting/overview/) for deployment setup.

## Related tools

- [Connect an MCP client](/agents/mcp/) for editor and agent access through OAuth.
- [API reference](https://superplane.com/api/) for endpoint definitions and client generation.
