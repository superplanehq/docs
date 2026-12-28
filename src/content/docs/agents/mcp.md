---
title: Connect an MCP client
description: Connect an editor or agent to the SuperPlane MCP server with OAuth.
---

Connect your editor or agent to a SuperPlane workspace through the Model Context Protocol (MCP). This guide covers the cloud endpoint, client configuration and OAuth authorization for users who already have access to a workspace.

## Before you connect

Use an MCP client that supports remote Streamable HTTP servers and OAuth. Sign in to your SuperPlane account and confirm that you can access the workspace you want to use.

The cloud server endpoint is [the SuperPlane MCP server](https://app.superplane.com/mcp):

```text
https://app.superplane.com/mcp
```

The endpoint accepts MCP requests. Opening it as a web page does not start the client connection or show a documentation page.

## Configure your client

For Cursor, add this entry to your `mcp.json`. Keep any existing servers in the same object:

```json
{
  "mcpServers": {
    "superplane": {
      "url": "https://app.superplane.com/mcp"
    }
  }
}
```

For Claude Code, register the remote HTTP server from your terminal:

```bash
claude mcp add --transport http superplane https://app.superplane.com/mcp
```

You can also open your workspace settings in SuperPlane and use the MCP server connection guide for your client. Client configuration formats differ; use the format for your editor.

## Authorize workspace access

1. Start the connection from your MCP client.
2. Follow the client's sign-in prompt to the SuperPlane authorization page.
3. Sign in and select the organization and workspaces you want the client to access.
4. Review what the client can do and where SuperPlane sends the authorization response. Select **Allow access** if both match your intent.
5. Return to your client and check that it lists the SuperPlane tools.

OAuth handles authorization. Do not paste an API token into the example client configuration. The client can only access the workspaces and operations authorized for that connection.

If the client omits the OAuth `scope` parameter, SuperPlane defaults to `work_orders:read`. Read access can include the organization member directory and email addresses if your role permits it.

For write access, the client must request `work_orders:create` to create tasks. It must request `work_orders:update` to assign tasks or send messages to task agents. Handing off tasks to start agents requires both write scopes. Your role must permit the actions before you can approve them.

### Request a narrower scope on refresh

A `scope` value on a refresh request narrows only the access token that the request returns. It does not change the access that you approved. If a later refresh request omits `scope`, the new access token has every scope from the original authorization.

For example:

1. You authorize `work_orders:read work_orders:create work_orders:update`.
2. The client refreshes with `scope=work_orders:read`. The new access token is read-only.
3. The client uses the new refresh token without `scope`. The new access token has all three scopes again.

This behavior follows [OAuth 2.0 section 6](https://www.rfc-editor.org/rfc/rfc6749.html#section-6). To keep a client read-only, send `scope=work_orders:read` on each refresh request. For a connection that stays read-only, [revoke the client](#revoke-and-reconnect-a-client) and authorize it again with read access only.

## Verify the connection

Ask the client to inspect the available SuperPlane tools and read tasks from an authorized workspace. If no tools appear, check that the endpoint uses `/mcp`, that your client supports remote HTTP with OAuth and that you completed the sign-in prompt.

If access is denied, confirm your workspace membership and reconnect with the intended organization.

## Revoke and reconnect a client

If you connected a client before SuperPlane showed what it could do, revoke and reconnect it to review its access.

1. Open the workspace connection settings and find the client under **Connected clients**.
2. Select **Revoke** and confirm. This removes the client's access for all workspaces in that connection.
3. Start authorization again from your MCP client. If the client uses a saved connection, disconnect it in the client first.
4. Review the capabilities and callback destination before you approve the new connection.

## Connect to a self-hosted installation

Replace `https://app.superplane.com` with your installation's public origin and keep the `/mcp` path. Complete authorization on that installation. See [self-hosting](/self-hosting/overview/) for deployment setup.

## Related tools

- [Install and connect the CLI](/cli/) for terminal and script access.
- [API reference](https://superplane.com/api/) for the OpenAPI specification.
- [MCP client configuration source](https://github.com/superplanehq/superplane/blob/main/web_src/src/lib/workspaceMCPClientConfig.ts) for supported configuration examples.
