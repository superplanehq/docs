---
title: MCP servers
description: Connect external tools that agents can call during an automation run through the Model Context Protocol.
---

MCP servers give agents tools from other services, connected through the Model Context Protocol (MCP). For example, a Linear server lets an agent read an issue, and a Sentry server lets it read an error. MCP servers you add under **Agent** are available to every automation run in the workspace.

This page covers the servers your agents call. To call SuperPlane from your own editor, see [Connect an MCP client](/agents/mcp/).

## Add a server

Under **Agent**, add an MCP server from the catalog or by URL.

- **From the catalog:** choose a common service, such as GitHub, GitLab, Jira, Linear, Notion, Figma, Slack, Sentry, Datadog, Grafana, Vercel, Cloudflare, Stripe, or Supabase. Most catalog servers sign you in with the service. A few, such as GitHub and CircleCI, take an access token instead.
- **By URL:** enter the server's `https` URL. Add a header only when the server needs a credential. Each header has a name and a secret.

## Choose tools

Each server lists its tools. Turn off the tools you don't want agents to use. The server shows how many of its tools are on.

## Rules

- Custom servers need an `https` URL on a public host.
- Removing a server removes it for every agent in the workspace.
