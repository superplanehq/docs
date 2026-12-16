---
title: Self-hosted runners
description: Create a fleet and a runner with the SuperPlane CLI, then start the runner from its Docker image.
---

Self-hosted runners execute [automations](/concepts/automations/) on machines you supply. Use them when a task needs access to a service on your private network, a particular CPU architecture, or a machine image with your build tools installed. SuperPlane Cloud schedules the work and your runner executes it. Self-hosted runners are available on the [Team and Enterprise plans](/billing/overview/#compare-plan-features).

## Start a single runner

Use the CLI to create a fleet and register one runner, then start it with Docker. A fleet is the named group of runners your automation targets.

### Before you start

- Use Docker on an AMD64 or ARM64 host that can run Linux containers.
- [Authenticate the SuperPlane CLI](/cli/) as an administrator of your organization.
- Make sure your runners can reach the runner API URL for your installation.

### Create a fleet with the CLI

Save the fleet definition as `my-fleet.yaml`. Set `spec.architecture` to match your Docker host: `amd64` for x86-64 or `arm64` for ARM64.

```yaml
fleetId: my-fleet
runnerVersion: v0.2.1
enabled: true
spec:
  operatingSystem: linux
  architecture: amd64
  cpuMillicores: 2000
  memoryMb: 2048
  diskGb: 30
```

Create the fleet from that file.

```bash
superplane fleets create -f my-fleet.yaml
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
  ghcr.io/superplanehq/runner:v0.2.1
```

## Start runners on demand

To provision runners as tasks arrive, [install Fleet Manager](/self-hosting/fleet-manager/installation/) on a Linux host or Kubernetes cluster.
