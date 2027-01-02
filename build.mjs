import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pages } from './src/pages.mjs';
import { calculators, day, gbp } from './src/ui.js';
import { nhsPay, NHS_PAY } from './src/calc.js';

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
for (const f of ['og.png', 'icon.svg', 'icon-180.png']) copyFileSync('src/' + f, `${out}/assets/${f}`);
copyFileSync('src/favicon.ico', `${out}/favicon.ico`);
const shareImage = (slug) => (existsSync(`src/og/${slug}.png`) ? `og-${slug}.png` : 'og.png');
for (const p of pages) if (existsSync(`src/og/${p.slug}.png`)) copyFileSync(`src/og/${p.slug}.png`, `${out}/assets/og-${p.slug}.png`);

const url = (slug) => `${base}/${slug ? slug + '/' : ''}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const infoLinks = [['about', 'About PaySums'], ['how-we-check', 'How we check the figures'], ['privacy', 'Privacy'], ...(cfg.contactEmail ? [['contact', 'Contact']] : [])];

// Line icons, drawn for this site on a 24 unit grid.
const shapes = {
  case: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  sick: '<path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0zM12 9v8"/>',
  baby: '<path d="M4 11h16a8 8 0 0 1-16 0zM12 11V4a8 8 0 0 1 8 7M4 11 2.5 7.5"/><circle cx="8" cy="20.5" r="1"/><circle cx="16" cy="20.5" r="1"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  calendar: '<path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5V7M15.5 3.5V7M9 15.2l2 2 4-4"/>',
  swap: '<path d="M4 8.5h15M15 4.5l4 4-4 4M20 15.5H5M9 11.5l-4 4 4 4"/>',
  pot: '<path d="M4 12h16l-1.6 8H5.6zM12 12V3M8.5 6.5 12 3l3.5 3.5"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5c2.2.8 3.5 2.8 3.5 5.5"/>',
  car: '<path d="M4 16.5v-4l2-5.5h12l2 5.5v4zM4 12.5h16M6 16.5V19M18 16.5V19M7.5 14.5h1M15.5 14.5h1"/>',
  wallet: '<path d="M4 7.5h16v12H4zM4 7.5 16 4v3.5M20 11.5h-4.5a2 2 0 0 0 0 4H20"/>',
  tick: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7L16 9.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  lock: '<path d="M5 10.5h14v9.5H5zM8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20"/>',
  mail: '<path d="M3.5 6h17v12.5h-17zM4 6.5l8 6.5 8-6.5"/>',
};
const icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${shapes[name]}</svg>`;
const pageIcon = {
  'redundancy-pay-calculator': 'case', 'pro-rata-salary-calculator': 'clock', 'statutory-sick-pay-calculator': 'sick', 'maternity-pay-calculator': 'baby',
  'holiday-entitlement-calculator': 'sun', 'salary-sacrifice-calculator': 'swap', 'pension-contribution-calculator': 'pot', 'car-salary-sacrifice-calculator': 'car', 'employer-cost-calculator': 'people', 'nhs-pay-calculator': 'wallet', 'nhs-band-5-pay': 'wallet', 'nhs-band-6-pay': 'wallet', 'nhs-band-7-pay': 'wallet', 'nhs-band-8a-pay': 'wallet', 'nhs-annual-leave-calculator': 'calendar', 'nhs-sick-pay-calculator': 'sick', 'nhs-redundancy-calculator': 'case', 'nhs-maternity-pay-calculator': 'baby', 'nhs-car-salary-sacrifice-calculator': 'car',
};
const nhs = pages.filter((p) => p.slug.startsWith('nhs-'));
const general = pages.filter((p) => !nhs.includes(p));
const logo = readFileSync('src/icon.svg', 'utf8').trim().replace('<svg ', '<svg aria-hidden="true" ');
const wordmark = readFileSync('src/wordmark.svg', 'utf8').trim().replace('<svg ', '<svg aria-hidden="true" ');
const brand = `<a class="brand" href="/" aria-label="${cfg.name} home">${logo}${wordmark}</a>`;
const cards = (list, cls = '') => `<ul class="cards${cls}">${list.map((p) => `<li><a href="/${p.slug}/">${icon(pageIcon[p.slug])}<b>${p.h1}</b><span>${p.summary}</span></a></li>`).join('')}</ul>`;
const menu = (label, list, slug) => `<details class="menu" name="menu"><summary>${label}</summary><ul>${list.map((p) => `<li><a href="/${p.slug}/"${p.slug === slug ? ' aria-current="page"' : ''}>${icon(pageIcon[p.slug])}${p.h1}</a></li>`).join('')}</ul></details>`;
const closeMenus = `<script>addEventListener('click',e=>document.querySelectorAll('.menu[open]').forEach(m=>m.contains(e.target)||(m.open=false)));addEventListener('keydown',e=>{const m=e.key==='Escape'&&document.querySelector('.menu[open]');if(m){m.open=false;m.firstChild.focus()}})</script>`;
const footLinks = (title, links) => `<nav aria-label="${title}"><h2>${title}</h2><ul>${links.map(([s, t]) => `<li><a href="/${s}/">${t}</a></li>`).join('')}</ul></nav>`;
const checkedOn = (date) => `<p class="checked">${icon('tick')}Figures checked on ${day(date)}</p>`;
const head = (h1, lead, extra = '', cls = ' plain') => `<div class="head${cls}"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / ${h1}</nav>
<h1>${h1}</h1>
<p class="lead">${lead}</p>${extra}</div></div>`;
// Give each section heading an id so the "On this page" list can link to it.
function withContents(body) {
  const list = [];
  const html = body.replace(/<h2>(.*?)<\/h2>/g, (_, t) => {
    const id = 's-' + t.toLowerCase().replace(/<[^>]+>|&\w+;|’/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    list.push(`<li><a href="#${id}">${t}</a></li>`);
    return `<h2 id="${id}">${t}</h2>`;
  });
  return { html, toc: `<nav class="toc" aria-label="On this page"><p>On this page</p><ul>${list.join('')}</ul></nav>` };
}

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
<meta property="og:image" content="${base}/assets/${shareImage(slug)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2438e6">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<style>${css}</style>
${script ? `<script type="module" src="/assets/${js}"></script>\n` : ''}${schema.length ? `<script type="application/ld+json">${graph}</script>\n` : ''}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">${brand}<nav aria-label="Main">${menu('Calculators', general, slug)}${menu('NHS', nhs, slug)}<a href="/how-we-check/">How we check</a></nav></div></header>
<main id="main">
${main}
</main>
<footer class="foot"><div class="wrap"><div class="cols"><div>${brand}<p>Free UK pay and leave calculators. Your details stay on your device.</p></div>
${footLinks('Calculators', general.map((p) => [p.slug, p.h1]))}
${footLinks('For NHS staff', nhs.map((p) => [p.slug, p.h1]))}
${footLinks('About', infoLinks)}</div>
<p class="legal">${cfg.name} is independent. It is not part of the government or the NHS. Results are estimates, not legal or tax advice.</p></div></footer>
${closeMenus}
</body>
</html>
`;
}
const write = (slug, html) => {
  mkdirSync(`${out}/${slug}`, { recursive: true });
  writeFileSync(`${out}/${slug ? slug + '/' : ''}index.html`, html);
};
const site = { '@type': 'WebSite', '@id': `${url('')}#website`, name: cfg.name, url: url('') };
const publisher = { '@type': 'Organization', '@id': `${url('')}#organization`, name: cfg.name, url: url('') };
const author = { '@type': 'Person', '@id': `${url('about')}#author`, name: cfg.author, jobTitle: 'Web developer', url: url('about') };
const organization = { ...publisher, logo: `${base}/assets/icon-180.png`, description: 'Free UK pay and leave calculators, independent of the government and the NHS.', publishingPrinciples: url('how-we-check'), founder: { '@id': author['@id'] },
  ...(cfg.contactEmail ? { email: cfg.contactEmail, contactPoint: { '@type': 'ContactPoint', contactType: 'corrections', email: cfg.contactEmail, url: url('contact') } } : {}) };
// A page can carry its own date, so changing one page does not re-date the rest.
const infoChanged = { '': '2027-01-02', about: '2027-01-02', 'how-we-check': '2027-01-02' };
const changed = (slug) => pages.find((p) => p.slug === slug)?.updated || infoChanged[slug] || cfg.updated;
const byline = (slug) => `<p class="by">By <a href="/about/">${cfg.author}</a>. Page updated on <time datetime="${changed(slug)}">${day(changed(slug))}</time>. <a href="/how-we-check/">How we check</a></p>`;
const webPage = (slug, name) => ({ '@type': 'WebPage', '@id': url(slug), url: url(slug), name, inLanguage: 'en-GB', isPartOf: site, author, publisher, dateModified: changed(slug) });
const crumb = (slug, name) => ({ '@type': 'BreadcrumbList', itemListElement: [
  { '@type': 'ListItem', position: 1, name: 'Home', item: url('') },
  { '@type': 'ListItem', position: 2, name, item: url(slug) },
] });

for (const p of pages) {
  const result = calculators[p.calc](p.example);
  if (!result.html) throw new Error(`${p.slug}: the example is not valid: ${result.message}`);
  const text = withContents(`${p.body}
<h2>Sources</h2>
<ul>${p.sources.map(([href, t]) => `<li><a href="${href}">${t}</a></li>`).join('')}</ul>${cfg.contactEmail ? '\n<p>Found a mistake? <a href="/contact/">Tell us</a> and we will check it.</p>' : ''}`);
  write(p.slug, layout({
    ...p, script: true,
    schema: [
      { '@type': 'WebApplication', name: p.h1, url: url(p.slug), description: p.description, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', inLanguage: 'en-GB', isAccessibleForFree: true, image: `${base}/assets/${shareImage(p.slug)}`, publisher, mainEntityOfPage: { '@id': url(p.slug) }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' } },
      webPage(p.slug, p.title),
      organization,
      crumb(p.slug, p.h1),
    ],
    main: `${head(p.h1, p.lead, checkedOn(p.checked || cfg.checked) + byline(p.slug), '')}
<div class="wrap">
<div class="tool">
<form data-calc="${p.calc}" novalidate>
${p.form}
<button>${p.button}</button>
<p id="error" role="alert" hidden></p>
<noscript>This calculator needs JavaScript. The method and tables below work without it.</noscript>
</form>
<section class="slip" aria-label="Result"><p id="example">Example result. Enter your own details to change it.</p><div id="result" aria-live="polite">${result.html}</div></section>
</div>
<a class="peek" href="#result" hidden><span></span><b></b></a>
<div class="page"><article class="copy">
${text.html}
</article>
${text.toc}</div>
<div class="group-head"><h2>Related calculators</h2></div>
${cards(p.related.map((slug) => pages.find((o) => o.slug === slug)))}
</div>`,
  }));
}

