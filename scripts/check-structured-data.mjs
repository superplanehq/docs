import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const origin = 'https://docs.superplane.com';
function* htmlFiles(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(file);
    else if (entry.name.endsWith('.html')) yield file;
  }
}
const decode = (value) => value.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
let count = 0;
for (const file of htmlFiles(dist)) {
  const html = readFileSync(file,'utf8');
  if (/name="robots"[^>]+content="[^"]*noindex|http-equiv="refresh"/.test(html) || file.endsWith('/404.html')) continue;
  const schemas = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
  assert.equal(schemas.filter((item) => item['@type'] === 'WebSite').length, 1, file);
  const article = schemas.find((item) => item['@type'] === 'TechArticle');
  const breadcrumb = schemas.find((item) => item['@type'] === 'BreadcrumbList');
  assert(article && breadcrumb, `Missing docs structured data: ${file}`);
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(article.url, canonical, file);
  assert.equal(article.mainEntityOfPage, canonical, file);
  assert(article.headline && article.description && article.image, file);
  const nav = html.match(/<nav[^>]+aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert(nav, `No visible breadcrumbs: ${file}`);
  const items = [...nav.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((match) => match[1]);
  assert(items.length >= 2, `Incomplete breadcrumb trail: ${file}`);
  assert.equal(items.length, breadcrumb.itemListElement.length, file);
  items.forEach((item,index) => {
    const label = item.match(/<(?:a|span)[^>]*(?:href|aria-current)="([^"]+)"[^>]*>([\s\S]*?)<\/(?:a|span)>/);
    assert(label, `Missing breadcrumb label: ${file}`);
    const name = decode(label[2].replace(/<[^>]+>/g,'').trim());
    const current = index === items.length - 1;
    const url = current ? canonical : new URL(decode(label[1]),origin).href;
    assert.deepEqual(breadcrumb.itemListElement[index], { '@type':'ListItem', position:index+1, name, item:url }, file);
    if (current) { assert(!/<a\b/.test(item), `Current page is clickable: ${file}`); assert(/aria-current="page"/.test(item)); }
  });
  count++;
}
assert(count > 0);
console.log(`Verified WebSite, TechArticle and synchronized visible/JSON-LD breadcrumbs on ${count} indexable documentation pages.`);
