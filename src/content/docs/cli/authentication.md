---
title: Authenticate the SuperPlane CLI
description: Sign in from a terminal, select an organization, or run scripts and agents with an API key.
---

Use browser sign-in for your own terminal. Give each unattended job its own [organization API key](/organization/api-keys/). Check the account and organization before you change a workspace.

## Sign in with a browser

Browser sign-in requires [CLI `1.2.0`](/cli/#install-the-cli) or later and SuperPlane `1.2.0` or later. If either version is `1.1.1` or earlier, [use a token](#authenticate-a-script-or-agent).

The CLI uses SuperPlane Cloud by default. Clear any token overrides in this shell before signing in.

```bash
unset SUPERPLANE_URL SUPERPLANE_TOKEN
superplane auth login
```

For a self-hosted server, run `superplane auth login --url https://superplane.example.com` with your own installation URL. Use HTTPS except on localhost or a loopback address. Omit `/api/v1`.

1. Press `O` to copy the code and open your browser. For a remote terminal, use `--no-browser` and open the printed link on another device.
2. Sign in and check **Account** and **Request time**. Only approve a request you started.
3. Enter the code from your terminal in **Terminal code** and click **Approve sign-in**.
4. Return to the terminal. If the request expired, start a new login. If your organization requires single sign-on, sign in through the organization first.

## Select an organization

After browser sign-in, list the organizations you can access. An asterisk marks the current organization.

```bash
superplane organizations list
```

If the list is empty, run [`superplane workspace init`](/workspaces/create-with-cli/) to create your first organization. If the CLI has no `list` command under `organizations`, find **Slug** under **General** in your organization settings.

Replace `acme` with the organization's slug or ID. Select the organization, then list its workspaces.

```bash
superplane context acme
superplane workspace list
```

Use `superplane contexts -o json` to list saved contexts. If two installations share a slug, add `--url` to `superplane context` to select the installation.

## Authenticate a script or agent

CLI `1.1.1` and `1.2.0` both support token authentication through environment variables. In organization settings, open **API keys** and select **Create API key**. Choose the lowest role and scope the job needs. Workspace commands require organization-wide access. For your own terminal, you can also create a [personal API token](/organization/api-keys/#personal-api-tokens).

Store the token as `SUPERPLANE_TOKEN` in a secret manager. Set `SUPERPLANE_URL` to the server that issued it. Run these checks in the job before making changes.

```bash
export SUPERPLANE_URL=https://app.superplane.com
superplane organizations get -o json
superplane workspace list -o json
```

Stop if a command fails or `organization.metadata.id` differs from the expected ID. Both variables must be set together. They override the saved context. Pass `--workspace` to task commands because environment credentials cannot save an active workspace.

## Save a personal token locally

With CLI `1.2.0` or later, read a token from standard input to keep it out of command arguments. First set both environment variables as shown above. Check that the URL matches the installation that issued the token.

```bash
printf '%s' "$SUPERPLANE_TOKEN" | superplane auth login --with-token \
  --url "$SUPERPLANE_URL"
unset SUPERPLANE_URL SUPERPLANE_TOKEN
```

The token selects its own organization. For browser sessions and imported tokens, the CLI uses the system credential store. If that store is unavailable, the CLI warns you and saves a private file.

On CLI `1.1.1`, use `superplane connect BASE_URL API_TOKEN`. This passes the token as a command argument and stores it in the CLI configuration file. Use environment credentials on shared machines.

## Sign out

Run `unset SUPERPLANE_URL SUPERPLANE_TOKEN` to stop using environment credentials. For credentials saved with `auth login`, run `superplane auth logout` to remove the current credential.

For browser sign-in, logout also revokes the CLI session. Use `--local` only to remove the local copy. For an API token, revoke it separately in SuperPlane.