// Home page: an example payslip, the range for each band, and the calculator search.
const slipPay = nhsPay({ band: '5' });
const bandRange = (band) => {
  const pay = NHS_PAY.england[band].map(([years]) => '£' + Math.round(nhsPay({ band, years }).takeHome / 12).toLocaleString('en-GB'));
  return `${pay[0]} to ${pay.at(-1)}`;
};
const words = {
  'redundancy-pay-calculator': 'laid off job loss notice', 'pro-rata-salary-calculator': 'part time term hours fte wage', 'statutory-sick-pay-calculator': 'ssp illness ill sickness',
  'maternity-pay-calculator': 'smp baby pregnant pregnancy parental', 'holiday-entitlement-calculator': 'annual leave days zero hours', 'salary-sacrifice-calculator': 'tax bike cycle pension take home',
  'pension-contribution-calculator': 'auto enrolment workplace', 'car-salary-sacrifice-calculator': 'ev electric lease company', 'employer-cost-calculator': 'staff hire national insurance ni business',
  'nhs-pay-calculator': 'nurse salary agenda for change take home wage tax', 'nhs-band-5-pay': 'nurse salary wage', 'nhs-band-6-pay': 'nurse sister midwife salary wage', 'nhs-band-7-pay': 'ward manager salary wage', 'nhs-band-8a-pay': 'matron 8 8b 8c 8d salary wage',
  'nhs-annual-leave-calculator': 'holiday days', 'nhs-sick-pay-calculator': 'sickness ill illness ssp absence half', 'nhs-redundancy-calculator': 'job loss', 'nhs-maternity-pay-calculator': 'baby pregnant smp omp', 'nhs-car-salary-sacrifice-calculator': 'scheme lease ev electric fleet',
};
const finder = `{const list=${JSON.stringify(pages.map((p) => [`/${p.slug}/`, p.h1, (p.h1 + ' ' + (words[p.slug] || '')).toLowerCase(), shapes[pageIcon[p.slug]]])).replace(/</g, '\\u003c')},box=document.getElementById('find'),hits=box.form.querySelector('.hits');
const look=()=>{const q=box.value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),found=list.filter(p=>q.every(w=>p[2].split(/[^a-z0-9]+/).some(t=>t.startsWith(w)))).slice(0,6);hits.hidden=!q.length;hits.innerHTML=found.length?'<ul>'+found.map(p=>'<li><a href="'+p[0]+'"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+p[3]+'</svg>'+p[1]+'</a></li>').join('')+'</ul>':'<p>No match. Try a shorter word, such as sick or leave.</p>'};
box.addEventListener('input',look);box.addEventListener('focus',look);
box.form.addEventListener('submit',e=>{e.preventDefault();look();const a=hits.querySelector('a');if(a&&!hits.hidden)a.click()});
addEventListener('click',e=>{if(!box.form.contains(e.target))hits.hidden=true});box.form.addEventListener('focusout',e=>{if(e.relatedTarget&&!box.form.contains(e.relatedTarget))hits.hidden=true});box.form.addEventListener('keydown',e=>{if(e.key==='Escape'){hits.hidden=true}})}`;

