---
title: Run Codex with your ChatGPT subscription
description: Run Codex in a workspace on each task owner's ChatGPT subscription.
---

Bring your own subscription (BYOS) runs Codex on a personal ChatGPT subscription on any SuperPlane plan. Each member connects their own ChatGPT account. A task uses that task owner's subscription and the models the workspace allows.

<figure class="sp-media-figure sp-media-figure--flush not-content">
  <img
    src="https://docs-assets.superplane.com/videos/superplane_byo_chatgpt_1280.gif"
    alt="Connecting a ChatGPT subscription to SuperPlane"
    loading="lazy"
    decoding="async"
  />
</figure>

SuperPlane adds no charge for model use through your connected ChatGPT account. Hosted machines are still billed at SuperPlane machine rates from your credits, unless you run on your own machines. See [SuperPlane pricing](https://superplane.com/pricing/) for current plan terms.

## Connect your ChatGPT account

You can connect your ChatGPT account once per organization and use it in every workspace in that organization.

1. In SuperPlane `1.2.0` or later, open **Settings → Subscriptions → Codex**. In `1.1.0` and `1.1.1`, open **Settings → Account → Codex**.
2. In ChatGPT, allow device sign-in in Security settings. See [device code authentication](https://learn.chatgpt.com/docs/auth#preferred-device-code-authentication-beta).
3. Click **Connect ChatGPT**.
4. Copy the sign-in code.
5. Click **Open ChatGPT** and enter the code.
6. Wait until ChatGPT is connected.

The usage card shows the last snapshot SuperPlane saved at sign-in or during an automation run that uses Codex.

## Select ChatGPT for the workspace

1. Open **Settings → Models**.
2. Next to **Model source**, click **Change**.
3. Click **Select ChatGPT subscriptions**.
4. Choose a **Default task owner** who has ChatGPT connected.
5. Click **Switch to Codex**.

The default task owner is the person SuperPlane assigns when an intake creates a task. Codex runs that task on the owner's ChatGPT subscription. A new intake task has no owner yet, so SuperPlane needs a connected member before it can create the task.

<div class="sp-first-project-note">

:::note[NOTE]
This replaces the default owner on every intake, including scheduled intakes and intakes that already name another owner.
:::

</div>

If no member is connected, click **Connect Codex** in the dialog and finish sign-in. Then choose the default owner.

You need the **Maintainer** or **Admin** role to switch the source.

## Choose models

The model list combines catalogs from members who have ChatGPT connected. A task uses models that its owner's subscription includes and that the workspace allows.

1. Keep **Use all available models** selected, or clear it and select models.
2. Click **Save models**.

Models marked **Unavailable from connected members** are saved on the workspace and missing from the connected members' catalogs. Select an available model, or ask a connected member to click **Refresh usage and models**.

In the **Models** page, the member table lists who has ChatGPT connected and the last saved usage snapshot. Open the row menu and click **Set as default task owner**. Confirm **Save default owner**. That confirmation replaces the default owner on every intake.

## Assign work

Set the task owner to a member who has ChatGPT connected in this organization. That owner's subscription runs the task. Each member's connection stays on that member's account.

When the owner has no ChatGPT connection, choose another owner or ask that person to [connect their ChatGPT account](#connect-your-chatgpt-account).

## What you pay

The task owner's ChatGPT subscription covers Codex model use, subject to that account's limits. SuperPlane records the automation run and bills hosted machines separately through your organization's credits. See [Costs and budgets](/billing/costs-budgets/).

## Related pages

- [Claude Code subscriptions](/billing/claude-code/) (experimental, self-hosted only)
- [Model sources](/billing/model-sources/)
