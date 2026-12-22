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

Set `SUPERPLANE_URL` to your installation's public origin and use a token issued by that installation. Do not append `/api/v1` to the base URL. See [self-hosting](/self-hosting/overview/) for deployment setup.

## Export recorded model usage

Use an installation admin's named [personal API token](/organization/api-keys/#personal-api-tokens) with the installation URL. Organization API keys and organization admin access alone do not grant access. SuperPlane checks the account's current installation role on each request.

Use `list-usage` to export one page of stored model usage events. Each retry has a separate row.

```bash
superplane spending list-usage --installation --from 2026-10-01 \
  --to 2026-11-01 --limit 50 --output json
```

| Flag | Purpose |
| --- | --- |
| `--installation` | Required. Use the installation admin API. |
| `--from`, `--to` | Filter by occurrence time. `--from` is inclusive and `--to` is exclusive. Use a UTC date (`YYYY-MM-DD`) or an RFC 3339 timestamp with `Z` or an offset. The end defaults to the current time. The start defaults to 30 days before the end. |
| `--organization`, `--run-id`, `--node-execution-id` | Match stored IDs. Supply UUIDs. |
| `--provider`, `--model` | Match the stored provider and model names exactly. |
| `--funding-source` | Match `hosted`, `byok`, or `subscription`. |
| `--limit`, `--cursor` | Return 50 events by default, or specify 1–100. Use the previous page's `nextCursor` to continue. |
| `--output` | Use `text`, `json`, or `yaml`. |

Filters apply together. JSON and YAML include `events` and the effective UTC `from` and `to`. For the next page, repeat the filters and pass `nextCursor` to `--cursor`. You can omit the time bounds when you use a cursor. The final page has no `nextCursor`.

The output preserves the stored token counts and total. Provider and billed costs are integers in micros. One million micros equals one unit of the listed currency. A stored zero does not confirm that usage was free. Unavailable IDs and unknown cost provenance are absent. `costSource`, when present, is `provider`, `subscription`, or `price_book`. `priceBookVersion` retains the stored version, including any suffix.

### Delegate spending reads to agents

Put an operator-controlled broker or isolated service between the agent and SuperPlane. Allow only these exact operations. Enable each operation when your installed CLI supports it:

- `superplane spending list-usage --installation`
- `superplane spending list-tasks --installation`
- `superplane spending list-rates --installation`
- `superplane spending list-provider-usage --installation`

Accept typed arguments and validate them against an allowlist for each operation. Reject extra flags and arbitrary commands. Configure one trusted installation URL in the service. Reject redirects and prevent agent-supplied configuration, environment variables, or arguments from changing the target.

Load the admin token from a secret store in the trusted process. Keep it out of the agent's environment, files, logs, and prompts. Return only the approved read output to the agent. An unrestricted CLI or a token passed to the agent does not enforce this boundary.

## Related tools

- [Connect an MCP client](/agents/mcp/) for editor and agent access through OAuth.
- [API reference](https://superplane.com/api/) for endpoint definitions and client generation.
