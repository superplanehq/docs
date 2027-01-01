---
title: Connect your repositories
description: Connect GitHub, GitHub Enterprise Cloud, or Bitbucket Cloud so agents can work in your repositories and open pull requests.
---

A workspace's code lives on one Git host. Agents work on its repositories in each automation run and open pull requests there. You connect the host when you set up a workspace. The [Quickstart](/get-started/quickstart/) walks through it for GitHub. Which repositories agents can read and change is an [agent setting](/concepts/agents/).

SuperPlane supports GitHub, GitHub Enterprise Cloud, and Bitbucket Cloud. GitLab isn't supported yet.

## GitHub

Connect GitHub during workspace setup to list your repositories and open pull requests. The same connection powers the [GitHub issues and Dependabot intakes](/guides/intake-sources/).

## GitHub Enterprise Cloud

SuperPlane connects to GitHub Enterprise Cloud organizations on a `ghe.com` subdomain, such as `acme.ghe.com`. GitHub Enterprise Server isn't supported yet.

GitHub Enterprise Cloud needs a SuperPlane Enterprise license. Without one, the option is marked **Enterprise** and can't be selected. See [Compare plan features](/billing/overview/#compare-plan-features).

To connect it during workspace setup:

1. Choose **GitHub Enterprise Cloud** as the Git host.
2. Enter your GitHub hostname, such as `acme.ghe.com`. SuperPlane checks that it can reach the host.
3. Enter the GitHub organization that will own the GitHub App, such as `acme`.
4. Create and install the GitHub App in that organization. SuperPlane creates a private app for your host, so you don't register one by hand.
5. Choose the repository. SuperPlane opens pull requests there.

### IP allow list

If your GitHub organization uses an IP allow list, add SuperPlane's egress addresses to it. Otherwise GitHub refuses SuperPlane's requests and setup reports "GitHub refused the request. Check the IP allow list."

- **SuperPlane Cloud:** [contact SuperPlane support](mailto:support@superplane.com) for the egress addresses.
- **Self-hosted:** add the egress addresses of your own cluster.

### Self-hosted installations

On a self-hosted installation, an installation admin also turns on GitHub Enterprise for each organization under **Installation Admin > Organizations > [organization] > Enterprise features**. Your license must include GitHub Enterprise. Turning it on for one organization doesn't turn it on for others.

To limit which hosts organizations can connect, set `SUPERPLANE_GITHUB_ENTERPRISE_ALLOWED_HOSTS` to a comma-separated list of hostnames or wildcards such as `*.example.ghe.com`. With Helm, use `githubEnterprise.allowedHosts`. An empty list allows any GitHub Enterprise Cloud host, and `github.com` is always allowed.

## Bitbucket

SuperPlane connects to Bitbucket Cloud (`bitbucket.org`). Bitbucket Data Center and Bitbucket Server aren't supported. Bitbucket doesn't need a SuperPlane Enterprise license.

### Connect on SuperPlane Cloud

On SuperPlane Cloud, you connect Bitbucket by installing the SuperPlane app in your Bitbucket workspace:

1. Choose **Bitbucket** as the Git host during workspace setup.
2. Connect your Bitbucket account. Bitbucket can open with a different Atlassian account than the one you expect, so check which account is signed in before you install.
3. Install the SuperPlane app on the Bitbucket workspace that owns your repository. SuperPlane detects the installation and lists the workspaces where it's installed.
4. Choose the workspace and the repository. SuperPlane opens pull requests there. You need write access to at least one repository in the workspace.

The app gets read and write access to repositories and pull requests, and read access to the workspace. It sends SuperPlane pull request, pull request comment, and build status events, so you don't set up webhooks yourself.

### Connect with an access token

If your installation doesn't offer the SuperPlane app, for example on a self-hosted installation, connect Bitbucket with a token. Create one of these:

| Token | Where to create it | Scopes |
| --- | --- | --- |
| **API token** | Atlassian account settings, under **Security**. Choose the **Bitbucket** app. | Repository read and write, pull request read and write, and workspace read |
| **Workspace access token** | Bitbucket workspace settings, under **Security > Access tokens** | Repository read and write, pull request read and write, and webhook read and write |
| **Repository access token** | Repository settings, under **Security > Access tokens** | Repository read and write, pull request read and write, and webhook read and write |

Then enter the token and your workspace slug, such as `my-workspace`. An API token also needs your Atlassian account email. A repository access token works for one repository only and can't list the workspace, so also enter the repository as `workspace/repository`. With a token, SuperPlane creates webhooks on your repositories to receive pull request events.

### Pull request comment trigger

The trigger requires the comment author to have repository write or admin access. It also accepts workspace owners and admins. The Bitbucket connection must be able to read repository permissions and, when needed, workspace roles.

- **API token:** Use an account with admin access to the repository. Include repository read and workspace read scopes.
- **Workspace access token:** The scopes above do not grant repository admin access or Account Read. The trigger cannot verify access with those scopes alone.
- **Repository access token:** This token cannot read workspace roles. Use an API token for this trigger.
- **Forge app:** Confirm that Bitbucket allows the app to read repository permissions and workspace roles in your workspace.

If the connection cannot verify access, SuperPlane reports a delivery error and does not start a run. Configured allowed bots keep their existing behavior.

### What works with Bitbucket

- **Pull requests:** agents open and update pull requests in Bitbucket and comment on them.
- **Pull request updates:** automations that start when a pull request is updated work the same way as with GitHub.
- **Builds:** SuperPlane reads the build statuses on a pull request.
- **Repositories:** agents can work in several repositories from the same Bitbucket workspace.

Bitbucket issues can't be used as an intake, and the GitHub issues and Dependabot intakes need GitHub. To bring in work for a Bitbucket workspace, use a [Jira, Linear, or Sentry intake](/guides/intake-sources/) or build your own.

If your Bitbucket workspace restricts access by IP address, add SuperPlane's egress addresses to its allow list. On SuperPlane Cloud, [contact SuperPlane support](mailto:support@superplane.com) for the addresses. Self-hosted installations use the egress addresses of their own cluster.

## Access guidance

Use a dedicated connection with the smallest repository scope that works. Confirm it can read the repositories, create branches and pull requests, and receive the pull request events your automations start on.
