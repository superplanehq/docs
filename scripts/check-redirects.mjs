import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Run after the production build: npm run build && npm run test:redirects.
const dist = new URL('../dist/', import.meta.url);
const output = (name) => new URL(name.replace(/^\//, ''), dist);
const pageFile = (pathname) => output(`${pathname.replace(/\/$/, '')}/index.html`);
const redirects = new Map();
for (const line of readFileSync(output('_redirects'), 'utf8').split(/\r?\n/)) {
  if (!line.trim() || line.startsWith('#')) continue;
  const [source, destination, status, extra] = line.trim().split(/\s+/);
  assert.equal(extra, undefined, `Invalid redirect: ${line}`);
  assert.equal(status, '301', `Expected a permanent redirect: ${source}`);
  assert(!redirects.has(source), `Duplicate redirect: ${source}`);
  redirects.set(source, destination);
}

// Regression coverage from the SEO audit and Search Console export.
const auditedPaths = [
  '/concepts/api-reference', '/concepts/apps', '/concepts/canvas',
  '/concepts/canvas-memory', '/concepts/console', '/concepts/console/data-sources',
  '/concepts/data-flow', '/concepts/runners', '/concepts/runs', '/concepts/secrets',
  '/concepts/access-control', '/concepts/service-accounts', '/security/access-control',
  '/configuration/organization', '/components/Core', '/components/Claude',
  '/components/azure', '/components/teams', '/components/octopus-deploy',
  '/components/jfrog-artifactory', '/components/hetzner-cloud', '/components/incidentio',
  '/get-started', '/get-started/example-use-cases', '/installation/cli',
  '/installation/overview',
];
for (const pathname of auditedPaths) {
  assert(redirects.has(pathname), `Missing audited URL: ${pathname}`);
  assert(redirects.has(`${pathname}/`), `Missing trailing-slash URL: ${pathname}`);
}

for (const [source, destination] of redirects) {
  if (source !== '/') assert.equal(redirects.get(source.endsWith('/') ? source.slice(0, -1) : `${source}/`), destination,
    `Slash variants differ: ${source}`);
  const target = new URL(destination, 'https://docs.superplane.com');
  if (target.origin !== 'https://docs.superplane.com') continue;
  assert(!redirects.has(target.pathname), `Redirect chain: ${source} -> ${destination}`);
  assert(target.pathname.endsWith('/'), `Target must use its final slash URL: ${destination}`);
  const file = pageFile(target.pathname);
  assert(existsSync(file), `Missing destination: ${destination}`);
  const html = readFileSync(file, 'utf8');
  assert(!/<meta[^>]+http-equiv=["']refresh/i.test(html), `HTML redirect destination: ${destination}`);
  assert(!/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html), `Noindex destination: ${destination}`);
  if (target.hash) {
    const anchor = decodeURIComponent(target.hash.slice(1));
    assert(html.includes(`id="${anchor}"`) || html.includes(`id='${anchor}'`), `Missing anchor: ${destination}`);
  }
}

function* htmlFiles(directory) {
  for (const item of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (item.isDirectory()) yield* htmlFiles(file);
    else if (item.name.endsWith('.html')) yield file;
  }
}
for (const file of htmlFiles(fileURLToPath(dist))) {
  const html = readFileSync(file, 'utf8');
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    const target = new URL(href, 'https://docs.superplane.com');
    if (target.origin !== 'https://docs.superplane.com') continue;
    assert(target.pathname === '/' || !redirects.has(target.pathname), `Link still uses a legacy URL in ${file}: ${href}`);
    assert(!target.pathname.startsWith('/cdn-cgi/l/email-protection'), `Obfuscated example in ${file}`);
    assert(existsSync(pageFile(target.pathname)) || existsSync(output(target.pathname)), `Broken internal link in ${file}: ${href}`);
  }
}
for (const pathname of ['/components/github', '/components/core', '/self-hosting/install']) {
  const html = readFileSync(pageFile(pathname), 'utf8');
  const start = html.indexOf('<!--email_off-->');
  const end = html.lastIndexOf('<!--/email_off-->');
  assert(start >= 0 && end > start, `Missing email-obfuscation protection: ${pathname}`);
}
console.log(`Verified ${redirects.size} HTTP 301 rules, destination pages and anchors, internal docs links and email-protection markers.`);

// Broken-backlink audit: keep direct current equivalents and preserve the live component index.
const backlinks = JSON.parse(readFileSync(new URL('./fixtures/broken-backlinks.json', import.meta.url), 'utf8'));
for (const [source, destination] of Object.entries(backlinks.redirects)) {
  assert.equal(redirects.get(source), destination, `Backlink destination changed: ${source}`);
  assert(existsSync(pageFile(destination)), `Missing backlink destination: ${destination}`);
}
for (const pathname of backlinks.livePages) {
  assert(!redirects.has(pathname), `Live page must not redirect: ${pathname}`);
  assert(existsSync(pageFile(pathname)), `Missing live backlink target: ${pathname}`);
}
console.log('Verified all 8 distinct broken-backlink audit targets: 7 direct permanent redirects and the live components index.');
