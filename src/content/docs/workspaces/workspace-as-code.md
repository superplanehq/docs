---
title: Workspace as code
description: Keep your workspace's stages and automations in Git, and change them with the SuperPlane CLI.
---

Workspace as code keeps your workspace's workflow in files you can review in a pull request. The manifest, `.superplane/main.yml`, defines the workspace name, its stages in order, and which automations run in each stage. The export gives each custom automation a file in `.superplane/automations/`. Built-in automations use an `@superplane/` alias.

You need the [SuperPlane CLI](/cli/), connected to your organization.

## Export a workspace

Export the workspace from the root of your repository. Replace `WEB` with your workspace key or ID.

```bash
superplane workspace export --workspace WEB
```

The export writes the `.superplane/` folder with the manifest and every automation file it references. Use `--output-dir` to write it somewhere else, and `--overwrite` to replace an earlier export.

## The manifest

An exported manifest has `apiVersion: v2`, `kind: Factory`, a workspace `name`, and a `stages` list. Keep the exported IDs and any existing `run` bindings. Keep **Backlog** first and **Done** last.

To add **Deploy**, save the [Prepare release automation](/automations/triggers/#add-a-trigger) as `.superplane/automations/prepare-release.yml`. Insert the following entry in the exported `stages` list immediately before **Done**. Match the indentation of the other stage entries.

```yaml
- id: deploy
  name: Deploy
  auto_advance: false
  automations:
    - id: prepare-release
      name: Prepare release
      uses: automations/prepare-release.yml
```

For a custom automation, `uses` is a path relative to the manifest. For a built-in automation, keep the exported alias, such as `@superplane/implement`. Use `automations: []` for an empty stage.

Manage repository connections in the workspace's [Agent settings](/agent-environment/repositories/). SuperPlane rejects a top-level `repositories` field in the manifest.

## Plan and apply changes

Preview the change from the repository root:

```bash
superplane workspace plan --workspace WEB
```

The plan compares the manifest and its automation files with the workspace and lists every change, including removals. Commit the manifest and the automation files together. After review, apply the change from the approved revision:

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

- To move a custom automation, move its entry to a board stage that supports its triggers. Keep its `id` to preserve its history.
- Removing a stage you added also removes its automations. **Backlog**, **Done**, and the stages a workspace starts with stay.
- Automation names are unique in the workspace.
- YAML anchors and aliases aren't supported.
- Secrets that a step names must already exist in your organization. See [Secrets](/agent-environment/secrets/).

To sync workspace changes from GitHub, open **Agent** > **GitHub sync** and select the repository, branch, and manifest path.
