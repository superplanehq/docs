---
title: Install and connect the CLI
description: Install the SuperPlane CLI, sign in with your browser, and create a workspace from your terminal.
---

Use the SuperPlane command-line interface (CLI) to set up a workspace from a local Git repository.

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

From the root of your repository, start the setup wizard.

```bash
superplane workspace init
```

Follow the prompts to select your organization, repository, and template. If the wizard opens a browser, finish setup there and return to your terminal.

The wizard creates an empty workspace and downloads the template to `.superplane/`. Review the files, then run the commands the CLI prints to preview and apply the changes.

See the [CLI reference](/cli/reference/) for commands, options, and examples for scripts.
