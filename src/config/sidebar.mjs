// Shared source of truth for Astro navigation and llms.txt generation.
export const sidebar = [
  {
    label: "Getting started",
    items: [
      { label: "Welcome to SuperPlane", slug: "get-started/overview", attrs: { class: "nav-book" } },
      { label: "How SuperPlane works", slug: "get-started/how-superplane-works", attrs: { class: "nav-workflow" } },
      { label: "Set up your workspace", slug: "get-started/quickstart", attrs: { class: "nav-sliders" } },
      { label: "Demo project", slug: "get-started/demo-project", attrs: { class: "nav-code" } },
    ],
  },
  {
    label: "Concepts",
    items: [
      { label: "Build your own factory", slug: "concepts/building-your-factory", attrs: { class: "nav-box" } },
      { label: "Workspaces", slug: "concepts/workspaces", attrs: { class: "nav-workflow" } },
      { label: "Automations", slug: "concepts/automations", attrs: { class: "nav-workflow" } },
      { label: "Agents", slug: "concepts/agents", attrs: { class: "nav-code" } },
      { label: "Tasks", slug: "concepts/tasks", attrs: { class: "nav-check" } },
    ],
  },
  {
    label: "Guides & reference",
    items: [
      {
        label: "Workspaces",
        collapsed: true,
        items: [
          { label: "Create a workspace with the CLI", slug: "workspaces/create-with-cli", attrs: { class: "nav-terminal" } },
          { label: "Run workspace init from a script", slug: "workspaces/init", attrs: { class: "nav-terminal" } },
          { label: "Stages", slug: "workspaces/stages", attrs: { class: "nav-sliders" } },
          { label: "Workspace as code", slug: "workspaces/workspace-as-code", attrs: { class: "nav-code" } },
          { label: "GitHub sync", slug: "workspaces/github-sync", attrs: { class: "nav-update" } },
        ],
      },
      {
        label: "Automations",
        collapsed: true,
        items: [
          { label: "Triggers", slug: "automations/triggers", attrs: { class: "nav-workflow" } },
          { label: "Steps", slug: "automations/steps", attrs: { class: "nav-terminal" } },
          { label: "JavaScript SDK", slug: "automations/javascript-sdk", attrs: { class: "nav-code" } },
          { label: "Integration access", slug: "automations/integrations", attrs: { class: "nav-server" } },
          { label: "Integration actions", slug: "automations/integration-actions", attrs: { class: "nav-code" } },
          { label: "Schedules", slug: "automations/schedules", attrs: { class: "nav-update" } },
          { label: "Webhooks", slug: "automations/webhooks", attrs: { class: "nav-inbox" } },
        ],
      },
      {
        label: "Agent environment",
        collapsed: true,
        items: [
          { label: "Repositories", slug: "agent-environment/repositories", attrs: { class: "nav-code" } },
          { label: "Setup steps", slug: "agent-environment/setup-steps", attrs: { class: "nav-terminal" } },
          { label: "Skills", slug: "agent-environment/skills", attrs: { class: "nav-book" } },
          { label: "MCP servers", slug: "agent-environment/mcp-servers", attrs: { class: "nav-server" } },
          { label: "Secrets", slug: "agent-environment/secrets", attrs: { class: "nav-check" } },
          { label: "Self-hosted runners", slug: "agent-environment/self-hosted-runners", attrs: { class: "nav-server" } },
        ],
      },
      {
        label: "Integrations",
        collapsed: true,
        items: [
          { label: "Connect your repositories", slug: "integrations/source-control", attrs: { class: "nav-code" } },
          { label: "Connect intake sources", slug: "guides/intake-sources", attrs: { class: "nav-inbox" } },
        ],
      },
      {
        label: "Organization",
        collapsed: true,
        items: [
          { label: "Members", slug: "organization/members", attrs: { class: "nav-users" } },
          { label: "Roles and groups", slug: "organization/roles-and-groups", attrs: { class: "nav-check" } },
          { label: "API keys", slug: "organization/api-keys", attrs: { class: "nav-terminal" } },
          { label: "Single Sign-On", slug: "organization/single-sign-on", attrs: { class: "nav-server" } },
        ],
      },
      {
        label: "Models & spend",
        collapsed: true,
        items: [
          { label: "Overview", slug: "billing/overview", attrs: { class: "nav-wallet" } },
          { label: "Model sources", slug: "billing/model-sources", attrs: { class: "nav-sliders" } },
          { label: "Models", slug: "billing/models", attrs: { class: "nav-sliders" } },
          { label: "Codex subscriptions", slug: "billing/bring-your-own-subscription", attrs: { class: "nav-wallet" } },
          { label: "Claude Code BYOS (experimental)", slug: "billing/claude-code", attrs: { class: "nav-wallet" } },
          { label: "Grok Build (preview)", slug: "billing/grok-build", attrs: { class: "nav-wallet" } },
          { label: "Costs and budgets", slug: "billing/costs-budgets", attrs: { class: "nav-wallet" } },
          { label: "Velocity", slug: "insights/velocity", attrs: { class: "nav-activity" } },
        ],
      },
      {
        label: "Reference",
        collapsed: true,
        items: [
          { label: "CLI", slug: "cli", attrs: { class: "nav-terminal" } },
          { label: "CLI authentication", slug: "cli/authentication", attrs: { class: "nav-terminal" } },
          { label: "Agent tools", slug: "integrations/agent-tools", attrs: { class: "nav-code" } },
          { label: "MCP client", slug: "agents/mcp", attrs: { class: "nav-terminal" } },
        ],
      },    ],
  },
  {
    label: "Use cases",
    items: [
      { label: "Use cases overview", slug: "use-cases/overview", attrs: { class: "nav-book" } },
      { label: "Fix a GitHub issue", slug: "use-cases/fix-github-issue", attrs: { class: "nav-issue" } },
      { label: "Update dependencies", slug: "use-cases/dependency-updates", attrs: { class: "nav-box" } },
      { label: "Make small code improvements", slug: "use-cases/small-code-improvements", attrs: { class: "nav-code" } },
    ],
  },
  {
    label: "Self-hosting",
    items: [
      { label: "Overview", slug: "self-hosting/overview", attrs: { class: "nav-book" } },
      { label: "Install on a single VM", slug: "self-hosting/single-vm", attrs: { class: "nav-server" } },
      { label: "Install on your cloud", slug: "self-hosting/install", attrs: { class: "nav-server" } },
      {
        label: "Fleet Manager",
        collapsed: true,
        items: [
          { label: "Overview", slug: "self-hosting/fleet-manager/overview", attrs: { class: "nav-book" } },
          { label: "Installation", slug: "self-hosting/fleet-manager/installation", attrs: { class: "nav-server" } },
          { label: "Configuration", slug: "self-hosting/fleet-manager/configuration", attrs: { class: "nav-sliders" } },
          { label: "Helm chart", slug: "self-hosting/fleet-manager/helm-chart", attrs: { class: "nav-sliders" } },
        ],
      },
      { label: "Member sign-in", slug: "self-hosting/member-sign-in", attrs: { class: "nav-users" } },
      { label: "GitHub App", slug: "self-hosting/github-app", attrs: { class: "nav-code" } },
      { label: "GitHub sign-in", slug: "self-hosting/github-oauth", attrs: { class: "nav-users" } },
      { label: "Troubleshooting", slug: "self-hosting/troubleshooting", attrs: { class: "nav-terminal" } },
      { label: "Upgrade and uninstall", slug: "self-hosting/upgrade-and-uninstall", attrs: { class: "nav-update" } },
    ],
  },
  {
    label: "Open source",
    items: [
      { label: "Why SuperPlane is open source", slug: "open-source/why-open-source", attrs: { class: "nav-book" } },
      {
        label: "GitHub repository",
        link: "https://github.com/superplanehq/superplane",
        attrs: { class: "nav-code", target: "_blank", rel: "noopener noreferrer" },
      },
      { label: "Contributing", slug: "open-source/contributing", attrs: { class: "nav-code" } },
      { label: "Community", slug: "open-source/community", attrs: { class: "nav-users" } },
    ],
  },
  {
    label: "Resources",
    items: [
      {
        label: "Discord Community",
        link: "https://discord.superplane.com/",
        attrs: { class: "nav-users", target: "_blank", rel: "noopener noreferrer" },
      },
      { label: "Migrate from Conductor", slug: "get-started/migrate-from-conductor", attrs: { class: "nav-update" } },
      { label: "Report a bug", slug: "troubleshooting/report-bug", attrs: { class: "nav-issue" } },
    ],
  },
  {
    label: "Release notes",
    items: [
      { label: "Changelog", link: "https://superplane.com/changelog/", attrs: { class: "nav-update" } },
      { label: "Latest release", slug: "release-notes/latest", attrs: { class: "nav-update" } },
      { label: "Product & Integration updates", slug: "release-notes/product-updates", attrs: { class: "nav-update" } },
    ],
  },
];
