---
title: Run a Daytona fleet
description: Deploy Fleet Manager on an existing Docker host to start Daytona sandboxes for SuperPlane tasks.
---

Deploy Fleet Manager on an existing Docker host to run queued tasks in Daytona sandboxes. The manager calls the Daytona API to start up to three sandboxes as tasks arrive. The host runs only the manager.

## Create the fleet

For this setup, you need a host running Docker Engine, the Daytona CLI, and a Daytona project with ARM64 capacity. [Authenticate the SuperPlane CLI](/cli/) as an administrator of your organization. Create a [personal API token](/organization/api-keys/#personal-api-tokens) for Fleet Manager. On SuperPlane Cloud, self-hosted runners require the [Team or Enterprise plan](/billing/overview/#compare-plan-features).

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

## Import the runner image

Sign in, select the project that will own the runners, and list its regions. Replace `your_project_id` with an ID from the project list.

```bash
daytona login
daytona project list
project_id=your_project_id
daytona project use "$project_id"
daytona region list
```

Choose a specific region ID from that list. Check that the region offers ARM64 before importing the image. Use the same region for `daytona.region` in the fleet configuration.

```bash
region=your_daytona_region_id
daytona cpu-type list --region "$region"
```

Import the runner image from GitHub Container Registry into that region. The command selects the ARM64 image, names it in your project, and waits for the import to finish. Inspect the result and copy the `img_` ID into `daytona.imageId`. [Daytona image commands](https://www.daytona.com/docs/cli/sandboxes-and-resources#daytona-image-create)

```bash
image_name=superplane-runner-v0.2.1-arm64
daytona image create "$image_name" --region "$region" \
  --ref ghcr.io/superplanehq/runner:v0.2.1 --file - <<'JSON'
{"cpu_arch":"arm64"}
JSON
daytona image get "$image_name" -o json
```

## Give Fleet Manager access to the project

Use your signed-in session to create a project key for the manager. Store the returned key as `DAYTONA_API_KEY` in the manager's deployment. [Daytona API keys](https://www.daytona.com/docs/api-keys)

```bash
daytona key mint --project "$project_id" --name superplane-fleet-manager \
  --permission read:sandboxes,write:sandboxes,delete:sandboxes
```

## Configure Fleet Manager

Save the following as `fleet-manager.yaml` on the Docker host. Replace `acme` with your organization slug, set your installation URL, and fill in the runner resources from the previous steps. Set `daytona.imageId` to the returned `img_` ID and `daytona.region` to its region. Daytona deletes the sandbox after `lifetimeSeconds`, including startup time.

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
    provider: daytona
    warmCapacity: 0
    maxCapacity: 3
    daytona:
      imageId: img_your_runner_image_id
      architecture: arm64
      region: your_daytona_region_id
      lifetimeSeconds: 7200
```

## Start Fleet Manager on your Docker host

Use Fleet Manager `v0.3.0` for Daytona. From the directory containing `fleet-manager.yaml`, read the two credentials into your Bash session. Docker passes them to the manager, which uses the SuperPlane token to register runners and the Daytona key to create sandboxes.

```bash
read -rsp 'SuperPlane administrator token: ' FLEET_MANAGER_API_TOKEN
printf '\n'
read -rsp 'Daytona project key: ' DAYTONA_API_KEY
printf '\n'
export FLEET_MANAGER_API_TOKEN DAYTONA_API_KEY

docker run -d --name superplane-fleet-manager --restart unless-stopped \
  --env FLEET_MANAGER_API_TOKEN --env DAYTONA_API_KEY \
  --env FLEET_MANAGER_CONFIG_FILE=/etc/superplane/fleet-manager.yaml \
  --mount "type=bind,src=$PWD/fleet-manager.yaml,dst=/etc/superplane/fleet-manager.yaml,readonly" \
  ghcr.io/superplanehq/fleet-manager:v0.3.0
unset FLEET_MANAGER_API_TOKEN DAYTONA_API_KEY
docker logs --tail 30 superplane-fleet-manager
```

## Verify a run

Set `fleet: my-fleet` in your [automation settings](/automations/steps/#automation-settings) and start a run. While it runs, list the runners in your fleet. Open the automation run to see the task output.

```bash
superplane runners list --fleet my-fleet
```
