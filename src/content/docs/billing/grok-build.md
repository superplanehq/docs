---
title: Run tasks with a Grok Build subscription
description: Connect Grok Build, select a default task owner, and check the models and variants available for each task.
---

Run [workspace automations](/concepts/automations/) with each task owner's personal Grok Build subscription. Each member connects once per organization. You select the [model source](/billing/model-sources/) separately for each workspace.

:::note[Availability]
Grok Build is an experimental feature in SuperPlane `1.2.0`. SuperPlane `1.1.1` does not support Grok Build subscriptions. If your installation has a default hosted model, an installation admin must enable **Grok Build** for your organization.
:::

Grok Build requires an [installation fleet](/self-hosting/fleet-manager/configuration/) with ephemeral runners. The runner image must support Grok Build. Ask your installation admin to check for `cursor_subscription_proxy_v1` in the fleet's `spec.capabilities`. Organization fleets cannot run these tasks.

## Connect your account

The preview uses the Cursor SDK for sign-in. You may see the Cursor name during sign-in. The usage link opens the dashboard on `cursor.com`.

1. Open **Settings → Subscriptions → Grok Build**.
2. Click **Connect Grok Build**. If the sign-in tab does not open, click **Open Grok Build**.
3. Sign in within two minutes. Return to SuperPlane and check for **Connected**.

SuperPlane loads your models after sign-in. If you close the dialog before sign-in finishes, click **View sign-in** to resume. Click **Cancel sign-in** to stop a pending request.

## Switch a workspace to Grok Build

You need [permission to update the workspace](/organization/roles-and-groups/#default-roles). If your installation has no default hosted model, choose **Grok Build subscription** during browser setup. Select a connected owner and click **Confirm Grok Build and continue**. [CLI `1.2.0`](/cli/) cannot select Grok Build during `workspace init`. If you created the workspace with the CLI, switch the model source in the browser.

For an existing workspace, check the intake owners before you switch. The switch replaces the default owner on every intake, including scheduled intakes. Switching subscription providers also clears the previous rotation.

1. Open **Settings → Models**. Next to **Model source**, click **Change**.
2. Click **Select Grok Build subscriptions**.
3. Choose a **Default task owner** with a connected account and at least one permitted model.
4. Review **Affected automations**. Active runs keep their current model source.
5. Click **Switch to Grok Build**.
6. Check that **Model source** shows **Grok Build subscriptions**.

To rotate automatic tasks and automations that run without a task, turn on **Round robin** under **Models**. Select eligible members in order and click **Save assignment**.

## Check models and variants

Automation editors show the default owner's models. To check a different owner, assign a **Backlog** task to that member. Open the menu next to **Start**. Choose a model that the workspace allows and a variant if the model offers one.

Use CLI `1.2.0` or later for [workspace YAML](/workspaces/workspace-as-code/) with Grok Build. Copy `agent.model` and `agent.cursor_variant` from an exported automation. Keep the exact IDs, including prefixes and punctuation. A variant requires a model. Omit `agent.thinking_level` for Grok Build. To use the default, omit both the model and variant.

Before you apply YAML changes, run `superplane workspace plan --workspace WEB` with your workspace key. Resolve any model or variant errors first. Keep the subscription credentials out of the repository.

## Resolve access and usage issues

- If a model is missing, ask the task owner to click **Refresh models** under **Settings → Subscriptions → Grok Build**. Check the workspace model list under **Settings → Models**.
- If the switch lists incompatible automations, clear their model and variant overrides before you retry.
- If the connection expires, click **Reconnect Grok Build** before you retry the task.
- To check limits without starting a task, click **Refresh usage**. This shows usage across your full plan. If usage is unavailable, click **View plan usage in Grok Build**.

The subscription covers model use. [Hosted machine charges](/billing/costs-budgets/) still apply.
