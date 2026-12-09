import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Starlight generates the sitemap; validate the production artifacts, not a URL count from an old audit.
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const origin = 'https://docs.superplane.com';
const read = (name) => readFileSync(path.join(dist, name), 'utf8');
const locations = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const index = read('sitemap-index.xml');
assert.match(index, /<sitemapindex\b/);
const sitemapFiles = locations(index);
assert(sitemapFiles.length > 0, 'Sitemap index is empty');
const urls = [];
for (const url of sitemapFiles) {
  const target = new URL(url);
  assert.equal(target.origin, origin);
  const xml = read(target.pathname.slice(1));
  assert.match(xml, /<urlset\b/);
  urls.push(...locations(xml));
}
const sitemap = new Set(urls);
assert.equal(sitemap.size, urls.length, 'Duplicate sitemap URLs');
assert.match(read('robots.txt'), /^Sitemap: https:\/\/docs\.superplane\.com\/sitemap-index\.xml$/m);

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)=["']([^"']*)["']/g)].map((match) => [match[1], match[2]]));
}
function* htmlFiles(directory) {
  for (const item of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (item.isDirectory()) yield* htmlFiles(file);
    else if (item.name.endsWith('.html')) yield file;
  }
}
const expected = new Set();
for (const file of htmlFiles(dist)) {
  const name = path.relative(dist, file).replaceAll('\\', '/');
  const html = readFileSync(file, 'utf8');
  const meta = [...html.matchAll(/<meta\b[^>]*>/g)].map((match) => attributes(match[0]));
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map((match) => attributes(match[0]));
  const pathname = '/' + (name.endsWith('index.html') ? name.slice(0, -10) : name.replace(/\.html$/, '/'));
  const canonical = links.filter((link) => link.rel === 'canonical');
  if (name === '404.html' || meta.some((tag) => tag['http-equiv']?.toLowerCase() === 'refresh' || (tag.name === 'robots' && /noindex/i.test(tag.content)))) {
    assert(!sitemap.has(origin + pathname), `Non-indexable URL in sitemap: ${pathname}`);
    continue;
  }
  const values = new Map(meta.map((tag) => [tag.name || tag.property, tag.content]));
  for (const key of ['description', 'og:title', 'og:type', 'og:image', 'og:url', 'og:description', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) {
    assert(values.get(key)?.trim(), `Missing ${key}: ${pathname}`);
    assert.equal(meta.filter((tag) => (tag.name || tag.property) === key).length, 1, `Duplicate ${key}: ${pathname}`);
  }
  assert.equal(values.get('twitter:card'), 'summary_large_image');
  assert.equal(values.get('og:description'), values.get('description'));
  assert.equal(values.get('twitter:description'), values.get('description'));
  assert.match(values.get('og:image'), /^https:\/\//);
  assert.match(values.get('twitter:image'), /^https:\/\//);
  const url = origin + pathname;
  expected.add(url);
  assert.equal(canonical.length, 1, `Expected one canonical: ${pathname}`);
  assert.equal(canonical[0].href, url, `Canonical is not self-referencing: ${pathname}`);
  assert(meta.some((tag) => tag.property === 'og:url' && tag.content === url), `Open Graph URL differs: ${pathname}`);
  assert(meta.some((tag) => tag.name === 'viewport' && /width=device-width/.test(tag.content)), `Missing viewport: ${pathname}`);
  assert(links.some((link) => link.rel === 'describedby' && link.href === '/llms.txt'), `Missing agent discovery link: ${pathname}`);
}
assert(expected.size > 0, 'No indexable docs pages found');
assert.deepEqual(sitemap, expected, 'Sitemap must contain every indexable page and no other URLs');
for (const prefix of ['concepts/', 'workspaces/', 'automations/', 'agent-environment/', 'billing/', 'agents/', 'cli/', 'use-cases/']) {
  assert([...sitemap].some((url) => url.startsWith(`${origin}/${prefix}`)), `Missing docs section: ${prefix}`);
}
const redirects = read('_redirects').split(/\r?\n/).filter((line) => line && !line.startsWith('#'));
for (const line of redirects) {
  const source = line.split(/\s+/)[0];
  assert(!sitemap.has(origin + source), `Redirect URL in sitemap: ${source}`);
}
console.log(`Verified ${expected.size} indexable docs pages: complete sitemap, self-referencing canonicals, Open Graph URLs, viewport and crawler discovery.`);

const notFound = read('404.html');
assert.match(notFound, /Page not found/);
assert.match(notFound, /noindex,follow/);
assert(!/<meta[^>]+http-equiv=["']refresh/i.test(notFound), '404 must not redirect');
for (const file of htmlFiles(dist)) {
  const html = readFileSync(file, 'utf8');
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    if (href.startsWith('#')) continue;
    const target = new URL(href, origin);
    if (target.origin !== origin) continue;
    const last = target.pathname.split('/').pop();
    assert(target.pathname.endsWith('/') || last.includes('.'), `Slashless internal link in ${file}: ${href}`);
    assert.notEqual(target.pathname, '/', `Docs link still points to the root redirect: ${file}`);
  }
}
console.log('Verified complete social metadata, final navigation URLs and the custom non-redirecting 404 page.');

// The human-readable directory must cover the same indexable pages as XML.
const directory = read('sitemap/index.html');
const directoryContent = directory.match(/<div class="documentation-sitemap"[^>]*>([\s\S]*?)<\/div>/)?.[1];
assert(directoryContent, 'Missing server-rendered documentation directory');
const directoryUrls = new Set([...directoryContent.matchAll(/<a\b[^>]*href="([^"]+)"/g)]
  .map((match) => new URL(match[1], origin).href));
assert.deepEqual(directoryUrls, new Set([...sitemap].filter((url) => url !== `${origin}/sitemap/`)),
  'HTML directory must list every indexable docs page exactly by its final URL');
for (const url of sitemap) {
  const pathname = new URL(url).pathname;
  const html = read(pathname.slice(1) + 'index.html');
  assert.match(html, /<nav[^>]*aria-label="Documentation resources"[^>]*>[\s\S]*?<a[^>]*href="\/sitemap\/"/,
    `Missing footer sitemap link: ${pathname}`);
}
assert.match(read('get-started/overview/index.html'), /<h1\b[^>]*>SuperPlane documentation<\/h1>/);
console.log(`Verified HTML sitemap coverage for ${directoryUrls.size} docs pages, footer discovery and documentation H1.`);