write('', layout({
  slug: '', title: `UK Pay and Leave Calculators 2026/27 | ${cfg.name}`,
  description: 'Free UK calculators for redundancy, holiday, sick pay, maternity pay, salary sacrifice, pensions and NHS take-home pay. Uses official rates.',
  schema: [
    { ...site, inLanguage: 'en-GB', publisher },
    organization,
  ],
  main: `<div class="hero"><div class="wrap"><div><h1>UK pay and leave calculators</h1>
<p class="lead">Free calculators for redundancy, holiday, part-time work, sickness, maternity leave and pensions in the UK, with separate ones for NHS staff.</p>
<form class="find" role="search" action="#calculators"><label for="find">What do you want to work out?</label><span class="box">${icon('search')}<input id="find" type="search" autocomplete="off" placeholder="Try sick pay, holiday or band 6"></span><div class="hits" role="status" hidden></div></form>
<ul class="quick">${[['nhs-pay-calculator', 'NHS pay'], ['redundancy-pay-calculator', 'Redundancy'], ['holiday-entitlement-calculator', 'Holiday'], ['pro-rata-salary-calculator', 'Part-time pay']].map(([s, t]) => `<li><a href="/${s}/">${t}</a></li>`).join('')}</ul></div>
<section class="payslip" aria-label="Example payslip"><p class="eg">Example payslip, starting pay</p><p class="who"><b>Newly qualified nurse</b><span>NHS band 5, England</span></p>
<dl>${[['Monthly pay', slipPay.gross], ['NHS pension', slipPay.pensionPaid, 'sun'], ['Income Tax', slipPay.tax, 'pink'], ['National Insurance', slipPay.ni, 'sky']].map(([t, n, c]) => `<div><dt>${c ? `<span class="dot" style="--c:var(--${c})"></span>` : ''}${t}</dt><dd>${c ? '−' : ''}${gbp(n / 12)}</dd></div>`).join('')}</dl>
<p class="net"><span>Take home</span><b>${gbp(slipPay.takeHome / 12)}</b></p>
<a href="/nhs-pay-calculator/">Work out your NHS pay</a></section></div></div>
<div class="wrap">
<div class="group-head" id="calculators"><h2>Pay and leave</h2><p>For most jobs in the UK.</p></div>
${cards(general)}
</div>
<div class="night" id="nhs"><div class="wrap"><div class="group-head"><h2>For NHS staff</h2><p>These use NHS terms, which are often better than the legal minimum.</p></div>
${cards(nhs.filter((p) => !p.slug.includes('-band-')), ' four')}
<h3>Take-home pay by band, full time in England</h3>
<ul class="bands">${nhs.filter((p) => p.slug.includes('-band-')).map((p) => { const n = p.slug.match(/band-(\w+)-/)[1]; return `<li><a href="/${p.slug}/"><strong aria-hidden="true">${n}</strong><span><b>${p.h1}</b>${bandRange(n)} a month</span></a></li>`; }).join('')}</ul></div></div>
<div class="wrap">
<div class="group-head"><h2>Rates for 2026 to 2027</h2><p>See <a href="/how-we-check/">how we check these figures</a>.</p></div>
<dl class="figures">${[
    ['Statutory Sick Pay, a week', '£123.25', '£127.55 proposed from April 2027'],
    ['Statutory Maternity Pay, a week', '£194.32', '£201.11 proposed from April 2027'],
    ['Minimum wage, 21 and over', '£12.71', '£13.21 from April 2027'],
    ['Weekly limit for redundancy pay', '£751', 'April 2027 limit not announced yet'],
  ].map(([t, now, next]) => `<div><dt>${t}</dt><dd>${now}</dd><dd>${next}</dd></div>`).join('')}</dl>
<section class="trust"><div class="group-head"><h2>Why you can check our sums</h2></div><div>
<div><h3>${icon('book')}Official sources</h3><p>Rates come from GOV.UK and the NHS staff handbook. Every calculator links to the pages it uses.</p></div>
<div><h3>${icon('tick')}Tested before publishing</h3><p>We test every calculator, against published examples where there are any. If a test fails, the change does not go live.</p></div>
<div><h3>${icon('lock')}Private</h3><p>No sign-up. The sums run in your browser, and what you type is not sent to us or saved. <a href="/about/">About ${cfg.name}</a></p></div></div></section>
</div>
<script>${finder}</script>`,
}));

