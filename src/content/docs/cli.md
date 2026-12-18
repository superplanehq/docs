---
title: Install and connect the CLI
description: Install the SuperPlane CLI on macOS or Linux, verify the binary and list tasks in a workspace.
---

Install the SuperPlane command-line interface (CLI) on your computer or a build runner. Check which version your shell runs, then connect to your organization and list tasks.

## Install the CLI

Use the shell installer on macOS or Linux with an x64 or arm64 processor. You need `curl` and a POSIX shell. Download and review the script before you run it.

```bash
curl -fsSL https://install.superplane.com/install.sh -o install-superplane.sh
cat install-superplane.sh
```

The installer writes to `$HOME/.local/bin/superplane` by default. Set `INSTALL_DIR` before running the script to choose another directory.

```bash
sh install-superplane.sh
export PATH="$HOME/.local/bin:$PATH"
```

Add the same `export` to your shell profile if new terminals cannot find the command.

## Check the installation

Run these checks before you sign in. They show the executable path, CLI version and available workspace commands.

```bash
command -v superplane
superplane version
superplane workspace --help
```

Expect a path to `superplane`, a version number and a command list that includes `list` and `describe`.

- If the path is empty, add the install directory to `PATH`.
- If the path points to another copy, put the intended directory first in `PATH`.
- If you installed `@superplane/cli` through npm, check the version. The npm package can lag behind the [CLI releases](https://github.com/superplanehq/superplane/releases?q=cli%2F). Version `0.30.0` lacks the workspace commands. Use the shell installer or a release binary.

## Pin a version on a build runner

For reproducible jobs, download a specific CLI release and its checksums with the GitHub CLI (`gh`). This example uses `cli/v1.1.1` on macOS with Apple silicon. Replace `darwin-arm64` with `darwin-amd64`, `linux-amd64` or `linux-arm64` for other runners.

Run these commands in an empty temporary directory. Stop if the checksum check fails.

```bash
set -e
asset=superplane-cli-darwin-arm64
gh release download cli/v1.1.1 --repo superplanehq/superplane \
  --pattern "$asset" --pattern checksums.txt
grep "  $asset$" checksums.txt | shasum -a 256 -c -
install -m 755 "$asset" superplane
./superplane version
```

Use `./superplane` from this directory or install the verified binary on the runner's `PATH`. Version `1.1.1` supports the token and task examples below. Check `superplane --help` and `superplane workspace --help` before you use newer commands.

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

List the workspaces you can access in the current organization.

```bash
superplane workspace list
```

Copy a value from the `KEY` column. Replace `WEB` with that key to list open tasks. This works with saved credentials and environment variables.

```bash
superplane tasks list --workspace WEB
```

For scripts and agents, pass the workspace explicitly and request JSON. The workspace list returns an array. Use the `key` or `id` of the intended workspace.

```bash
superplane workspace list -o json
superplane tasks list --workspace WEB -o json
```

If you use a saved context, you can set a default workspace for later task commands.

```bash
superplane workspace active WEB
superplane tasks list
```

## Connect to a self-hosted installation

Set `SUPERPLANE_URL` to your installation's public origin and use a token issued by that installation. Do not append `/api/v1` to the base URL. See [self-hosting](/self-hosting/overview/) for deployment setup.

## Related tools

- [Connect an MCP client](/agents/mcp/) for editor and agent access through OAuth.
- [API reference](https://superplane.com/api/) for endpoint definitions and client generation.
