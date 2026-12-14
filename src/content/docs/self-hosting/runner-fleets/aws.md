---
title: Run an AWS EC2 fleet
description: Deploy Fleet Manager on Amazon ECS on Fargate to start EC2 instances for SuperPlane tasks.
---

Deploy Fleet Manager on Amazon ECS on Fargate to run queued tasks in EC2 instances. This guide starts runners on demand and limits the fleet to three at a time.

## Create the fleet

For this setup, you need an ECS cluster, a runner VPC in us-east-1, and an AWS CLI session for that account. [Authenticate the SuperPlane CLI](/cli/) as an administrator of your organization. Create a [personal API token](/organization/api-keys/#personal-api-tokens) for Fleet Manager. On SuperPlane Cloud, self-hosted runners require the [Team or Enterprise plan](/billing/overview/#compare-plan-features).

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

Give the manager credentials to provision EC2 instances. Enter the ARM64 runner AMI, subnet, and security group IDs from your AWS region.

In the AWS account that owns your runner network, look up the newest public SuperPlane ARM64 image in `us-east-1`. Copy the returned AMI ID into `aws.ami`.

```bash
aws ec2 describe-images --region us-east-1 --owners 802589444644 \
  --filters 'Name=name,Values=superplane-runner-*' \
    'Name=architecture,Values=arm64' 'Name=is-public,Values=true' \
  --query 'sort_by(Images,&CreationDate)[-1].ImageId' --output text
```

List the subnets and security groups in your runner VPC. Copy your runner subnet IDs into `subnetIds` and the runner security group ID into `securityGroupIds`. Choose subnets with outbound access to SuperPlane and the runner release downloads.

```bash
vpc_id=your_runner_vpc_id
aws ec2 describe-subnets --region us-east-1 \
  --filters "Name=vpc-id,Values=$vpc_id" \
  --query 'Subnets[].[SubnetId,AvailabilityZone,CidrBlock]' --output table
aws ec2 describe-security-groups --region us-east-1 \
  --filters "Name=vpc-id,Values=$vpc_id" \
  --query 'SecurityGroups[].[GroupId,GroupName]' --output table
```

## Configure the ECS task

Save the following as `fleet-manager.yaml`. Set your organization slug and installation URL, then fill in the AMI and network IDs from the previous step.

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
    provider: aws
    warmCapacity: 0
    maxCapacity: 3
    aws:
      region: us-east-1
      ami: your_arm64_runner_ami_id
      instanceType: t4g.small
      architecture: arm64
      subnetIds: [your_subnet_id]
      securityGroupIds: [your_security_group_id]
      volumeSizeGb: 30
```

## Start Fleet Manager on Fargate

1. Store the organization administrator token as a **SecureString** in AWS Systems Manager Parameter Store. Create a CloudWatch Logs log group for the manager.
2. Configure two IAM roles for the ECS task definition. The **task execution role** reads the token parameter and writes container logs. The **task role** grants the manager permission to inspect, launch, tag, and terminate runner instances and to pass the runner instance profile if you configure one.
3. Create a Linux Fargate task definition with 0.5 vCPU, 1 GiB of memory, and the image `ghcr.io/superplanehq/fleet-manager:@@FLEET_MANAGER_VERSION@@`. Pin a version that supports your provider. Set the container's log driver to `awslogs` and select the log group you created.
4. Add a container secret named `FLEET_MANAGER_API_TOKEN` with the parameter ARN as its value source. Set `FLEET_MANAGER_CONFIG` to the full contents of `fleet-manager.yaml`.
5. Create an ECS service using that task definition. Set the desired task count to one. For rolling deployments, set the minimum healthy percent to 0 and the maximum percent to 100 so ECS stops the previous manager before starting its replacement. Choose subnets and a security group with outbound access to the required APIs.

## Verify a run

Set `fleet: my-fleet` in your [automation settings](/automations/steps/#automation-settings) and start a run. While it runs, list the runners in your fleet. Open the automation run to see the task output.

```bash
superplane runners list --fleet my-fleet
```