write('how-we-check', layout({
  slug: 'how-we-check', title: `How We Check Our Pay Figures | ${cfg.name}`,
  description: 'Where the rates in our UK pay calculators come from, how we test the sums, and what the results leave out.',
  schema: [webPage('how-we-check', 'How we check the figures'), organization, crumb('how-we-check', 'How we check the figures')],
  main: `${head('How we check the figures', 'Pay rules change every April. This is how we keep the calculators right.')}<div class="wrap"><article class="copy solo">
<h2>Where the figures come from</h2><p>Rates and rules come from GOV.UK. NHS rules come from the NHS terms and conditions of service handbook, published by NHS Employers. Each calculator lists the exact pages it uses. The last full check was on ${day(cfg.checked)}.</p>
<h2>How we test the sums</h2><p>GOV.UK publishes the code of its own calculators. We run our <a href="/redundancy-pay-calculator/">redundancy</a>, <a href="/holiday-entitlement-calculator/">holiday</a> and <a href="/maternity-pay-calculator/">maternity</a> sums against its test cases, and our <a href="/statutory-sick-pay-calculator/">sick pay</a> sums against its published daily tables. The site is not published if a test fails.</p>
<p>The NHS calculators for <a href="/nhs-annual-leave-calculator/">annual leave</a>, <a href="/nhs-redundancy-calculator/">redundancy</a> and <a href="/nhs-maternity-pay-calculator/">maternity pay</a> are tested against the handbook’s rules. The redundancy one is also tested against the worked example that NHS Employers publishes. The <a href="/nhs-pay-calculator/">NHS pay calculator</a> is tested against the published hourly rates and London pay tables. We found no official worked example for <a href="/nhs-sick-pay-calculator/">NHS sick pay</a>, so it is tested against sums worked out by hand from the handbook’s rules.</p>
<p>Our <a href="/pension-contribution-calculator/">pension</a> sums are tested against the examples on GOV.UK. Our <a href="/pro-rata-salary-calculator/">pro rata</a> and <a href="/nhs-car-salary-sacrifice-calculator/">NHS car</a> sums are tested against figures worked out from the published rates and pay scales.</p>
<p>We did not find an official calculator to compare our <a href="/salary-sacrifice-calculator/">salary sacrifice</a>, <a href="/car-salary-sacrifice-calculator/">car</a> and <a href="/employer-cost-calculator/">employer cost</a> pages with. We test them against sums worked out from the published tax and National Insurance rates.</p>
<h2>When we update</h2><p>Most rates change in April, so that is when every calculator is updated. We also change a page when a rule or an NHS pay scale changes during the year. Each page shows when its figures were last checked and when the page was last changed.</p>
<h2>Corrections</h2><p>If we find a mistake that could change your result or what you decide, we fix it and list it here.</p>
<ul><li><strong>2 January 2027, <a href="/pension-contribution-calculator/">pension contribution calculator</a>:</strong> the page said low earners in some workplace pensions get no tax relief. They may be able to get a payment from HMRC instead. We corrected the page and the note in the calculator.</li></ul>
${cfg.contactEmail ? '<p>To report a mistake, use the <a href="/contact/">contact page</a>.</p>\n' : ''}<h2>Proposed rates</h2><p>Some April 2027 rates are government proposals. We mark them as proposed until they are final.</p>
<h2>What the results leave out</h2><p>Most results are before tax, unless the page says take-home pay. They show the legal minimum, not extra pay in your contract. They cannot decide a dispute. If your employer’s figure is different, ask them to show how they worked it out.</p></article></div>`,
}));

