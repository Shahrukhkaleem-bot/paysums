import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pages } from './src/pages.mjs';
import { calculators, day } from './src/ui.js';

const cfg = JSON.parse(readFileSync('site.config.json', 'utf8'));
cfg.baseUrl = process.env.BASE_URL || cfg.baseUrl;
const live = /^https:\/\/[a-z0-9.-]+$/.test(cfg.baseUrl);
if (cfg.baseUrl && !live) throw new Error('baseUrl must look like https://example.co.uk with no slash at the end');
const base = live ? cfg.baseUrl : 'http://localhost:4173';
const out = 'dist';
rmSync(out, { recursive: true, force: true });
mkdirSync(out + '/assets', { recursive: true });

// Join the two scripts into one file so each page makes a single request.
const code = [readFileSync('src/calc.js', 'utf8'), readFileSync('src/ui.js', 'utf8').replace(/import \{[\s\S]*?\} from '.\/calc.js';/, '')]
  .join('\n').replace(/^export /gm, '').replace(/^\s*\/\/.*$/gm, '') + '\nstart(document);\n';
const js = `app.${createHash('sha256').update(code).digest('hex').slice(0, 8)}.js`;
writeFileSync(`${out}/assets/${js}`, code);
const css = readFileSync('src/style.css', 'utf8').replace(/\n/g, '');
for (const f of ['og.png', 'icon.svg']) if (existsSync('src/' + f)) copyFileSync('src/' + f, `${out}/assets/${f}`);

const url = (slug) => `${base}/${slug ? slug + '/' : ''}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const infoLinks = [['how-we-check', 'How we check the figures'], ['privacy', 'Privacy'], ...(cfg.contactEmail ? [['contact', 'Contact']] : [])];

function layout({ slug, title, description, main, schema = [], script = false, noindex = false }) {
  const graph = JSON.stringify({ '@context': 'https://schema.org', '@graph': schema }).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex || !live ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(slug)}">\n<meta name="robots" content="max-image-preview:large">`}
<meta property="og:type" content="website">
<meta property="og:locale" content="en_GB">
<meta property="og:site_name" content="${esc(cfg.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url(slug)}">
<meta property="og:image" content="${base}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<style>${css}</style>
${script ? `<script type="module" src="/assets/${js}"></script>\n` : ''}${schema.length ? `<script type="application/ld+json">${graph}</script>\n` : ''}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header><a class="brand" href="/">${cfg.name}</a><nav class="main" aria-label="Calculators">${pages.map((p) => `<a href="/${p.slug}/"${p.slug === slug ? ' aria-current="page"' : ''}>${p.nav}</a>`).join('')}</nav></header>
<main id="main">
${main}
</main>
<footer><nav aria-label="About this site">${infoLinks.map(([s, t]) => `<a href="/${s}/">${t}</a>`).join('')}</nav>
<p>${cfg.name} is independent. It is not part of the government or the NHS. Results are estimates, not legal or tax advice.</p></footer>
</body>
</html>
`;
}
const write = (slug, html) => {
  mkdirSync(`${out}/${slug}`, { recursive: true });
  writeFileSync(`${out}/${slug ? slug + '/' : ''}index.html`, html);
};
const crumb = (slug, name) => ({ '@type': 'BreadcrumbList', itemListElement: [
  { '@type': 'ListItem', position: 1, name: 'Home', item: url('') },
  { '@type': 'ListItem', position: 2, name, item: url(slug) },
] });

for (const p of pages) {
  const result = calculators[p.calc](p.example);
  if (!result.html) throw new Error(`${p.slug}: the example is not valid: ${result.message}`);
  write(p.slug, layout({
    ...p, script: true,
    schema: [
      { '@type': 'WebApplication', name: p.h1, url: url(p.slug), description: p.description, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', inLanguage: 'en-GB', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' } },
      crumb(p.slug, p.h1),
    ],
    main: `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / ${p.h1}</nav>
<h1>${p.h1}</h1>
<p class="lead">${p.lead}</p>
<div class="tool">
<form data-calc="${p.calc}" novalidate>
${p.form}
<button>${p.button}</button>
<p id="error" role="alert" hidden></p>
<noscript>This calculator needs JavaScript. The method and tables below work without it.</noscript>
</form>
<section class="slip" aria-label="Result"><p id="example">Example result. Enter your own details to change it.</p><div id="result" aria-live="polite">${result.html}</div></section>
</div>
<article class="copy">
${p.body}
<h2>Sources</h2>
<p>Figures checked on ${day(cfg.checked)}.</p>
<ul>${p.sources.map(([href, t]) => `<li><a href="${href}">${t}</a></li>`).join('')}</ul>
<h2>More calculators</h2>
<ul>${pages.filter((o) => o !== p).map((o) => `<li><a href="/${o.slug}/">${o.h1}</a>: ${o.summary}</li>`).join('')}</ul>
</article>`,
  }));
}

write('', layout({
  slug: '', title: `UK Pay and Leave Calculators 2026/27 | ${cfg.name}`,
  description: 'Free UK calculators for redundancy pay, holiday entitlement, pro rata salary, sick pay and maternity pay, with NHS versions. Checked against official sources.',
  schema: [{ '@type': 'WebSite', name: cfg.name, url: url(''), inLanguage: 'en-GB' }],
  main: `<h1>UK pay and leave calculators</h1>
