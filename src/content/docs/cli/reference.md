---
title: CLI reference
description: Look up SuperPlane CLI commands for authentication, workspace configuration, and tasks.
---

Use `superplane --help` to list commands. Add `--help` to a command to see its options. For installation and first-time setup, see [Install and connect the CLI](/cli/).

## Sign in and select an organization

| Command | Purpose |
| --- | --- |
| `superplane auth login` | Sign in with a browser. Add `--no-browser` to open the link on another device. |
| `superplane context your_organization_slug` | Select an organization by slug or ID after browser sign-in. |
| `superplane whoami -o json` | Check the signed-in account and `organizationId`. |
| `superplane auth logout` | Sign out of the current CLI session. |

## Configure a workspace

Replace `WEB` with your workspace key. Run the file commands from your repository root.

| Command | Purpose |
| --- | --- |
| `superplane workspace init` | Create an empty workspace and download a template to `.superplane/`. |
| `superplane workspace export --workspace WEB` | Download the configuration of an existing workspace. |
| `superplane workspace plan --workspace WEB` | Preview changes to stages and automations, including removals. |
| `superplane workspace apply --workspace WEB` | Review the plan and confirm the changes. |
| `superplane workspace describe WEB -o json` | Inspect the workspace after you apply the changes. |

See [Workspace as code](/workspaces/workspace-as-code/) for the manifest format.

## Authenticate with an API token

For scripts and CI, create an [API key](/organization/api-keys/). For your own terminal, you can use a [personal API token](/organization/api-keys/#personal-api-tokens). Store the token as `SUPERPLANE_TOKEN` in your secret manager.

Set the installation URL and verify the organization before you run the job.

```bash
export SUPERPLANE_URL=https://app.superplane.com
superplane whoami -o json
```

Set both variables together. They override saved credentials. To save a personal token locally, read it from standard input and clear the environment overrides.

```bash
printf '%s' "$SUPERPLANE_TOKEN" | superplane auth login --with-token \
  --url "$SUPERPLANE_URL"
unset SUPERPLANE_URL SUPERPLANE_TOKEN
superplane whoami
```

## Inspect workspaces and tasks

List the workspaces you can access. Copy the key of the intended workspace and replace `WEB` with it.

```bash
superplane workspace list
superplane tasks list --workspace WEB
```

In scripts, pass the workspace key explicitly and request JSON.

```bash
superplane tasks list --workspace WEB --output json
```

With a saved context, you can set a default workspace for later commands.

```bash
superplane workspace active WEB
superplane tasks list
```

## Connect to a self-hosted installation

For browser sign-in, run `superplane auth login --url https://superplane.example.com` with your installation URL. For token authentication, set `SUPERPLANE_URL` to the same URL and use a token from that installation. Omit `/api/v1`. See [self-hosting](/self-hosting/overview/) for deployment setup.

## Related tools

- [Connect an MCP client](/agents/mcp/) for editor and agent access through OAuth.
- [API reference](https://superplane.com/api/) for endpoint definitions and client generation.