write('about', layout({
  slug: 'about', title: `About ${cfg.name}: Who Runs It and Why`,
  description: `Who runs ${cfg.name}, how the site is paid for, where its figures come from, and what it cannot do for you.`,
  schema: [{ ...webPage('about', `About ${cfg.name}`), '@type': 'AboutPage', mainEntity: { '@id': publisher['@id'] } }, organization, crumb('about', `About ${cfg.name}`)],
  main: `${head(`About ${cfg.name}`, 'Free calculators that show what you should be paid, and how the sum was done.')}<div class="wrap"><article class="copy solo">
<h2>Why this site exists</h2><p>UK pay rules are public, but they are spread over many pages and change every year. ${cfg.name} puts one rule on each page, does the sum for you and links to the official page it came from, so you can check it yourself.</p>
<h2>Who runs it</h2><p>${cfg.name} is made and run by ${cfg.author}, an independent web developer. It is not part of the government, the NHS, a trade union or a payroll company. ${cfg.author} is not an accountant, solicitor or financial adviser. That is why every calculator links to its sources and is tested before it goes live.</p>
<h2>How we work</h2><ul><li>Rates and rules come from official pages, such as GOV.UK and NHS Employers.</li><li>Automatic tests run before every change. If one fails, the change is not published.</li><li>Each page shows when its figures were last checked.</li><li>We list <a href="/how-we-check/#s-corrections">corrections</a> in public.</li></ul>
<p>Read more about <a href="/how-we-check/">how we check the figures</a>.</p>
<h2>How it is paid for</h2><p>The site is free and you do not need an account. It has no adverts, and nobody pays us to link to them or to change a figure. If we add adverts later, we will say so here and on the <a href="/privacy/">privacy page</a>.</p>
<h2>What we cannot do</h2><p>Results are estimates. They cannot take account of everything in your contract, and they are not legal, tax or financial advice. For free help with a problem at work, contact <a href="https://www.acas.org.uk/contact">Acas</a>, or the <a href="https://www.lra.org.uk/">Labour Relations Agency</a> in Northern Ireland. For help with pensions, try <a href="https://www.moneyhelper.org.uk/">MoneyHelper</a>.</p>
${cfg.contactEmail ? '<h2>Contact</h2><p>Questions and corrections are welcome on the <a href="/contact/">contact page</a>.</p>' : ''}</article></div>`,
}));

