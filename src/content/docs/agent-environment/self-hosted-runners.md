---
title: Self-hosted runners
description: Create a fleet and a runner with the SuperPlane CLI, then start the runner from its Docker image and run a task.
---

Self-hosted runners execute [automations](/concepts/automations/) on machines you supply. Use them when a task needs access to a service on your private network, a particular CPU architecture, or a machine image with your build tools installed. SuperPlane Cloud schedules the work and your runner executes it. Self-hosted runners are available on the [Team and Enterprise plans](/billing/overview/#compare-plan-features).

## Run your first task

Use the CLI to create a fleet and register one runner, then start it with Docker. A fleet is the named group of runners your automation targets.

### Before you start

- Use a Docker host that can run Linux ARM64 containers.
- [Authenticate the SuperPlane CLI](/cli/) as an administrator of your organization.
- Make sure your runners can reach the runner API URL for your installation.

### Create a fleet with the CLI

Create the fleet once before you register a runner or start Fleet Manager. This example creates a Linux ARM64 fleet named `my-fleet`. If you already have a fleet, use its ID and runner version in the following steps.

```bash
superplane fleets create -f - <<'YAML'
fleetId: my-fleet
runnerVersion: v0.2.1
enabled: true
spec:
  operatingSystem: linux
  architecture: arm64
  cpuMillicores: 2000
  memoryMb: 2048
  diskGb: 30
YAML
```

### Register a single runner

To start one runner on a Docker host, create a runner in the fleet. Copy the runner API URL and registration token from the output, and start the container before the printed expiration time.

```bash
superplane runners create --fleet my-fleet
```

On the Docker host, substitute the two values and start the runner in the foreground. By default, the runner exits after one task and Docker removes the container.

```bash
export RUNNER_API_URL='your_runner_api_url'
export RUNNER_REGISTRATION_TOKEN='your_registration_token'

docker run --rm \
  -e RUNNER_API_URL \
  -e RUNNER_REGISTRATION_TOKEN \
  --platform linux/arm64 \
  ghcr.io/superplanehq/runner:v0.2.1
```

In another terminal, check that the runner ID from the create command appears in the fleet and inspect its state.

```bash
superplane runners list --fleet my-fleet
```

### Run an automation on the fleet

Set the top-level `fleet` field in your [automation settings](/automations/steps/#automation-settings) to `my-fleet` and start a run. Check the automation run for the task output. The runner exits when the task finishes.

## Start runners on demand

Choose the guide for the infrastructure that will execute your tasks. Each guide shows how to deploy the manager, connect it to the provider, and verify a run.

| Runner provider | Where this guide runs Fleet Manager |
| --- | --- |
| [Docker](/self-hosting/runner-fleets/docker/) | Linux with systemd |
| [AWS EC2](/self-hosting/runner-fleets/aws/) | Amazon ECS on Fargate |
| [Google Compute Engine](/self-hosting/runner-fleets/gcp/) | Compute Engine VM with a service account |
| [Azure virtual machines](/self-hosting/runner-fleets/azure/) | Azure VM with a managed identity |
| [Daytona](/self-hosting/runner-fleets/daytona/) | Docker container on an existing host |

If you already operate Kubernetes, you can also deploy the manager with the [standalone Fleet Manager Helm chart](https://github.com/superplanehq/superplane/pkgs/container/fleet-manager-chart).
