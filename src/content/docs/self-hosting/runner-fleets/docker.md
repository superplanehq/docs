---
title: Run a Docker fleet
description: Deploy Fleet Manager on Linux with systemd to start Docker containers for SuperPlane tasks.
---

Deploy Fleet Manager on Linux with systemd to run queued tasks in Docker containers. This guide starts runners on demand and limits the fleet to three at a time.

## Create the fleet

For this setup, you need a Linux ARM64 host with Docker Engine, systemd, and access to the runner API. [Authenticate the SuperPlane CLI](/cli/) as an administrator of your organization. Create a [personal API token](/organization/api-keys/#personal-api-tokens) for Fleet Manager. On SuperPlane Cloud, self-hosted runners require the [Team or Enterprise plan](/billing/overview/#compare-plan-features).

Create the Linux ARM64 fleet once. If you already created `my-fleet` in the [single-runner walkthrough](/agent-environment/self-hosted-runners/), reuse it.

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


## Prepare the runner infrastructure

Run Fleet Manager on a host with access to the Docker daemon and support for Linux ARM64 containers. Match the runner image tag to the version you set when you created the fleet.

On the manager host, pull the image and check that a container can execute an ARM64 binary. The second command should print `aarch64`. Use the same image reference in `docker.image`.

```bash
image=ghcr.io/superplanehq/runner:v0.2.1
docker pull --platform linux/arm64 "$image"
docker run --rm --platform linux/arm64 --entrypoint uname "$image" -m
```

## Install Fleet Manager on the host

Download the ARM64 manager binary from the official release and install it on your runner host.

```bash
version=@@FLEET_MANAGER_VERSION@@
release="https://github.com/superplanehq/superplane/releases/download"
archive=fleet-manager-linux-arm64.tar.gz
curl -fLO "$release/fleet-manager%2F$version/$archive"
tar -xzf "$archive" fleet-manager
sudo install -m 0755 fleet-manager /usr/local/bin/fleet-manager
sudo install -d -m 0755 /etc/superplane
```

Save the following as `/etc/superplane/fleet-manager.yaml`. Replace `acme` with your organization slug and set your installation URL.

```yaml
id: runner-manager
superplaneUrl: https://app.superplane.com
organization: acme
fleets:
  - id: my-fleet
    runnerVersion: v0.2.1
    spec:
      operatingSystem: linux
      architecture: arm64
      cpuMillicores: 2000
      memoryMb: 2048
      diskGb: 30
      capabilities: []
    provider: docker
    warmCapacity: 0
    maxCapacity: 3
    docker:
      image: ghcr.io/superplanehq/runner:v0.2.1
      architecture: arm64
      init: true
```

## Start the systemd service

Create a root-readable environment file. Add a line containing `FLEET_MANAGER_API_TOKEN=your_admin_personal_api_token` and replace the placeholder with your SuperPlane token.

```bash
sudo install -m 0600 /dev/null /etc/superplane/fleet-manager.env
sudoedit /etc/superplane/fleet-manager.env
```

Create `/etc/systemd/system/fleet-manager.service` with this unit to start the manager on boot and restart it after a failure.

```ini
[Unit]
Description=SuperPlane Fleet Manager
After=docker.service network-online.target
Requires=docker.service

[Service]
ExecStart=/usr/local/bin/fleet-manager
EnvironmentFile=/etc/superplane/fleet-manager.env
Environment=FLEET_MANAGER_CONFIG_FILE=/etc/superplane/fleet-manager.yaml
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Enable the service and start it on the host.

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now fleet-manager
```


## Verify a run

Set `fleet: my-fleet` in your [automation settings](/automations/steps/#automation-settings) and start a run. While it runs, list the runners in your fleet. Open the automation run to see the task output.

```bash
superplane runners list --fleet my-fleet
```
