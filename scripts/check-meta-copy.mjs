import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
const root = 'src/content/docs';
const decode = (value) => String(value).replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (_, code) => String.fromCodePoint(code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : Number(code))).replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* files(file);
    else if (/\.mdx?$/.test(file)) yield file;
  }
}
let checked = 0;
for (const file of files(root)) {
  const source = readFileSync(file, 'utf8');
  const data = yaml.load(source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] || '') || {};
  if (data.draft) continue;
  const slug = path.relative(root, file).replace(/\.mdx?$/, '').replace(/\/index$/, '').toLowerCase();
  const output = slug === '404' ? 'dist/404.html' : `dist/${slug}/index.html`;
  assert(existsSync(output), `Missing generated page: ${file}`);
  const html = readFileSync(output, 'utf8');
  const title = data.seoTitle ?? data.title;
  const description = data.seoDescription ?? data.description ?? `${data.title} reference and guides for SuperPlane Factory.`;
  assert.equal((html.match(/<title>/g) || []).length, 1, `Duplicate title: ${file}`);
  assert.equal(decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1]), title, `Title changed by template: ${file}`);
  for (const key of ['description', 'og:description', 'twitter:description', 'og:title', 'twitter:title']) {
    const tag = [...html.matchAll(/<meta\b[^>]*>/g)].map(m => m[0]).find(t => t.includes(`name="${key}"`) || t.includes(`property="${key}"`));
    assert.equal(decode(tag?.match(/content="([^"]*)"/)?.[1]), key.endsWith('title') ? title : description, `Copy changed for ${key}: ${file}`);
  }
  checked++;
}
console.log(`Verified exact title, description and social copy on ${checked} docs pages.`);
