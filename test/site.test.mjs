import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

execFileSync(process.execPath, ['build.mjs']);
const map = readFileSync('dist/sitemap.xml', 'utf8');
const paths = [...map.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
const html = Object.fromEntries(paths.map((p) => [p, readFileSync(`dist${p}index.html`, 'utf8')]));
const one = (s, re) => { const m = [...s.matchAll(re)]; assert.equal(m.length, 1, String(re)); return m[0][1]; };

test('every page has one unique title, description and h1 of a sensible length', () => {
  const seen = new Set();
  for (const [p, h] of Object.entries(html)) {
    const title = one(h, /<title>([^<]+)<\/title>/g);
    const desc = one(h, /<meta name="description" content="([^"]+)"/g);
    one(h, /<h1>([^<]+)<\/h1>/g);
    assert.ok(title.length <= 60, `${p} title is ${title.length}`);
    assert.ok(desc.length <= 160, `${p} description is ${desc.length}`);
    for (const v of [title, desc]) { assert.ok(!seen.has(v), v); seen.add(v); }
  }
});
test('links and files inside the site exist', () => {
  for (const [p, h] of Object.entries(html)) {
    for (const [, href] of h.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
      assert.ok(existsSync('dist' + (href.endsWith('/') ? href + 'index.html' : href)), `${p} -> ${href}`);
    }
  }
});
test('structured data parses and nothing printed as undefined or NaN', () => {
  for (const [p, h] of Object.entries(html)) {
    JSON.parse(one(h, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g));
    assert.doesNotMatch(h, /undefined|NaN|\[object/, p);
  }
});
test('labels point at real fields and ids are unique', () => {
  for (const [p, h] of Object.entries(html)) {
    const ids = [...h.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, p);
    for (const [, id] of h.matchAll(/<label for="([^"]+)"/g)) assert.ok(ids.includes(id), `${p} ${id}`);
  }
});
test("every calculator has its own share image and links from the text of two other pages", () => {
  const calcs = paths.filter((p) => html[p].includes('<form data-calc='));
  const text = (h) => (h.match(/<article class="copy[^"]*">([\s\S]*?)<\/article>/) || ['', ''])[1];
  for (const p of calcs) {
    const image = `/assets/og-${p.slice(1, -1)}.png`;
    assert.ok(html[p].includes(`${image}"`) && existsSync('dist' + image), `${p} share image`);
    const from = paths.filter((o) => o !== p && text(html[o]).includes(`href="${p}"`));
    assert.ok(from.length >= 2, `${p} is linked from ${from.length}`);
  }
});

test('every calculator names its author and publisher, shows its update date and links to the trust pages', () => {
  const tools = paths.filter((p) => html[p].includes('data-calc='));
  assert.ok(tools.length >= 17);
  for (const slug of tools) {
    const text = html[slug];
    const graph = JSON.parse(text.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
    const page = graph.find((n) => n['@type'] === 'WebPage');
    assert.ok(graph.some((n) => n['@type'] === 'Organization' && n['@id'] === page.publisher['@id'] && n.publishingPrinciples), slug);
    assert.ok(page.author['@type'] === 'Person' && text.includes(`>${page.author.name}</a>`), slug);
    assert.ok(text.includes(`<time datetime="${page.dateModified}">`), slug);
    for (const link of ['/about/', '/how-we-check/', '/contact/']) assert.ok(text.includes(`href="${link}"`), slug + link);
  }
});
