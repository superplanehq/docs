---
title: Helm chart
description: Values and defaults for deploying Fleet Manager on Kubernetes.
---

The Fleet Manager Helm chart runs the manager on Kubernetes. The `fleets` value selects where it provisions runners. For the Helm installation command and example values files, see [Installation](/self-hosting/fleet-manager/installation/#install-fleet-manager).

## Manager and fleet values

| Value | Default | Meaning |
| --- | --- | --- |
| `manager.id` | `my-cluster` | Stable identifier for this manager. |
| `superplane.url` | `https://superplane.example.com` | Base URL of your SuperPlane installation. |
| `organization` | Empty | Organization slug. An empty value selects installation fleets. |
| `apiToken` | Empty | SuperPlane API token. The chart requires a token and stores it in a Kubernetes Secret. |
| `runner.releaseBaseUrl` | SuperPlane’s GitHub runner releases | Base download URL containing the literal placeholder `{version}`. |
| `fleets` | One sample AWS fleet | Fleet definitions for AWS, Google Cloud, Azure, or Daytona. Replace the sample with your fleets. See [fleet and provider settings](/self-hosting/fleet-manager/configuration/#fleet-settings). |
| `daytona.apiKeySecretRef.name`, `daytona.apiKeySecretRef.key` | Unset | Name of a Secret in the release namespace and the key containing the Daytona API key. Required for Daytona fleets. |
| `reconciliation.interval` | `5s` | Interval between reconciliation attempts. |
| `reconciliation.errorRetryInterval` | `15s` | Delay before retrying after an error. |
| `http.requestTimeout` | `90s` | Timeout for manager HTTP requests. |

## Kubernetes values

| Value | Default | Meaning |
| --- | --- | --- |
| `image.repository` | `ghcr.io/superplanehq/fleet-manager` | Fleet Manager image repository. |
| `image.tag` | Empty | Overrides the image tag. An empty value uses the chart’s app version. |
| `image.pullPolicy` | `IfNotPresent` | Kubernetes image pull policy. |
| `image.pullSecrets` | `[]` | List of image pull Secret references, each with a `name`. |
| `serviceAccount.create` | `true` | Creates a service account for the manager. Set to `false` to use an existing account. |
| `serviceAccount.name` | `superplane-fleet-manager` | Name of the service account the manager uses. |
| `serviceAccount.annotations` | `{}` | Annotations on the service account the chart creates, including cloud identity bindings. |
| `podLabels`, `podAnnotations` | `{}` | Additional labels and annotations on manager pods. |
| `resources.requests`, `resources.limits` | Each sets CPU to `100m` and memory to `128Mi` | Resource requests and limits for the manager container. |
| `startupJob.activeDeadlineSeconds` | `300` | Startup job deadline in seconds. Accepts values from 30 to 900. |
