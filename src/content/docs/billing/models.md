---
title: Models
description: Choose which models agents in a workspace can use, and set the model and thinking level for each automation.
---

Agents in a workspace use models from the workspace's [model source](/billing/model-sources/): SuperPlane-provided models, your provider API key, or members' ChatGPT subscriptions for Codex. Within that source, you choose which models agents can use, and each automation picks one.

## Choose the workspace's models

Open **Settings → Models** in your workspace. Keep **Use all available models** selected, or clear it and select the models agents can use. Click **Save models**.

You can view the list when you can read the workspace. You can change it when you can update the workspace.

## Set the model for an automation

For a custom automation, add this `agent` section to its YAML file. Replace `your_model_id` with a model ID available in the workspace.

```yaml
agent:
  model: your_model_id
  thinking_level: high
```

For a built-in automation that runs an agent, set `with.agent.model` and `with.agent.thinking_level` on its entry in the [workspace manifest](/workspaces/workspace-as-code/). The export includes built-in settings that differ from their defaults.

Match the model to the job. A stronger model with more thinking suits implementation. A lighter model with less thinking suits routine checks and costs less per automation run.

## See what models cost

Each automation run records its model tokens and estimated cost. See [Costs and budgets](/billing/costs-budgets/) for limits, and [Velocity](/insights/velocity/) for cost across tasks and automations.
