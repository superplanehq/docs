---
title: Model sources
description: Compare model sources and plan availability, then choose how your workspace runs agents.
---

Choose one model source for the workspace's agents. You can use SuperPlane models, a provider API key or members' own subscriptions. Open **Settings → Models** and click **Change model source** to view the sources your organization can use.

## Compare the sources

<div class="billing-comparison billing-details-table billing-sources" role="region" aria-label="Compare model sources and available plans" tabindex="0">

| Source | Available plans | How model use is paid for |
| --- | --- | --- |
| Managed models | All plans. | SuperPlane credits at provider API rates plus 10% on Pay-as-you-go and Team; custom rates on Enterprise. |
| Your API key | Team and Enterprise. | Your Anthropic, OpenAI or OpenRouter account pays for tokens. SuperPlane adds no charge. |
| Amazon Bedrock | Enterprise with Bedrock access, or self-hosted with administrator enablement. | AWS bills your organization for inference. |
| Your subscription | All plans. | Each task uses its owner's subscription. SuperPlane adds no charge for model use. |

</div>

Hosted machines are billed at SuperPlane machine rates from your credits with every source, unless you run on your own machines on Team or Enterprise. A connected provider key or subscription does not cover hosted machine charges. Read [Costs and budgets](/billing/costs-budgets/) to plan usage and [SuperPlane pricing](https://superplane.com/pricing/) for current plan terms.

## Set up a source

To [bring your own subscription](/billing/bring-your-own-subscription/), follow the setup guide for [ChatGPT](/billing/bring-your-own-subscription/chatgpt/) or [Claude](/billing/bring-your-own-subscription/claude/).

After the source is active, choose models on the same page. Keep **Use all available models** selected, or clear it and select the models agents can use. Click **Save models**.

You can view **Models** when you can read the workspace. You can change the source and the model list when you can update the workspace.

## Connect Amazon Bedrock

On SuperPlane Cloud, your Enterprise organization needs the Amazon Bedrock entitlement. If your organization doesn't have it, [contact the SuperPlane team](https://superplane.com/demo/) to request access.

For a self-hosted installation, an installation admin must enable **Amazon Bedrock** for your organization. Self-hosted access does not require a Cloud billing connection.

1. In your organization's AWS account, create an [Amazon Bedrock API key](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html). AWS recommends short-term keys for production. Give the key permission to use `bedrock:InvokeModel` and `bedrock:InvokeModelWithResponseStream` for the targets it needs. For cross-Region inference, check access to the profile and its destination Regions.
2. Choose the AWS Region where you send Bedrock Runtime requests. Use the Region where AWS offers your model or where the inference profile accepts requests. This can differ from the Region where SuperPlane or your runners are installed.
3. If your Claude model requires Anthropic's first-time use form, as Claude Sonnet 4.6 does, follow the [AWS model access instructions](https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html#model-access-console) to submit your use case details in Amazon Bedrock. Skip the form if your AWS account or its AWS Organizations management account already submitted it. Before connecting SuperPlane, confirm that your API key can invoke your chosen target in the selected Region.
4. In workspace setup, select **Amazon Bedrock**. For an existing workspace, open **Settings → Models → Change model source → Your API key** and select **Amazon Bedrock**.
5. Enter the AWS Region, the API key, and one target ID per line. Use a supported Claude or Nova inference profile ID, such as `us.anthropic.claude-sonnet-4-6`, or a foundation-model ARN for the selected Region. Check the [AWS model and Region list](https://docs.aws.amazon.com/bedrock/latest/userguide/models-supported.html) before you copy an ID. Put a target that the key can invoke first. SuperPlane sends one small billable inference request to that target when you save the connection.
6. Select the allowed models for your workspace. The optional reviewer is unavailable with Amazon Bedrock.

For self-hosting, allow outbound HTTPS from the SuperPlane API and runners to `bedrock-runtime.<region>.amazonaws.com` in the selected Region. The API verifies the connection, and the runners use it for inference. You do not need to set an AWS key or Region on the installation.

### Replace an expiring key

Short-term keys expire. SuperPlane cannot refresh them. Before the key expires, open **Settings → Models → Replace key** and enter a new key. SuperPlane keeps the previous connection if it cannot verify the replacement.

AWS bills your organization directly for validation and inference. SuperPlane tracks measured token usage without charging hosted model credit. SuperPlane-hosted machines still use your credits at the usual machine rates.

## Related pages

- [Billing overview](/billing/overview/)
- [Costs and budgets](/billing/costs-budgets/)
