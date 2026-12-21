---
title: Models
description: Choose which models agents in a workspace can use, and set the model and thinking level for each automation.
---

Choose which models agents can use from the workspace's [model source](/billing/model-sources/). Each automation uses one of those models. If you [bring your own subscription](/billing/bring-your-own-subscription/), the task owner also needs access to that model through their account.

## Choose the workspace's models

Open **Settings → Models** in your workspace. Keep **Use all available models** selected, or clear it and select the models agents can use. Click **Save models**.

You can view the list when you can read the workspace. You can change it when you can update the workspace.

## Set the model for an automation

Each automation sets its model and thinking level in its `agent` settings:

```yaml
agent:
  model: <model-id>
  thinking_level: high
```

Use a model from the workspace's list. Export the workspace to see the model IDs your automations use today. See [Workspace as code](/workspaces/workspace-as-code/).

Match the model to the job. A stronger model with more thinking suits implementation. A lighter model with less thinking suits routine checks and costs less per automation run.

## See what models cost

Each automation run records its model tokens and estimated cost. See [Costs and budgets](/billing/costs-budgets/) for limits, and [Velocity](/insights/velocity/) for cost across tasks and automations.
