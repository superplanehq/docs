---
title: Run Claude Code with your Claude subscription
description: Connect your Claude account, switch a workspace to Claude Code, and check which models each task owner can use.
---

Bring your own subscription (BYOS) to run Claude Code with each [task](/concepts/tasks/) owner's Claude account. Each member connects once per organization. A workspace maintainer then selects Claude subscriptions as the [model source](/billing/model-sources/).

Claude Code subscriptions require SuperPlane `1.2.0` or later. On `1.1.1`, you can use [Codex with a ChatGPT subscription](/billing/bring-your-own-subscription/) or an [Anthropic API key](/billing/model-sources/) if your plan allows it.

## Connect your Claude account

Use a personal account with access to Claude Code. SuperPlane runs `claude setup-token` on a runner. You do not need a local installation or an Anthropic API key.

1. Open **Settings → Subscriptions → Claude Code**.
2. Click **Connect Claude**, then **Start sign-in**.
3. When the runner is ready, click **Open Claude**.
4. Sign in to Claude and approve access.
5. Copy the code from Claude. In SuperPlane, paste it into **Code from Claude** and click **Submit code**.
6. Wait for **Connected** and click **Done**.

The runner waits up to 10 minutes for the code. If the session expires, start again with a new code. Keep the code out of task prompts, logs, and repository files.

## Switch a workspace to Claude Code

You need [permission to update the workspace](/organization/roles-and-groups/#default-roles). On SuperPlane Cloud, the organization must have **Claude Code subscriptions** enabled. A self-hosted installation without a default hosted model can switch without this setting.

:::caution[Check intake owners before you switch]
The switch replaces the default owner on every intake, including scheduled intakes. If you switch from another subscription provider, SuperPlane clears the round robin rotation.
:::

1. Open **Settings → Models** in the workspace.
2. Next to **Model source**, click **Change**.
3. Click **Select Claude subscriptions**.
4. Choose a **Default task owner** who has connected Claude.
5. Click **Switch to Claude Code**. Check that **Model source** shows **Claude subscriptions**.

To rotate automatic assignments, turn on **Round robin** under **Models**. Select connected members in order and click **Save assignment**.

For a new workspace, select **Claude Code subscription** during setup if available. If your installation has no default hosted model, you can also use [CLI `1.2.0`](/cli/) or later. After browser sign-in, run `superplane workspace init --model-source claude-subscription` to start the wizard with your connected account.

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

The subscription covers model use. [Hosted machine charges](/billing/costs-budgets/) still apply.
