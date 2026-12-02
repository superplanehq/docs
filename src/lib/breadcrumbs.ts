export type Breadcrumb = { name: string; href: string };
const home = '/get-started/overview/';
const sections: Record<string, Breadcrumb> = {
  concepts: { name: 'Concepts', href: '/concepts/building-your-factory/' },
  components: { name: 'Components', href: '/components/' },
  fundamentals: { name: 'Software factory fundamentals', href: '/fundamentals/how-a-software-factory-works/' },
  billing: { name: 'Billing', href: '/billing/overview/' },
  'use-cases': { name: 'Use cases', href: '/use-cases/overview/' },
  'self-hosting': { name: 'Self-hosting', href: '/self-hosting/overview/' },
  integrations: { name: 'Integrations and components', href: '/components/' },
  'open-source': { name: 'Open source', href: '/open-source/why-open-source/' },
  intakes: { name: 'Intakes', href: '/intakes/overview/' },
};

export function docsBreadcrumbs(slug: string, title: string): Breadcrumb[] {
  const pathname = `/${slug.replace(/^\/+|\/+$/g, '')}/`;
  const items: Breadcrumb[] = [{ name: 'Home', href: 'https://superplane.com/' }];
  if (pathname !== home) items.push({ name: 'Documentation', href: home });
  const section = sections[slug.split('/')[0]];
  if (section && section.href !== pathname && section.href !== home) items.push(section);
  items.push({ name: title, href: pathname });
  return items;
}

export function docsBreadcrumbSchema(items: Breadcrumb[]) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem', position: index + 1, name: item.name,
      item: new URL(item.href, 'https://docs.superplane.com').href,
    })),
  };
}
