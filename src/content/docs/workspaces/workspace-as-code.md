---
title: Workspace as code
description: Export, preview, and apply workspace YAML with the SuperPlane CLI or sync it from GitHub.
---

Keep your workspace name, stages, and automations in YAML so you can review changes in Git. Export the configuration of an existing workspace, preview your changes with the [SuperPlane CLI](/cli/), then apply them from the CLI or sync them from GitHub.

## Export a workspace

Install and authenticate the [CLI](/cli/#authenticate-with-an-api-token). List your workspaces, then run the export from the root of the repository where you want to keep the YAML. Replace `WEB` with your workspace key or UUID.

```bash
superplane workspace list
superplane workspace export --workspace WEB
```

The export writes `.superplane/main.yml` and the custom automation files it references under `.superplane/automations/`. Built-in automations appear in the manifest as aliases such as `"@superplane/implement"`.

Run `superplane workspace plan --workspace WEB` before editing. Expect `No changes.` when the workspace still matches the export. To export another copy without disturbing your edits, pass `--output-dir` with a separate destination. Use `--overwrite` when you intend to replace the existing exported files.

## The manifest

The [Factory YAML manifest](/reference/workspace-yaml/) lists the workspace's ordered stages and where each automation runs. Keep the IDs and phase runner bindings from the export. The [custom automation YAML reference](/reference/automation-yaml/) covers the files referenced under `uses`.

For a first change, add an empty **Deploy** stage. Insert this entry in the exported `stages` list immediately before **Done**, with the same indentation as the other stages.

```yaml
- id: deploy
  name: Deploy
  auto_advance: false
  automations: []
```

To add an automation later, save its definition in `.superplane/automations/` and add an entry to that stage's `automations` list. Use a path relative to the manifest, as shown in the [Factory YAML example](/reference/workspace-yaml/#example-bundle).

## Plan and apply changes

Preview your edit from the repository root:

```bash
superplane workspace plan --workspace WEB
```

Review the stage addition and any other changes, including removals. Correct any diagnostics and run the plan again. Commit the manifest and its referenced files together.

For a workspace that uses GitHub sync, merge the change into the watched branch and [verify the sync](#merge-and-verify-your-first-change). For manual or CI-driven deployment, run the following from the approved revision. Your token needs permission to update the workspace.

```bash
superplane workspace apply --workspace WEB
```

The CLI generates a fresh plan and prompts for confirmation when it finds changes. Use `--yes` for noninteractive use. After the apply, open the workspace board and verify that **Deploy** appears before **Done**.

## Set up GitHub sync

Use a GitHub repository with write access that the SuperPlane GitHub App can access. If your installation requires a linked GitHub account, connect the account that has access to the repository. For self-hosted installations, see [Configure the GitHub App](/self-hosting/github-app/). You need permission to update the workspace.

Choose the configuration repository separately from the [repositories agents clone](/agent-environment/repositories/). You can use the same repository for both.

1. Export the workspace and check the baseline with `superplane workspace plan --workspace WEB`. Commit and push the manifest and all referenced automation files to the branch you want SuperPlane to watch. If you already edited the files, use the unchanged export for this first commit.
2. Open the workspace's **Agent** settings and find **Repository sync**. In v1.1.0 and v1.1.1, the section is called **GitHub sync**.
3. Select **Configure sync**. If the repository picker shows **Provider**, choose **GitHub**, then choose the repository. If it is missing, check the app installation's repository access and your linked account, then select **Refresh repositories** if available.
4. Choose the **Branch** and enter the **Factory YAML path** relative to the repository root. The default is `.superplane/main.yml`.
5. Select **Enable sync**. This queues an initial sync from the branch. Under **Sync status**, check that **Automatic sync** is **Ready** and **Last successful check** links to the commit SuperPlane processed.

### Merge and verify your first change

Add the [Deploy stage from the example](#the-manifest), run `superplane workspace plan --workspace WEB`, and merge the change into the watched branch. A push to that branch queues a sync, so the merge applies the change through SuperPlane. In **Sync status**, confirm **Last successful check** points to the new commit on that branch. On a busy branch, it may point to a later commit that includes your change. Check that **Deploy** appears on the board.

While sync is enabled, YAML-managed controls in the app stay read-only, including after a failed sync. Make changes through the configured branch. To return to editing those settings in the app, select **Disable sync** in the sync settings.

### Recover from a failed sync

A failed sync leaves the current workspace configuration in place. Open **Sync status** and check **Latest attempted commit** and the diagnostics. The diagnostics link to the file and location when available.

- If a referenced automation file is missing or invalid, fix it and push the correction to the watched branch. Use `workspace plan` to check the correction before pushing.
- If the manifest path is wrong, edit it under **Configuration source** and select **Save source**.
- If **Automatic sync** reports a setup failure or a push hasn't been processed, select **Sync now** to retry setup and check the current branch head.

## Rules

Keep exported stage and automation IDs. The planner treats omitted entries as removal requests. Manage repository connections under [Agent settings](/agent-environment/repositories/). See [Factory YAML](/reference/workspace-yaml/) for stage, automation, and file path rules.

## Share automations between workspaces

Separate manifests can reference the same automation file. To preview a manifest saved as `.superplane/web.yml`, run:

```bash
superplane workspace plan --workspace WEB -f .superplane/web.yml
```

`plan` and `apply` look for `.superplane/main.yml` by default. Pass `-f` for a different manifest. When an automation reference goes outside the manifest's directory, pass `--root .` from the repository root so the CLI can read both files inside that boundary.
