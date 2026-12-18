---
title: Models
description: Choose which models agents in a workspace can use, and set the model and thinking level for each automation.
---

Agents in a workspace use models from the workspace's [model source](/billing/model-sources/): SuperPlane-provided models, your provider API key, or members' ChatGPT subscriptions for Codex. Within that source, you choose which models agents can use, and each automation picks one.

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

## Select a Grok Build variant

In the [Grok Build preview](/billing/grok-build/#check-models-and-variants), some models offer variants. Select a variant for the chosen model. In YAML, use `agent.cursor_variant` with `agent.model` and leave out `agent.thinking_level`.

## See what models cost

Each automation run records its model tokens and estimated cost. See [Costs and budgets](/billing/costs-budgets/) for limits, and [Velocity](/insights/velocity/) for cost across tasks and automations.
