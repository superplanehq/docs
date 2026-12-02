---
title: Skills
description: Procedures written as SKILL.md files that agents call by command during an automation run.
---

A skill is a procedure written as a `SKILL.md` file, such as how your team writes release notes. Agents call a skill by its command, such as `/release-notes`. Skills you add under **Agent** are available to every automation run in the workspace.

## Add a skill

Under **Agent**, add a skill and paste its `SKILL.md` content:

```markdown
---
name: release-notes
title: Release notes
description: Write release notes from the pull requests on a task.
---

1. List the pull requests on the task.
2. Group the changes into Added, Changed, and Fixed.
3. Write one line per change, in plain language.
4. Attach the notes to the task as a Markdown artifact.
```

The name sets the command. Then call the skill from a Prompt step:

```yaml
steps:
  - name: Write release notes
    prompt: Run /release-notes for this task.
```

## System skills

SuperPlane provides system skills. You can edit their instructions, but you can't rename, disable, or delete them. When SuperPlane updates a system skill you edited, you can restore it to the latest version. Restoring replaces your edits.

## Rules

- Use a lowercase name that starts with a letter, with letters, numbers, and dashes. The name `superplane` is reserved.
- A skill is one `SKILL.md` file. Extra files aren't included.
- Agents also use `SKILL.md` files in the [repositories](/agent-environment/repositories/) they clone.
- Removing a skill removes it for every agent in the workspace.
