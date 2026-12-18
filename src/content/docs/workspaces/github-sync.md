---
title: Sync a workspace from GitHub
description: Apply workspace YAML when a GitHub branch changes, verify the commit in SuperPlane, and recover from sync errors.
---

Use GitHub sync to review [workspace changes](/workspaces/workspace-as-code/) in pull requests. When a push updates the selected branch, SuperPlane applies the workspace name, stages, and automations from the latest commit.

GitHub sync is available in SuperPlane `1.1.0` and later. The [CLI version for workspace YAML](/workspaces/workspace-as-code/#choose-a-cli-version) depends on your server version.

## Before you start

- Choose an existing workspace you can edit. If you used the [workspace wizard](/workspaces/create-with-cli/), apply the template before you enable sync.
- Choose a GitHub repository where you have write access. Grant the [SuperPlane GitHub App](/integrations/source-control/#github) access to it. For self-hosted installations, see [Create the installation GitHub App](/self-hosting/github-app/). On `1.1.0`, also link your GitHub account, even on self-hosted installations.
- Protect the branch you plan to watch. Anyone who can push to it can change what your automations run.

You can store the YAML in a separate repository. Selecting it for sync does not add it to the [repositories agents clone](/agent-environment/repositories/).

## Put the current configuration in Git

For SuperPlane `1.2.0`, connect [CLI `1.2.0`](/cli/) to your organization. For SuperPlane `1.1.0` or `1.1.1`, use CLI `1.1.0` for export and plan. Run `superplane workspace list` and replace `WEB` below with the workspace key.

From the repository root, export the workspace. Skip the export if you already have the YAML for this workspace.

```bash
superplane workspace export --workspace WEB
```

Check that the files match the live workspace before the first sync.

```bash
superplane workspace plan --workspace WEB
```

Expect `No changes.` If the plan lists changes, resolve the differences before you enable sync. Omitting a stage or automation can remove it from the workspace.

Commit `.superplane/main.yml` and all the automation files it references together. Merge them into the branch you want to watch, such as `main`.

## Enable sync

1. Open the workspace and select **Agent** in the sidebar.
2. Select **Configure sync** under **Repository sync**. In `1.1.0` and `1.1.1`, look under **GitHub sync**.
3. In `1.2.0` or later, set **Provider** to **GitHub**. Choose the repository that contains the YAML.
4. Set **Branch** to the branch that contains the merged files.
5. Set **Factory YAML path** to the manifest path from the repository root, such as `.superplane/main.yml`.
6. Select **Enable sync**. SuperPlane queues the first sync and sets up a GitHub webhook for pushes.

Open **Sync status**. Confirm that **Automatic sync** shows **Ready**. Check that **Last successful check** links to the expected commit on the selected branch.

## Review and verify the next change

Edit the YAML on a new branch. Run `superplane workspace plan --workspace WEB` again. For a different manifest, add `-f .superplane/web.yml` with the path from **Factory YAML path**.

Review the plan and merge the pull request into the watched branch. Let sync apply the change. Confirm that **Last successful check** links to a commit on the watched branch that includes your change.

## Check sync from a script or agent

Before you open a pull request, run the plan with `--output json`. Stop if the command fails. Review the `changes` array for unexpected removals.

After the merge, inspect `configurationSource` in the workspace details. Check that `enabled` is true. Confirm that `source.repository`, `source.branch`, and `source.manifestPath` match your settings. Then read `status`.

```bash
superplane workspace describe WEB --output json
```

- For `pending` or `syncing`, check again after the sync finishes.
- For `successful`, compare `successfulCommit` with the expected commit on the watched branch. An earlier commit can still appear before GitHub delivers the push.
- For `failed`, check `attemptedCommit` and read `diagnostics`. The previous successful commit can remain visible after a failure.

Check `webhookStatus` separately. The value `ready` means SuperPlane can receive push events.

## Troubleshoot sync

If a sync fails, SuperPlane keeps the current workspace configuration. Open **Sync status** and check **Latest attempted commit** and the error details.

| Problem | Action |
| --- | --- |
| The repository is missing from the picker. | Check your linked GitHub account and write access. Grant the GitHub App access to the repository, then select **Refresh repositories** if available. |
| The branch or manifest path is wrong. | Open **Configuration source**, correct the value, and select **Save source**. |
| A file is missing or invalid. | Follow the diagnostic link if available. Fix the files, run the plan, and merge the correction. In `1.2.0` or later, use **Fix now** if available to create a task with the source and errors. |
| Automatic setup failed or a push did not trigger sync. | Check the GitHub App webhook permissions. Select **Sync now** to retry setup and check the latest commit. |

In `1.1.1` and later, settings that YAML controls stay read-only in the app while sync is enabled, even after a failure. In `1.1.0`, a sync can overwrite manual changes. To resume manual edits, select **Disable sync** under **Sync status**.
