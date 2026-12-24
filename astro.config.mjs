// @ts-check
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import mermaid from "astro-mermaid";
import starlightImageZoom from "starlight-image-zoom";
import { sidebar } from "./src/config/sidebar.mjs";
import { superplaneChartVersion } from "./scripts/remark-superplane-chart.mjs";

// https://astro.build/config
export default defineConfig({
  // Starlight generates sitemap-index.xml and sitemap-0.xml from this origin.
  site: "https://docs.superplane.com",
  trailingSlash: "always",
  image: { remotePatterns: [{ protocol: "https", hostname: "docs-assets.superplane.com" }] },
  markdown: {
    remarkPlugins: [superplaneChartVersion],
  },
  redirects: {
    "/self-hosting/runner-fleets/providers": "/self-hosting/fleet-manager/configuration/",
    "/self-hosting/runner-fleets/deploy": "/self-hosting/fleet-manager/installation/",
    "/self-hosting/self-hosted-runners": "/agent-environment/self-hosted-runners/",
    "/self-hosting/runner-fleets/docker": "/self-hosting/fleet-manager/configuration/",
    "/self-hosting/self-hosted-runners/docker": "/self-hosting/fleet-manager/configuration/",
    "/self-hosting/runner-fleets/aws": "/self-hosting/fleet-manager/configuration/",
    "/self-hosting/self-hosted-runners/aws": "/self-hosting/fleet-manager/configuration/",
    "/self-hosting/runner-fleets/gcp": "/self-hosting/fleet-manager/configuration/",
    "/self-hosting/self-hosted-runners/gcp": "/self-hosting/fleet-manager/configuration/",
    "/self-hosting/runner-fleets/azure": "/self-hosting/fleet-manager/configuration/",
    "/self-hosting/self-hosted-runners/azure": "/self-hosting/fleet-manager/configuration/",
    "/self-hosting/runner-fleets/daytona": "/self-hosting/fleet-manager/configuration/",
    "/self-hosting/self-hosted-runners/daytona": "/self-hosting/fleet-manager/configuration/",
    "/": "/get-started/overview/",
    "/integrations/coding-agents-ai": "/billing/model-sources/",
    "/billing/bring-your-own-key": "/billing/model-sources/",
    "/fundamentals/one-shot-engineering": "/concepts/building-your-factory/",
    "/concepts": "/concepts/building-your-factory/",
    "/concepts/intakes": "/concepts/automations/#intakes",
    "/integrations/ci-cd": "/concepts/automations/",
    "/integrations/single-sign-on": "/organization/single-sign-on/",
    "/integrations/observability": "/guides/intake-sources/",
    "/integrations/cloud-infrastructure": "/concepts/agents/",
    "/integrations/custom-integrations": "/concepts/automations/",
    "/fundamentals/how-a-software-factory-works": "/concepts/building-your-factory/",
    "/fundamentals/factory-pipeline": "/concepts/workspaces/",
    "/fundamentals/custom-stages": "/workspaces/stages/",
    "/guides/custom-stages": "/workspaces/stages/",
    "/fundamentals/work-intake": "/concepts/tasks/#what-the-task-starts-with",
    "/fundamentals/implement": "/concepts/automations/",
    "/fundamentals/verify": "/concepts/tasks/#checks",
    "/fundamentals/done": "/concepts/building-your-factory/",
    "/fundamentals/automations": "/concepts/automations/",
    "/fundamentals/automation-backlog": "/concepts/automations/#intakes",
    "/fundamentals/automation-implement": "/concepts/agents/",
    "/fundamentals/automation-verify": "/concepts/automations/#example-review-checkout-on-every-revision",
    "/fundamentals/automation-done": "/concepts/automations/",
    "/fundamentals/factory-performance": "/insights/velocity/",
    "/fundamentals/performance-task-time": "/insights/velocity/#task-time",
    "/fundamentals/performance-costs": "/insights/velocity/#cost",
    "/fundamentals/performance-people-automations": "/insights/velocity/#people-and-automations",
    "/intakes/overview": "/concepts/automations/#intakes",
    "/get-started/legacy-docs": "/get-started/overview/",
    "/get-started/build-first-factory": "/get-started/demo-project/",
  },
  integrations: [
    mermaid({ autoTheme: true }),
    {
      name: "watch-docs-sidebar",
      hooks: {
        "astro:config:setup": ({ addWatchFile }) => {
          addWatchFile(new URL("./src/config/sidebar.mjs", import.meta.url));
        },
      },
    },
    starlight({
      plugins: [starlightImageZoom()],
      title: "SuperPlane Factory Docs",
      customCss: ["./src/styles/custom.css", "./src/styles/branding.css"],
      // The branded docs surfaces stay dark under either system preference.
      expressiveCode: {
        useDarkModeMediaQuery: false,
        themeCssSelector: false,
      },
      editLink: {
        base: "https://github.com/superplanehq/docs/edit/main/",
      },
      lastUpdated: true,
      logo: {
        src: "./src/assets/superplane-logo.svg",
        alt: "",
      },
      components: {
        Head: "./src/components/CustomHead.astro",
        Header: "./src/components/CustomHeader.astro",
        ContentPanel: "./src/components/CustomContentPanel.astro",
        Sidebar: "./src/components/CustomSidebar.astro",
        SiteTitle: "./src/components/CustomSiteTitle.astro",
        SocialIcons: "./src/components/CustomSocialIcons.astro",
        PageTitle: "./src/components/CustomPageTitle.astro",
        TableOfContents: "./src/components/CustomTableOfContents.astro",
        Footer: "./src/components/CustomFooter.astro",
      },
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/superplanehq/docs",
        },
        {
          icon: "discord",
          label: "Discord",
          href: "https://discord.superplane.com",
        },
      ],
      sidebar,
    }),
  ],
});
