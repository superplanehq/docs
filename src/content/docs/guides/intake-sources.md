---
title: Connect intake sources
description: Set up intakes that create tasks from GitHub issues, Dependabot alerts, Jira, Linear, and Sentry.
---

An [intake](/concepts/automations/#intakes) is an automation that creates tasks. SuperPlane can set up intakes for the sources on this page. Each one listens for new items, creates a task in **Backlog** for each match, and links the task back to the item it came from.

To bring in work from another tool, build your own intake that starts on a workspace webhook or on a schedule. See [Intakes](/concepts/automations/#intakes).

When you add an intake for GitHub issues, Jira, Linear, or Sentry, SuperPlane can also import up to 3 of the newest open items that match. You can skip this initial import.

## GitHub issues

The GitHub issues intake uses your workspace's GitHub connection. See [Connect your repositories](/integrations/source-control/).

Choose the repository. SuperPlane creates a task for each new issue in it.

## Dependabot alerts

The Dependabot intake also uses your workspace's GitHub connection, and works on the repository your workspace takes work from.

1. Turn on Dependabot alerts in the repository's security settings on GitHub.
2. Add the intake and choose which open alerts to import.

SuperPlane creates one task per package. A new alert for a package joins that package's open task instead of creating another one.

## Jira

1. Connect your Jira site.
2. Choose the Jira project that should create tasks.

Connecting opens Atlassian so you can authorize SuperPlane. If your installation doesn't provide SuperPlane's Atlassian app, for example on a self-hosted installation, create your own Atlassian OAuth app first. See the [Jira setup steps](/components/jira/#instructions).

## Linear

1. Connect your Linear workspace. A Linear workspace admin must authorize the connection.
2. Choose one team. SuperPlane creates a task when an issue is created in that team.
3. Optionally, narrow it to projects and labels. Leave them empty to include every issue in the team.

If your installation doesn't provide SuperPlane's Linear app, for example on a self-hosted installation, create your own Linear OAuth application first. See the [Linear setup steps](/components/linear/#instructions).

## Sentry

1. Connect your Sentry organization.
2. Choose one or more Sentry projects. SuperPlane creates a task for each new issue in them.

On SuperPlane Cloud, connecting installs the SuperPlane Sentry app. On other installations, you connect with a Sentry token and an internal integration. See the [Sentry setup steps](/components/sentry/#instructions).