<p class="lead">Free calculators for redundancy, holiday, part-time work, sickness and maternity leave in the UK, with separate ones for NHS staff. No sign-up, and your details stay on your device.</p>
<ul class="tools">${pages.map((p) => `<li><a href="/${p.slug}/">${p.h1}</a><p>${p.summary}</p></li>`).join('')}</ul>
<div class="copy"><h2>Rates for 2026 to 2027</h2>
<div class="scroll" tabindex="0" role="region" aria-label="Main rates"><table><thead><tr><th scope="col">Rate</th><th scope="col">Now</th><th scope="col">From April 2027</th></tr></thead><tbody>
<tr><th scope="row">Statutory Sick Pay, a week</th><td>£123.25</td><td>£127.55 (proposed)</td></tr>
<tr><th scope="row">Statutory Maternity Pay, a week</th><td>£194.32</td><td>£201.11 (proposed)</td></tr>
<tr><th scope="row">Minimum wage, 21 and over</th><td>£12.71</td><td>£13.21</td></tr>
<tr><th scope="row">Weekly limit for redundancy pay</th><td>£751</td><td>Not checked yet</td></tr></tbody></table></div>
<p>See <a href="/how-we-check/">how we check these figures</a>.</p></div>`,
}));

write('how-we-check', layout({
  slug: 'how-we-check', title: `How We Check Our Pay Figures | ${cfg.name}`,
  description: 'Where the rates in our UK pay calculators come from, how we test the sums, and what the results leave out.',
  schema: [crumb('how-we-check', 'How we check the figures')],
  main: `<article class="copy"><h1>How we check the figures</h1>
<p class="lead">Pay rules change every April. This is how we keep the calculators right.</p>
<h2>Where the figures come from</h2><p>Rates and rules come from GOV.UK. NHS rules come from the NHS terms and conditions of service handbook, published by NHS Employers. Each calculator lists the exact pages it uses. The last full check was on ${day(cfg.checked)}.</p>
<h2>How we test the sums</h2><p>GOV.UK publishes the code of its own calculators. We run our redundancy, holiday and maternity sums against its test cases, and our sick pay sums against its published daily tables. The site is not published if a test fails.</p>
<p>The NHS calculators are tested against the handbook’s rules and the worked example that NHS Employers publishes.</p>
<h2>Proposed rates</h2><p>Some April 2027 rates are government proposals. We mark them as proposed until they are final.</p>
<h2>What the results leave out</h2><p>The results are before tax. They show the legal minimum, not extra pay in your contract. They cannot decide a dispute. If your employer’s figure is different, ask them to show how they worked it out.</p></article>`,
}));

write('privacy', layout({
  slug: 'privacy', title: `Privacy | ${cfg.name}`,
  description: 'What this site does with your information. Calculator details stay on your device and are not sent to us.',
  schema: [crumb('privacy', 'Privacy')],
  main: `<article class="copy"><h1>Privacy</h1>
<p class="lead">What you type into a calculator stays on your device. It is not sent to us or saved.</p>
<h2>Cookies and adverts</h2><p>This site does not set cookies, show adverts or use visitor tracking. If that changes, we will update this page first and ask for your consent where the law requires it.</p>
${cfg.contactEmail ? '<h2>If you email us</h2><p>We receive your email address and whatever you write. Please leave out personal details we do not need, such as your National Insurance number.</p>\n' : ''}<h2>Server records</h2><p>The company that hosts this site may keep short technical records, such as IP addresses, to deliver pages and stop abuse.</p>
<h2>Links to other sites</h2><p>Our source links go to other sites, which have their own privacy rules.</p></article>`,
}));

if (cfg.contactEmail) write('contact', layout({
  slug: 'contact', title: `Contact | ${cfg.name}`, description: 'Tell us about a wrong figure or a problem with one of our UK pay calculators.',
  schema: [crumb('contact', 'Contact')],
  main: `<article class="copy"><h1>Contact</h1><p class="lead">Found a wrong figure? Tell us which calculator you used and what you entered. Please leave out personal details.</p><p><a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a></p></article>`,
}));

writeFileSync(`${out}/404.html`, layout({ slug: '404', noindex: true, title: `Page not found | ${cfg.name}`, description: 'This page does not exist.', main: `<h1>Page not found</h1><p class="lead">The page may have moved. Pick a calculator from the menu, or go to the <a href="/">home page</a>.</p>` }));

const slugs = ['', ...pages.map((p) => p.slug), ...infoLinks.map(([s]) => s)];
writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${slugs.map((s) => `<url><loc>${url(s)}</loc><lastmod>${cfg.checked}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(`${out}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);
writeFileSync(`${out}/_headers`, `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/assets/app.*\n  Cache-Control: public, max-age=31536000, immutable\n`);

console.log(`Built ${slugs.length} pages into dist/`);
if (!live) console.log('PREVIEW ONLY: baseUrl is empty in site.config.json, so every page is marked noindex.');
// Google Search Console checks this file from time to time, so keep it in place.
if (cfg.googleVerification) writeFileSync(`${out}/${cfg.googleVerification}`, `google-site-verification: ${cfg.googleVerification}`);

// Apache and LiteSpeed hosts (Namecheap shared hosting) read .htaccess; _headers is for Cloudflare and Netlify.
const host = new URL(cfg.baseUrl).host;
writeFileSync(`${out}/.htaccess`, `ErrorDocument 404 /404.html
Options -Indexes

RewriteEngine On
RewriteCond %{REQUEST_URI} !^/\\.well-known/
RewriteCond %{HTTPS} !=on [OR]
RewriteCond %{HTTP_HOST} ^www\\. [NC]
RewriteRule ^ https://${host}%{REQUEST_URI} [R=301,L]

<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
  <FilesMatch "^app\\..*\\.js$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>
`);
if (!cfg.contactEmail) console.log('No contactEmail set, so there is no contact page. Add one before applying to AdSense.');