write('privacy', layout({
  slug: 'privacy', title: `Privacy | ${cfg.name}`,
  description: 'What this site does with your information. Calculator details stay on your device and are not sent to us.',
  schema: [crumb('privacy', 'Privacy')],
  main: `${head('Privacy', 'What you type into a calculator stays on your device. It is not sent to us or saved.')}<div class="wrap"><article class="copy solo">
<h2>Cookies and adverts</h2><p>This site does not set cookies, show adverts or use visitor tracking. If that changes, we will update this page first and ask for your consent where the law requires it.</p>
${cfg.contactEmail ? '<h2>If you email us</h2><p>We receive your email address and whatever you write. Please leave out personal details we do not need, such as your National Insurance number.</p>\n' : ''}<h2>Server records</h2><p>The company that hosts this site may keep short technical records, such as IP addresses, to deliver pages and stop abuse.</p>
<h2>Links to other sites</h2><p>Our source links go to other sites, which have their own privacy rules.</p></article></div>`,
}));

if (cfg.contactEmail) write('contact', layout({
  slug: 'contact', title: `Contact | ${cfg.name}`, description: 'Tell us about a wrong figure or a problem with one of our UK pay calculators.',
  schema: [crumb('contact', 'Contact')],
  main: `${head('Contact', 'Found a wrong figure? Tell us which calculator you used and what you entered. Please leave out personal details.')}<div class="wrap"><article class="copy solo"><a class="mail" href="mailto:${esc(cfg.contactEmail)}">${icon('mail')}${esc(cfg.contactEmail)}</a></article></div>`,
}));

writeFileSync(`${out}/404.html`, layout({ slug: '404', noindex: true, title: `Page not found | ${cfg.name}`, description: 'This page does not exist.', main: `<div class="head plain"><div class="wrap"><h1>Page not found</h1><p class="lead">The page may have moved. Pick a calculator below, or go to the <a href="/">home page</a>.</p></div></div><div class="wrap"><div class="group-head"><h2>Calculators</h2></div>${cards(pages)}</div>` }));

const slugs = ['', ...pages.map((p) => p.slug), ...infoLinks.map(([s]) => s)];
writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${slugs.map((s) => `<url><loc>${url(s)}</loc><lastmod>${changed(s)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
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
RewriteCond %{THE_REQUEST} \\s/([^?\\s]*/)?index\\.html[?\\s]
RewriteRule ^(.*/)?index\\.html$ https://${host}/$1 [R=301,L]

<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
  <FilesMatch "^app\\..*\\.js$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>
`);
if (!cfg.contactEmail) console.log('No contactEmail set, so there is no contact page. Add one before applying to AdSense.');
