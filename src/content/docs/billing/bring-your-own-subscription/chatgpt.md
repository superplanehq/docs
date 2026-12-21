---
title: Bring your own ChatGPT subscription
description: Connect your ChatGPT account and set up Codex for your workspace.
---

Connect your ChatGPT account once per organization. When a workspace uses ChatGPT subscriptions, Codex runs each [task](/concepts/tasks/) on its owner's account.

<figure class="sp-media-figure sp-media-figure--flush not-content">
  <img
    src="https://docs-assets.superplane.com/videos/superplane_byo_chatgpt_1280.gif"
    alt="Connecting a ChatGPT subscription to SuperPlane"
    loading="lazy"
    decoding="async"
  />
</figure>

## Connect your ChatGPT account

1. Open **Settings → Account → Codex** in SuperPlane.
2. In ChatGPT, allow device sign-in under **Security**. See [device code authentication](https://learn.chatgpt.com/docs/auth#preferred-device-code-authentication-beta).
3. In SuperPlane, click **Connect ChatGPT** and copy the sign-in code.
4. Click **Open ChatGPT** and enter the code in ChatGPT.
5. Return to SuperPlane and check that your account is connected.

The usage card shows the last update from sign-in or a Codex run.

## Select ChatGPT for the workspace

You need the **Maintainer** or **Admin** role to change the [model source](/billing/model-sources/). If the workspace already uses ChatGPT subscriptions, skip to [Assign work](#assign-work).

1. Open **Settings → Models** and click **Change model source**.
2. Click **Select ChatGPT subscriptions**.
3. Choose a **Default task owner** who has connected ChatGPT. If the list is empty, click **Connect Codex** and finish signing in.
4. Click **Switch to Codex**.

:::note
Switching replaces the default task owner on every intake, including scheduled intakes and those that already have an owner.
:::

## Choose models

The workspace lists models from all connected ChatGPT accounts. Each task can use only the models available to its owner that the workspace allows.

1. Under **Settings → Models**, keep **Use all available models** selected or clear it and choose specific models.
2. If you changed the selection, click **Save models**.

If a model appears under **Unavailable from connected members**, ask a member with access to click **Refresh usage and models** or choose another model.

## Assign work

Assign the task to a member who has connected ChatGPT in this organization. If the owner hasn't connected an account, ask them to open **Settings → Account → Codex** or assign the task to another connected member.

To change who owns new intake tasks, open **Settings → Models**. In the member's row menu, click **Set as default task owner**, then **Save default owner**. This changes the default for every intake.

## What you pay

Codex usage counts toward the task owner's ChatGPT limits. SuperPlane charges separately for [hosted machine time](/billing/costs-budgets/).
