---
title: Workspace as code
description: Keep your workspace's stages and automations in Git, and change them with the SuperPlane CLI.
---

Workspace as code keeps your workspace's workflow in files you can review in a pull request. The manifest, `.superplane/main.yml`, defines the workspace name, its stages in order, and which automations run in each stage. Custom automations use files under `.superplane/automations/`. Built-in automations use aliases in the manifest.

## Choose a CLI version

Connect the [SuperPlane CLI](/cli/) to your organization. Run `superplane version` and check the CLI version before you export, plan or apply changes.

| SuperPlane server | CLI version | Top-level `repositories` field |
| --- | --- | --- |
| `1.2.0` | `1.2.0` | Omit this field. SuperPlane rejects it even if it is empty. |
| `1.1.0` or `1.1.1` | `1.1.0` | Keep this field unchanged if it appears in the export. |

CLI `1.1.1` expects a different format from the one SuperPlane `1.1.1` returns. If you see `invalid export response` or `invalid plan response`, check the versions first.

## Export a workspace

Export the workspace from the root of your repository. Replace `WEB` with your workspace key or ID.

```bash
superplane workspace export --workspace WEB
```

The export writes the `.superplane/` folder with the manifest and every automation file it references. Use `--output-dir` to write it somewhere else, and `--overwrite` to replace an earlier export.

After an upgrade to `1.2.0`, export to a separate directory with `--output-dir`. Compare the new files with the files in Git. Remove the old top-level `repositories` field and review the plan before you merge.

## The manifest

```yaml
apiVersion: v2
kind: Factory
name: Checkout
stages:
  # Keep Backlog and the other exported stages here.
  - id: deploy
    name: Deploy
    auto_advance: false
    automations:
      - id: prepare-release
        name: Prepare release
        uses: automations/prepare-release.yml
  # Keep the exported Done stage last.
```

The manifest uses `kind: Factory` for a workspace. Each stage has an `id`, a `name`, an optional `auto_advance` setting, and its `automations`. For a custom automation, `uses` points to a file relative to the manifest. For a built-in automation, `uses` specifies an alias. See [Stages](/workspaces/stages/) and [Steps](/automations/steps/) for what goes in each.

When you edit an export, keep the IDs of existing stages and automations. Preserve fields you do not change, such as `run`. Manage repository connections in [Agent settings](/agent-environment/repositories/).

## Plan and apply changes

Preview the change from the repository root:

```bash
superplane workspace plan --workspace WEB
```

The plan compares the manifest and its automation files with the workspace and lists every change, including removals. Commit the manifest and the automation files together.

If you use [GitHub sync](/workspaces/github-sync/), merge the reviewed change into the watched branch. SuperPlane applies the files from that branch.

For a workspace without sync, apply the change from the approved revision.

```bash
superplane workspace apply --workspace WEB
```

The CLI makes a fresh plan and asks you to confirm it. Add `--yes` to apply without the prompt, for example from CI.

## Share automations between workspaces

Two workspaces can use separate manifests that reference the same automation file. Pass a manifest with `-f` and its workspace with `--workspace`:

```bash
superplane workspace plan -f .superplane/web.yml --workspace WEB
```

Each workspace keeps its own tasks, automation run history, and repository connections.

## Rules

- To move a custom automation, keep its ID and move its entry to a board stage that supports its triggers.
- Removing a stage you added also removes its automations. **Backlog**, **Done**, and the stages a workspace starts with stay.
- Automation names are unique in the workspace.
- YAML anchors and aliases aren't supported.
- Secrets that a step names must already exist in your organization. See [Secrets](/agent-environment/secrets/).
