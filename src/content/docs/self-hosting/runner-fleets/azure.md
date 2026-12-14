---
title: Run an Azure VM fleet
description: Deploy Fleet Manager on a Linux VM in Azure to start Azure VMs for SuperPlane tasks.
---

Deploy Fleet Manager on a Linux VM in Azure to run queued tasks in Azure VMs. The manager stays running and provisions up to three separate runner VMs as tasks arrive.

## Create the fleet

For this setup, you need a Linux manager VM with systemd, a runner resource group and network, and the Azure CLI. [Authenticate the SuperPlane CLI](/cli/) as an administrator of your organization. Create a [personal API token](/organization/api-keys/#personal-api-tokens) for Fleet Manager. On SuperPlane Cloud, self-hosted runners require the [Team or Enterprise plan](/billing/overview/#compare-plan-features).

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

Give the manager credentials to provision virtual machines in your resource group. Supply the resource IDs for your ARM64 gallery image, subnet, network security group, and user-assigned managed identity. Choose an ARM64 VM size available in your region. Set `zones` to one or more availability zones that offer the VM size in your subscription.

In the subscription where the manager will provision runners, list the published ARM64 gallery image versions and the zones for your chosen size. Set `imageId` to the image version's full `uniqueId` and `zones` to zones available in your subscription.

```bash
az account show --query id -o tsv
az sig image-version list-community --location eastus \
  --public-gallery-name Superplane-ba852f02-dd01-43eb-b8c4-67a57fdd8af8 \
  --gallery-image-definition superplane-runner-arm64 \
  --query '[].{Version:name,ImageId:uniqueId}' -o table
az vm list-skus --location eastus --size Standard_D2ps_v5 \
  --query '[].{Size:name,Zones:locationInfo[0].zones,Restrictions:restrictions}' \
  -o json
```

Look up the subnet, network security group, and managed identity in the resource groups that own them. Copy their IDs into `subnetId`, `networkSecurityGroupId`, and `identityId`, respectively.

```bash
az network vnet subnet list -g your_network_group --vnet-name your_vnet \
  --query '[].[name,id]' -o tsv
az network nsg list -g your_network_group --query '[].[name,id]' -o tsv
az identity list -g your_identity_group --query '[].[name,id]' -o tsv
```

## Give the manager VM an Azure identity

Use an existing Linux VM for the manager. From an authenticated Azure CLI session, enable its system-assigned identity and read its principal ID. The manager uses this identity to call Azure. The user-assigned identity in `azure.identityId` belongs to the runner VMs. [Azure VM identities](https://learn.microsoft.com/en-us/cli/azure/vm/identity)

```bash
manager_principal=$(az vm identity assign -g your_manager_group \
  -n your_manager_vm --query principalId -o tsv)
runner_group=$(az group show -n your_runner_group --query id -o tsv)
runner_identity_id=your_runner_identity_resource_id
```

Grant the manager permission to create VMs and network interfaces in the runner resource group and to attach the runner identity. Run these commands with an account that can assign roles at the indicated scopes.

```bash
grant_manager_role() {
  az role assignment create --assignee-object-id "$manager_principal" \
    --assignee-principal-type ServicePrincipal --role "$1" --scope "$2"
}
grant_manager_role 'Virtual Machine Contributor' "$runner_group"
grant_manager_role 'Network Contributor' "$runner_group"
grant_manager_role 'Managed Identity Operator' "$runner_identity_id"
```

If the subnet or network security group belongs to another resource group, grant access to those resources using their IDs from the previous step.

```bash
grant_manager_role 'Network Contributor' your_subnet_resource_id
grant_manager_role 'Network Contributor' your_network_security_group_id
```

Connect to the manager VM and run the remaining installation commands there.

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
    provider: azure
    warmCapacity: 0
    maxCapacity: 3
    azure:
      subscriptionId: your_subscription_id
      resourceGroup: your_resource_group
      location: eastus
      zones: ["1"]
      imageId: your_arm64_gallery_image_version_id
      vmSize: Standard_D2ps_v5
      architecture: arm64
      subnetId: your_subnet_resource_id
      networkSecurityGroupId: your_network_security_group_id
      identityId: your_managed_identity_resource_id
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
