---
title: Create your first workspace with the CLI
description: Connect a repository, choose a workspace template, and apply the first set of stages and automations from your terminal.
---

Use the [SuperPlane CLI](/cli/) to create a [workspace](/concepts/workspaces/) from a local checkout. The `workspace init` wizard connects the repository and downloads a template. You can edit the files before `workspace apply` enables the workflow.

## Sign in from your terminal

The wizard requires version `1.2.0` or later of both the CLI and SuperPlane. Run `superplane workspace init --help` and check for `--model-source`. If either version is `1.1.1` or earlier, [set up your workspace in the browser](/get-started/quickstart/).

Open a terminal at the root of a repository with a default branch. In an existing organization, you need permission to read, create, and update workspaces.

Start [browser sign-in](/cli/authentication/#sign-in-with-a-browser) for SuperPlane Cloud. For a self-hosted installation, add `--url` with your installation URL. Clear any environment credentials in this shell first.

```bash
unset SUPERPLANE_URL SUPERPLANE_TOKEN
superplane auth login
```

Press `O` to copy the code and open your browser. Check the account, enter the terminal code, and select **Approve sign-in**.

## Choose the repository and template

Start the wizard in the same terminal. The CLI writes files under `./.superplane/` in the current directory.

```bash
superplane workspace init
```

Use `/` to search, the arrow keys to move, and `Enter` to select. When a browser link appears, press `Enter` to open it. Use the same SuperPlane account in the browser.

1. Select your organization if the CLI asks. If you have no organization, follow the browser link to set up your first one.
2. If prompted, [connect your Git provider](/integrations/source-control/) and grant SuperPlane access to your repository.
3. Choose the repository in the terminal. The CLI marks matching Git remotes as **Current repository**. If the repository is missing, clear any active search with `Esc`, then press `g` to grant access.
4. If prompted, complete billing or connect an agent in the browser. Return to the terminal and choose a [model source](/billing/model-sources/) if the CLI offers a choice.
5. Select a template for your workflow. If the list is empty, ask your installation administrator to register a template.
6. Review the organization, repository, workspace name, and file paths. If the CLI marks files **Overwrite**, press `n` to go back or `y` to replace them. Otherwise, press `Enter` to create the workspace.

The CLI prints the workspace key and the next two commands. The workspace stays empty until you apply the template. At this point, the browser shows **Finish workspace setup**.

If the template download fails after creation, check `superplane workspace list` before you retry. Running `init` again can create a second workspace.

## Review and apply the workflow

Open `.superplane/main.yml` and the automation files it references. Check the stage order, triggers, and commands. Replace `WEB` with the workspace key from `init` and preview the changes.

```bash
superplane workspace plan --workspace WEB --diff
```

If the plan reports errors, fix the indicated files or connections and run `plan` again. When the plan matches your workflow, apply it.

```bash
superplane workspace apply --workspace WEB
```

Review the fresh plan and enter `y` to confirm. Check that the workspace now has a **Delivery** line.

```bash
superplane workspace describe WEB
```

The CLI leaves your files uncommitted. Commit the manifest and referenced files together in Git. For later changes, use [Workspace as code](/workspaces/workspace-as-code/) or [set up GitHub sync](/workspaces/github-sync/).
