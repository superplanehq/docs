// Shared source of truth for Astro navigation and llms.txt generation.
export const sidebar = [
  {
    label: "Getting started",
    items: [
      { label: "Welcome to SuperPlane", slug: "get-started/overview", attrs: { class: "nav-book" } },
      { label: "How SuperPlane works", slug: "get-started/how-superplane-works", attrs: { class: "nav-workflow" } },
      { label: "Set up your workspace", slug: "get-started/quickstart", attrs: { class: "nav-sliders" } },
      { label: "Example project: update a Next.js app", slug: "get-started/build-first-factory", attrs: { class: "nav-code" } },
    ],
  },
  {
    label: "Concepts",
    items: [
      { label: "Build your own factory", slug: "concepts/building-your-factory", attrs: { class: "nav-box" } },
      { label: "Workspaces", slug: "concepts/workspaces", attrs: { class: "nav-workflow" } },
      { label: "Agents", slug: "concepts/agents", attrs: { class: "nav-code" } },
      { label: "Tasks", slug: "concepts/tasks", attrs: { class: "nav-check" } },
      { label: "Automations", slug: "concepts/automations", attrs: { class: "nav-workflow" } },
    ],
  },
  {
    label: "Guides",
    items: [
      { label: "Customize stages", slug: "guides/custom-stages", attrs: { class: "nav-sliders" } },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Velocity", slug: "insights/velocity", attrs: { class: "nav-activity" } },
    ],
  },
  {
    label: "Developer tools",
    items: [
      { label: "Connect an MCP client", slug: "agents/mcp", attrs: { class: "nav-terminal" } },
      { label: "Install and connect the CLI", slug: "cli", attrs: { class: "nav-terminal" } },
    ],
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
    label: "Integrations and components",
    items: [
      { label: "Source control and work intake", slug: "integrations/source-control", attrs: { class: "nav-inbox" } },
      { label: "Agent tools", slug: "integrations/agent-tools", attrs: { class: "nav-code" } },
      { label: "CI/CD", slug: "integrations/ci-cd", attrs: { class: "nav-workflow" } },
      { label: "Observability", slug: "integrations/observability", attrs: { class: "nav-activity" } },
      { label: "Cloud and infrastructure", slug: "integrations/cloud-infrastructure", attrs: { class: "nav-server" } },
      { label: "Custom integrations", slug: "integrations/custom-integrations", attrs: { class: "nav-sliders" } },
      { label: "All components", slug: "components", attrs: { class: "nav-box" } },
    ],
  },
  {
    label: "Billing",
    items: [
      { label: "Overview", slug: "billing/overview", attrs: { class: "nav-wallet" } },
      { label: "Costs and budgets", slug: "billing/costs-budgets", attrs: { class: "nav-wallet" } },
      { label: "Model sources", slug: "billing/model-sources", attrs: { class: "nav-sliders" } },
      { label: "Bring your own subscription", slug: "billing/bring-your-own-subscription", attrs: { class: "nav-wallet" } },
    ],
  },
  {
    label: "Self-hosting",
    items: [
      { label: "Overview", slug: "self-hosting/overview", attrs: { class: "nav-book" } },
      { label: "Install on a single VM", slug: "self-hosting/single-vm", attrs: { class: "nav-server" } },
      { label: "Install on your cloud", slug: "self-hosting/install", attrs: { class: "nav-server" } },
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
      { label: "Previous documentation", slug: "get-started/legacy-docs", attrs: { class: "nav-book" } },
      { label: "Report a bug", slug: "troubleshooting/report-bug", attrs: { class: "nav-issue" } },
    ],
  },
  {
    label: "Release notes",
    items: [
      { label: "Latest release", slug: "release-notes/latest", attrs: { class: "nav-update" } },
      { label: "Product & Integration updates", slug: "release-notes/product-updates", attrs: { class: "nav-update" } },
    ],
  },
];
