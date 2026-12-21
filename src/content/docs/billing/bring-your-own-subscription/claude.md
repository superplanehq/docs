---
title: Bring your own Claude subscription
description: Connect your Claude account and set up Claude Code for your workspace.
---

If your subscription includes [Claude Code](https://code.claude.com/docs/en/authentication), you can use it to run [tasks](/concepts/tasks/) in SuperPlane. Connect your Claude account once per organization. Each run counts toward the task owner's Claude usage limits.

## Connect your Claude account

1. Open **Settings → Account → Claude Code** in SuperPlane.
2. Click **Connect Claude**, then **Start sign-in**. It can take a minute for the runner to start.
3. Click **Open Claude** and sign in with the account you want to use for tasks.
4. Approve access in Claude and copy the code it shows you.
5. Return to SuperPlane, paste the code into **Code from Claude** and click **Submit code**.
6. When you see **Connected**, click **Done**.

If **Claude Code** is missing from **Account**, ask your admin whether your organization has access to Claude subscriptions.

## Select Claude for the workspace

You need the **Maintainer** or **Admin** role to change the [model source](/billing/model-sources/). If the workspace already uses Claude subscriptions, skip to [Run a task](#run-a-task).

1. Open **Settings → Models** and click **Change model source**.
2. Click **Select Claude subscriptions**.
3. Choose a **Default task owner** who has connected Claude. If the list is empty, click **Connect Claude** and finish signing in.
4. Click **Switch to Claude Code**.

:::note
Switching replaces the default task owner on every intake, including scheduled intakes and those that already have an owner.
:::

To limit which models agents can use, clear **Use all available models**, select the models you want and click **Save models**.

## Run a task

Assign a task to a member who has connected Claude. Open the **Start** menu and choose a model. The available effort levels depend on the model you select.

If a model is missing, check the task owner's Claude subscription and the [workspace model settings](/billing/models/). Both must allow the model.

## Check usage or reconnect

Open **Settings → Account → Claude Code** to see your remaining usage. **No usage reported yet** means Claude Code hasn't reported limits during a run. You can still start a task if your account shows **Connected**.

If you see **Reconnect required**, click **Reconnect Claude** and sign in again. To stop using your account across the organization's workspaces, click **Disconnect Claude**.

SuperPlane bills [hosted machine time](/billing/costs-budgets/) separately from your Claude subscription.
