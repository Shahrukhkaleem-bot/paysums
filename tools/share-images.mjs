// Writes one HTML card per calculator to the folder given, for making src/og/<slug>.png at 1200 x 630.
// Usage: node tools/share-images.mjs <folder>, then screenshot each card's page in a browser.
import { readFileSync, writeFileSync } from 'node:fs';
import { pages } from '../src/pages.mjs';
const build = readFileSync('build.mjs', 'utf8');
const pick = (name) => Function('return ' + build.match(new RegExp(`const ${name} = (\\{[\\s\\S]*?\\n\\});`))[1])();
const shapes = pick('shapes'), pageIcon = pick('pageIcon'), logo = readFileSync('src/icon.svg', 'utf8');
for (const p of pages) writeFileSync(`${process.argv[2]}/${p.slug}.html`, `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;padding:72px 80px;background:#07382c;color:#fff;font-family:"Segoe UI",Arial,sans-serif;display:flex;flex-direction:column;justify-content:space-between}
.top{display:flex;align-items:center;gap:20px;font-size:40px;font-weight:700}.top svg{width:60px;height:60px;border-radius:10px}
.mid{display:flex;gap:48px;align-items:flex-start}.mid>svg{flex:none;width:150px;height:150px;padding:32px;border-radius:24px;background:#0a5f49;fill:none;stroke:#f4be3f;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
h1{font-size:76px;line-height:1.08;letter-spacing:-.02em}p{margin-top:22px;font-size:33px;line-height:1.35;color:#c3d9cf}.foot{font-size:30px;font-weight:600;color:#f4be3f}</style>
<div class="top">${logo}PaySums</div><div class="mid"><svg viewBox="0 0 24 24">${shapes[pageIcon[p.slug]]}</svg><div><h1>${p.h1}</h1><p>${p.summary}</p></div></div><div class="foot">UK rates for 2026 to 2027</div>`);
