// Writes one HTML card per calculator, and home.html for src/og.png, to the folder given, for making src/og/<slug>.png at 1200 x 630.
// Usage: node tools/share-images.mjs <folder>, then screenshot each card's page in a browser.
import { readFileSync, writeFileSync } from 'node:fs';
import { pages } from '../src/pages.mjs';
const build = readFileSync('build.mjs', 'utf8');
const pick = (name) => Function('return ' + build.match(new RegExp(`const ${name} = (\\{[\\s\\S]*?\\n\\});`))[1])();
const shapes = pick('shapes'), pageIcon = pick('pageIcon'), logo = readFileSync('src/icon.svg', 'utf8'), wordmark = readFileSync('src/wordmark.svg', 'utf8');
const home = { slug: 'home', h1: 'UK pay and leave calculators', summary: 'Redundancy, holiday, sick pay, maternity, pensions and NHS pay.' };
for (const p of [home, ...pages]) writeFileSync(`${process.argv[2]}/${p.slug}.html`, `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;padding:64px 76px;background:#2438e6;color:#fff;font-family:"Segoe UI",Arial,sans-serif;display:flex;flex-direction:column;justify-content:space-between}
.top{display:flex;align-items:center;gap:20px}.top svg{height:64px}.top svg:first-child{width:76px;height:76px;border-radius:19px;box-shadow:0 0 0 4px #fff}.top svg+svg{width:236px}
.mid{display:flex;gap:48px;align-items:center}.mid>svg{flex:none;width:176px;height:176px;padding:36px;border-radius:44px;background:#d4ff3a;fill:none;stroke:#0d1233;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
h1{font-size:80px;line-height:1.04;letter-spacing:-.035em}p{margin-top:20px;font-size:33px;line-height:1.35}.foot{font-size:30px;font-weight:600;color:#d4ff3a}</style>
<div class="top">${logo}${wordmark}</div><div class="mid">${pageIcon[p.slug] ? `<svg viewBox="0 0 24 24">${shapes[pageIcon[p.slug]]}</svg>` : ''}<div><h1>${p.h1}</h1><p>${p.summary}</p></div></div><div class="foot">UK rates for 2026 to 2027</div>`);
