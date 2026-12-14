---
title: Run a Google Compute Engine fleet
description: Deploy Fleet Manager on a Compute Engine VM to start Compute Engine VMs for SuperPlane tasks.
---

Deploy Fleet Manager on a Compute Engine VM to run queued tasks in Compute Engine VMs. The manager stays running and provisions up to three separate runner VMs as tasks arrive.

## Create the fleet

For this setup, you need a runner subnetwork with Cloud NAT, SSH access to the manager VM, and gcloud, Packer, and jq. [Authenticate the SuperPlane CLI](/cli/) as an administrator of your organization. Create a [personal API token](/organization/api-keys/#personal-api-tokens) for Fleet Manager. On SuperPlane Cloud, self-hosted runners require the [Team or Enterprise plan](/billing/overview/#compare-plan-features).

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

Configure Application Default Credentials for the manager. Supply a Compute Engine ARM64 runner image and a subnetwork with Cloud NAT. Choose a zone that offers your machine type.

To build the ARM64 runner image, sign in on your build machine and run Packer against the SuperPlane template. Select a zone from the machine-type listing that offers T2A. The template needs a network where Packer can reach the build VM over SSH. For a private build network, follow the [GCE runner image instructions](https://github.com/superplanehq/superplane/blob/main/release/runner/packer/gce/README.md).

```bash
project_id=your_project_id
gcloud auth application-default login
gcloud compute machine-types list --project "$project_id" \
  --filter='name=t2a-standard-2' --format='table(zone.basename(),name)'
zone=your_t2a_zone
git clone https://github.com/superplanehq/superplane.git
template=superplane/release/runner/packer/gce/runner.pkr.hcl
packer init "$template"
packer build -var "project_id=$project_id" -var "zone=$zone" \
  -var architecture=arm64 -var machine_type=t2a-standard-2 "$template"
```

Read the image name from the build manifest and list the subnets in the runner region. Use the image path for `image`, the selected zone for `zones`, and the path of your NAT-enabled subnet for `subnetwork`.

```bash
manifest=superplane/release/runner/packer/gce/manifest.json
image_name=$(jq -r '.builds[-1].artifact_id' "$manifest")
printf 'projects/%s/global/images/%s\n' "$project_id" "$image_name"
gcloud compute networks subnets list --project "$project_id" \
  --regions "${zone%-*}" --format='table(name,selfLink)'
```

## Give the manager VM access to Compute Engine

From your workstation, create a dedicated service account and grant it permission to manage runner instances in the project.

```bash
gcloud iam service-accounts create fleet-manager --project "$project_id"
manager_email="fleet-manager@${project_id}.iam.gserviceaccount.com"
gcloud projects add-iam-policy-binding "$project_id" \
  --member "serviceAccount:$manager_email" --role roles/compute.instanceAdmin.v1
```

Create a Linux VM for the manager in the runner region. Use your NAT-enabled subnet and a zone that offers the manager machine type. Fleet Manager uses the attached service account through Application Default Credentials. [Compute Engine service accounts](https://cloud.google.com/compute/docs/access/service-accounts)

```bash
gcloud compute instances create fleet-manager --project "$project_id" \
  --zone "$zone" --machine-type e2-small --subnet your_runner_subnet \
  --no-address --image-family debian-12 --image-project debian-cloud \
  --service-account "$manager_email" --scopes cloud-platform
```

Connect to the manager VM over your private network or configured SSH tunnel. Run the remaining installation commands on that VM.

## Install Fleet Manager on the VM

Download the Linux binary for the manager VM's CPU. The architecture in the fleet configuration describes the runners and can differ from the manager's architecture.

```bash
case "$(uname -m)" in
  x86_64) arch=amd64 ;;
  aarch64|arm64) arch=arm64 ;;
  *) echo "Unsupported manager architecture" >&2; exit 1 ;;
esac
version=@@FLEET_MANAGER_VERSION@@
release=https://github.com/superplanehq/superplane/releases/download
archive="fleet-manager-linux-$arch.tar.gz"
curl -fLO "$release/fleet-manager%2F$version/$archive"
tar -xzf "$archive" fleet-manager
sudo install -m 0755 fleet-manager /usr/local/bin/fleet-manager
sudo install -d -m 0755 /etc/superplane
```

## Configure Fleet Manager

Save the following as `/etc/superplane/fleet-manager.yaml` on the manager VM with mode `0644`. Replace `acme` with your organization slug, set your installation URL, and fill in the runner resources from the previous steps.

```yaml
id: runner-manager
superplaneUrl: https://app.superplane.com
organization: acme
runnerReleaseBaseUrl: https://github.com/superplanehq/superplane/releases/download/runner%2F{version}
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
    provider: gcp
    warmCapacity: 0
    maxCapacity: 3
    gcp:
      projectId: your_project_id
      zones: [us-central1-a]
      machineType: t2a-standard-2
      architecture: arm64
      image: projects/your_project_id/global/images/your_arm64_runner_image
      subnetwork: projects/your_project_id/regions/us-central1/subnetworks/your_subnet
      diskSizeGb: 30
```

## Start Fleet Manager

Create a root-readable file for your organization's SuperPlane token. Open the file and enter `FLEET_MANAGER_API_TOKEN=your_admin_personal_api_token` with your actual token.

```bash
sudo touch /etc/superplane/fleet-manager.env
sudo chmod 0600 /etc/superplane/fleet-manager.env
sudoedit /etc/superplane/fleet-manager.env
```

Save this unit as `/etc/systemd/system/fleet-manager.service`. The manager starts on boot and restarts after a failure.

```ini
[Unit]
Description=SuperPlane Fleet Manager
Wants=network-online.target
After=network-online.target

[Service]
DynamicUser=yes
EnvironmentFile=/etc/superplane/fleet-manager.env
Environment=FLEET_MANAGER_CONFIG_FILE=/etc/superplane/fleet-manager.yaml
ExecStart=/usr/local/bin/fleet-manager
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Start the service and check its status.

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now fleet-manager
sudo systemctl status fleet-manager --no-pager
```

## Verify a run

Set `fleet: my-fleet` in your [automation settings](/automations/steps/#automation-settings) and start a run. While it runs, list the runners in your fleet. Open the automation run to see the task output.

```bash
superplane runners list --fleet my-fleet
```
