---
title: Model sources
description: Compare model sources and plan availability, then choose how your workspace runs agents.
---

Choose one model source for each workspace. Agents can use SuperPlane models, a provider API key or a task owner's subscription. In **Settings → Models**, click **Change** next to **Model source** to see the available options.

## Compare the sources

<div class="billing-comparison billing-details-table billing-sources" role="region" aria-label="Compare model sources and available plans" tabindex="0">

| Source | Availability | How model use is paid for |
| --- | --- | --- |
| Managed models | All plans. | SuperPlane credits at provider API rates plus 10% on Pay-as-you-go and Team; custom rates on Enterprise. |
| Your API key | Team and Enterprise. | Your Anthropic, OpenAI or OpenRouter account pays for tokens. SuperPlane adds no charge. |
| [Codex with ChatGPT](/billing/bring-your-own-subscription/) | All plans. | The task owner's ChatGPT subscription covers model use. |
| [Claude Code subscriptions](/billing/claude-code/) | Experimental. Self-hosted SuperPlane only. | The task owner's Claude subscription covers model use. |
| [Grok Build](/billing/grok-build/) | Experimental. Requires a compatible runner fleet. | The task owner's Grok Build subscription covers model use. |

</div>

On SuperPlane Cloud, hosted machines use your credits unless you run on your own machines on Team or Enterprise. A connected provider key or subscription does not cover hosted machine charges. Read [Costs and budgets](/billing/costs-budgets/) to plan usage and [SuperPlane pricing](https://superplane.com/pricing/) for current plan terms.

Enterprise can also connect your organization's inference infrastructure, such as AWS Bedrock. [Contact the SuperPlane team](https://superplane.com/demo/) to discuss that setup.

## Set up a source

To use a subscription, each task owner connects their account. SuperPlane `1.1.1` supports Codex with ChatGPT. Experimental Claude Code subscriptions require self-hosted SuperPlane `1.2.0` or later.

After the source is active, choose models on the same page. Keep **Use all available models** selected, or clear it and select the models agents can use. Click **Save models**.

You can view **Models** when you can read the workspace. You can change the source and the model list when you can update the workspace.

## Grok Build preview

On SuperPlane `1.2.0` or later, you can [connect a Grok Build subscription](/billing/grok-build/) if the preview is enabled. Each task uses its owner's account. Check that your installation has a compatible runner fleet before switching.

## Related pages

- [Billing overview](/billing/overview/)
- [Costs and budgets](/billing/costs-budgets/)
