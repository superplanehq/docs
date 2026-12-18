---
title: Install and connect the CLI
description: Install the SuperPlane CLI, sign in with your browser, and create a workspace from your terminal.
---

Use the SuperPlane command-line interface (CLI) to set up a workspace from a local Git repository. See the [CLI reference](#cli-reference) for commands and scripting examples.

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

## Sign in to SuperPlane

```bash
superplane auth login
```

Press `O` to copy the code and open your browser. Sign in, paste the code into **Terminal code**, and select **Approve sign-in**.

## Create a workspace

From the root of your repository, start the [workspace wizard](/workspaces/create-with-cli/).

```bash
superplane workspace init
```

Follow the prompts to select your organization, repository, and template. If the wizard opens a browser, finish setup there and return to your terminal.

The wizard creates an empty workspace and downloads the template to `.superplane/`. Review the files, then run the commands the CLI prints to preview and apply the changes.

## CLI reference

Use `superplane --help` to list commands. Add `--help` to a command to see its options.

### Sign in and select an organization

| Command | Purpose |
| --- | --- |
| `superplane auth login` | Sign in with a browser. Add `--no-browser` to open the link on another device. |
| `superplane organizations list` | List the organizations you can access. Copy the `SLUG` or `ID` you want to use. |
| `superplane context acme` | Select an organization. Replace `acme` with the slug or ID from the list. |
| `superplane auth logout` | Sign out of the current CLI session. |

If `list` is unavailable, find **Slug** under **General** in your organization settings.

### Configure a workspace

Replace `WEB` with your workspace key. Run the file commands from your repository root.

| Command | Purpose |
| --- | --- |
| `superplane workspace init` | Create an empty workspace and download a template to `.superplane/`. |
| `superplane workspace export --workspace WEB` | Download the configuration of an existing workspace. |
| `superplane workspace plan --workspace WEB` | Preview changes to stages and automations, including removals. |
| `superplane workspace apply --workspace WEB` | Review the plan and confirm the changes. |
| `superplane workspace describe WEB -o json` | Inspect the workspace after you apply the changes. |

To skip the wizard, [run workspace init from a script](/workspaces/init/). See [Workspace as code](/workspaces/workspace-as-code/) for the manifest format.

### Authenticate with an API token

For [scripts and CI](/cli/authentication/#authenticate-a-script-or-agent), create an [API key](/organization/api-keys/). For your own terminal, you can use a [personal API token](/organization/api-keys/#personal-api-tokens). Store the token as `SUPERPLANE_TOKEN` in your secret manager.

An API token selects its own organization. Set the installation URL and check `organization.metadata.id` before you run the job.

```bash
export SUPERPLANE_URL=https://app.superplane.com
superplane organizations get -o json
```

Set both variables together. They override saved credentials. To save a personal token locally, read it from standard input and clear the environment overrides.

```bash
printf '%s' "$SUPERPLANE_TOKEN" | superplane auth login --with-token \
  --url "$SUPERPLANE_URL"
unset SUPERPLANE_URL SUPERPLANE_TOKEN
```

### Inspect workspaces and tasks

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

### Connect to a self-hosted installation

For browser sign-in, run `superplane auth login --url https://superplane.example.com` with your installation URL. For token authentication, set `SUPERPLANE_URL` to the same URL and use a token from that installation. Omit `/api/v1`. See [self-hosting](/self-hosting/overview/) for deployment setup.

## Related tools

- [Connect an MCP client](/agents/mcp/) for editor and agent access through OAuth.
- [API reference](https://superplane.com/api/) for endpoint definitions and client generation.
