---
title: Claude Code subscriptions (experimental)
description: Connect a personal Claude subscription to run Claude Code on self-hosted SuperPlane. This feature is experimental.
---

Bring your own subscription (BYOS) to run Claude Code on [self-hosted SuperPlane](/self-hosting/overview/). Each [task](/concepts/tasks/) uses its owner's connected Claude account.

:::note[Availability]
Claude Code BYOS is experimental and available only on self-hosted SuperPlane `1.2.0` or later. SuperPlane Cloud does not support it, even with self-hosted runners.
:::

On SuperPlane Cloud or `1.1.1`, you can use [Codex with ChatGPT](/billing/bring-your-own-subscription/) or an [Anthropic API key](/billing/model-sources/) if your plan allows it.

## Connect your Claude account

Each member connects a personal Claude account once per organization. The account must include Claude Code access. SuperPlane runs `claude setup-token` on a runner. You do not need a local installation or an Anthropic API key.

1. Open **Settings → Subscriptions → Claude Code**.
2. Click **Connect Claude**, then **Start sign-in**.
3. When the runner is ready, click **Open Claude**.
4. Sign in to Claude and approve access.
5. Copy the code from Claude. In SuperPlane, paste it into **Code from Claude** and click **Submit code**.
6. Wait for **Connected** and click **Done**.

The runner waits up to 10 minutes for the code. If the session expires, start again with a new code. Keep the code out of task prompts, logs, and repository files.

## Switch a workspace to Claude Code

You need [permission to update the workspace](/organization/roles-and-groups/#default-roles). If your installation has a default hosted model, ask your administrator to enable **Claude Code subscriptions** for your organization.

:::caution[Check intake owners before you switch]
The switch replaces the default owner on every intake, including scheduled intakes. If you switch from another subscription provider, SuperPlane clears the round robin rotation.
:::

1. Open **Settings → Models** in the workspace.
2. Next to **Model source**, click **Change**.
3. Click **Select Claude subscriptions**.
4. Choose a **Default task owner** who has connected Claude.
5. Click **Switch to Claude Code**. Check that **Model source** shows **Claude subscriptions**.

To rotate automatic assignments, turn on **Round robin** under **Models**. Select connected members in order and click **Save assignment**.

## Create a workspace with Claude Code

If your installation has no default hosted model, select **Claude Code subscription** during workspace setup. You can also use the [workspace wizard](/workspaces/create-with-cli/) in CLI `1.2.0` or later.

Replace the example URL with your self-hosted installation URL. Sign in as the member who connected Claude, then start the wizard from your repository root.

```bash
superplane auth login --url https://superplane.example.com
superplane workspace init --model-source claude-subscription
```

Review the template and follow the printed commands to preview and apply it.

## Check the task owner's models

Assign a task in **Backlog** to one connected member. Open the menu next to **Start**. Check **Model** and **Thinking** for the options that the owner's subscription and the workspace allow.

To restrict models, clear **Use all available models** under **Settings → Models**. Select the models and click **Save models**. If you use round robin, choose models that every member in the rotation can use.

In [workspace YAML](/workspaces/workspace-as-code/), omit `agent.model` to let SuperPlane select a default that the owner can use. To request a specific model and effort, use the IDs from an export. This example sets high effort for Sonnet in a custom automation. Check that the task owner can use both settings.

```yaml
agent:
  model: sonnet
  thinking_level: high
```

Use CLI `1.2.0` or later to validate Claude subscription settings. Replace `WEB` with your workspace key and run `superplane workspace plan --workspace WEB` before you apply the files.

## Resolve connection and model errors

- If the switch lists incompatible automations, clear their model overrides or choose compatible models. Retry the switch.
- If **Reconnect required** appears, wait for active runs to finish. Click **Reconnect Claude** under **Settings → Subscriptions → Claude Code**.
- If you see **No usage reported yet**, check again after a run. Claude Code must report usage limits before SuperPlane can display them.

Each task counts toward its owner's Claude subscription limits.
