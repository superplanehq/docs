# Plan for the v2 YAML reference

Publish two pages in the existing **Reference** section. A reader with a workspace export should be able to look up a field, see what happens when they omit it, and predict what the planner will accept.

| Proposed page | What readers can look up |
| --- | --- |
| `/reference/workspace-yaml/` | The workspace manifest (`kind: Factory`), stage order and identity, automation placement, and built-in settings |
| `/reference/automation-yaml/` | A custom automation file (`kind: Automation`), trigger contexts, stage compatibility, runner settings, and steps |

## 1. Inventory the fields and rules

Use the same columns on both pages: **Field path**, **Type and allowed values**, **Required when**, **Default if omitted**, and **Rules**. Use the full YAML path so readers can see where a field belongs. Distinguish an inherited workspace setting from a fixed default. Give stage-dependent or provider-dependent rules their own tables.

| Field path | Type and allowed values | Required when | Default if omitted | Rules |
| --- | --- | --- | --- | --- |
| `triggers[].run_context` | List of `task` or `workspace` | Optional | `[workspace]` for schedules and webhooks. `[task]` for the other four triggers. | Only a manual trigger can select both contexts. Workspace manual runs require Backlog or Verify. |
| `stages[].automations` | List of automation entries | Every stage | Required | Use `[]` for an empty stage. Each entry needs an `id` and a `uses` value. |

### Workspace manifest

- Cover the document header, stage fields, automation entries, manifest-relative file paths, and built-in aliases. Document accepted YAML syntax, file boundaries, and handling of unknown or duplicate keys.
- Explain the rules that need a target workspace. Cover stable IDs, unique names, stage order, phase runner bindings, compatible moves, and what happens when an export omits an existing resource.
- Add a built-in table keyed by the exact `uses` alias. List supported stages, applicable `binding` and `with` fields, defaults, and the effect of removing an override. Show where to change settings that YAML rejects, including repository connections.
- Check the CLI bundle reader and server planner for these rules. Use the built-in catalog and its settings validators to inventory each alias. [Bundle reader](https://github.com/superplanehq/superplane/blob/main/pkg/workspaceconfig/references.go) · [Manifest validator](https://github.com/superplanehq/superplane/blob/main/pkg/grpc/actions/factories/factory_configuration_manifest.go) · [Stage rules](https://github.com/superplanehq/superplane/blob/main/pkg/grpc/actions/factories/factory_configuration_stages.go) · [Built-in catalog](https://github.com/superplanehq/superplane/blob/main/pkg/grpc/actions/factories/built_in_automation_catalog.go) · [Built-in settings](https://github.com/superplanehq/superplane/blob/main/pkg/grpc/actions/factories/factory_configuration_settings.go)

### Custom automation

- Cover the header, icon, fleet, timeouts, agent, triggers, and steps. Include nested fields for model and credentials, thinking level, setup, checkout, schedules, webhooks, working directories, and secrets.
- Give each of the six trigger types one row. Show allowed stages, default and allowed contexts, required configuration, and how many times it can appear. Explain mixed triggers and the separate manual-trigger rule for phase runners.
- Show the dependencies a field table cannot express alone. Examples include one action per step, Bash-only secrets, compatible harness and credential choices, and which values must exist in the selected workspace or organization.
- Inventory field names and types from the v2 schema. Check defaults, semantic validation, stage rules, and workspace-specific validation in Go. [Automation schema](https://github.com/superplanehq/superplane/blob/main/pkg/automationspec/automation-v2.schema.json) · [Semantic rules](https://github.com/superplanehq/superplane/blob/main/pkg/automationspec/validate.go) · [Defaults and placement](https://github.com/superplanehq/superplane/blob/main/pkg/automationspec/definition.go) · [Workspace validation](https://github.com/superplanehq/superplane/blob/main/pkg/grpc/actions/factories/factory_configuration_custom.go)

## 2. Publish one complete example bundle

Start with an export from a test workspace. Include the full manifest and every custom file it references. Show the file tree and the exact `superplane workspace plan` command. Use that same workspace to demonstrate adding Deploy and placing a pull request check in Verify. Mark shorter examples in the guides as excerpts and link to the complete files.

Add both pages to `src/config/sidebar.mjs`. Link each field or rule from the relevant guide, including Workspace as code, Triggers, Steps, Schedules, Webhooks, and Stages. Keep existing public section URLs working.

## 3. Check the reference before release

- Compare the documented field paths and built-in aliases to a pinned SuperPlane revision. Record the revision used and review the tables whenever the schema, validators, or catalog change.
- Extract the YAML readers see. Run each full automation through the production parser and stage or phase validator. Insert each excerpt into its documented parent before validation.
- Run the workspace planner on the matching test workspace. Expect an empty plan for its unchanged export. For each example edit, check the exact planned additions, moves, or removals. Include failure cases for a misplaced `run_context`, a missing file, and an incompatible trigger.
- Run the docs build and link checks. Publish when every supported field and built-in alias has a reference entry, every rule has a source, and the examples produce the documented plans.
