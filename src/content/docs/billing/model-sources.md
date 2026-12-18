---
title: Model sources
description: Compare model sources and plan availability, then choose how your workspace runs agents.
---

Choose one model source for each workspace. Agents can use SuperPlane models, a provider API key or a task owner's subscription. In **Settings → Models**, click **Change** next to **Model source** to see the available options.

## Compare the sources

<div class="billing-comparison billing-details-table billing-sources" role="region" aria-label="Compare model sources and available plans" tabindex="0">

| Source | Available plans | How model use is paid for |
| --- | --- | --- |
| Managed models | All plans. | SuperPlane credits at provider API rates plus 10% on Pay-as-you-go and Team; custom rates on Enterprise. |
| Your API key | Team and Enterprise. | Your Anthropic, OpenAI or OpenRouter account pays for tokens. SuperPlane adds no charge. |
| Your subscription | All plans. | Each task uses its owner's subscription. Available providers depend on your installation. SuperPlane adds no charge. |

</div>

Hosted machines are billed at SuperPlane machine rates from your credits with every source, unless you run on your own machines on Team or Enterprise. A connected provider key or subscription does not cover hosted machine charges. Read [Costs and budgets](/billing/costs-budgets/) to plan usage and [SuperPlane pricing](https://superplane.com/pricing/) for current plan terms.

Enterprise can also connect your organization's inference infrastructure, such as AWS Bedrock. [Contact the SuperPlane team](https://superplane.com/demo/) to discuss that setup.

## Set up a source

For bring your own subscription (BYOS), each task owner connects their account. SuperPlane `1.1.1` supports [Codex with ChatGPT](/billing/bring-your-own-subscription/). In `1.2.0` or later, you can also select [Claude Code with Claude](/billing/claude-code/) if enabled.

After the source is active, choose models on the same page. Keep **Use all available models** selected, or clear it and select the models agents can use. Click **Save models**.

You can view **Models** when you can read the workspace. You can change the source and the model list when you can update the workspace.

## Related pages

- [Billing overview](/billing/overview/)
- [Costs and budgets](/billing/costs-budgets/)
