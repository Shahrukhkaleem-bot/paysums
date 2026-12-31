# UK pay calculators (site 1 of 3)

`npm run build` runs every test, then writes the site to `dist/`. `npm run serve` shows it at http://localhost:4173.

## Before launch
The domain is chosen: `https://paysums.co.uk` is set as `baseUrl`, so builds are ready for Google. For a private preview build, empty `baseUrl` and every page becomes `noindex`.
1. Buy the domain.
2. Add `contactEmail` in `site.config.json`, a public address for the site, not a personal one.
3. Build and upload `dist/`. Send `www` and `http` to `https://paysums.co.uk`.
4. Add the site to Google Search Console and Bing Webmaster Tools, and submit `/sitemap.xml`.
5. Before turning on AdSense, update the privacy page and add a consent tool for UK visitors.

## Updating the live site
Push to `main`. Every 5 minutes the Namecheap hosting looks for a new commit, runs the tests, builds, and copies the result to the `paysums.co.uk` folder. If a test fails, the live site does not change.
- The hosting runs its own copy of `server/deploy.sh`, at `~/paysums-deploy/deploy.sh`. After changing the script here, copy it there by hand.
- `~/paysums-deploy/deploy.log` lists every deploy, and `build.log` holds the last test and build output.
- A page dropped from the build stays on the server until it is deleted there by hand.
- By hand instead: `npm run build`, `python pack.py`, then upload and extract `paysums-upload.zip` in File Manager.

## Adding or changing a page
Set `updated` in `site.config.json` to today: it is the date Google sees in the sitemap. A new calculator needs an entry in `related` (`src/pages.mjs`), links from the text of two other pages, and a share image in `src/og/` (see `tools/share-images.mjs`). The tests check the last two.

## Every April
Update `RATES` and `TAX` in `src/calc.js`, the figures written in `src/pages.mjs` and `src/ui.js`, `checked` in `site.config.json`, and `checked` on the salary sacrifice, pension and employer cost pages. Student loan thresholds and the first year shown by `carSacrifice` and `salarySacrifice` (`CAR_YEARS` in `src/calc.js`) change too. Remove "proposed" once rates are final.
- Redundancy weekly limit from 6 April 2027: not found yet. Add it to the form and `RATES` when GOV.UK publishes it.
- NHS pay: `NHS_PAY`, `NHS_PENSION` and `HCAS` in `src/calc.js`, plus the text on the NHS pay page. Northern Ireland is still on its 2025 to 2026 scale: update it as soon as its 2026 to 2027 award is published. Scotland may get a small extra rise in March 2027.
- NHS band 5, 6 and 7 pages: the salary range in the description, last year's figures (`riseTable`) and the size of the rise in the text.
- NHS pay bands (tables on the NHS redundancy and maternity pages), `NHS` in `src/calc.js`, and the bank holiday paragraph on the NHS leave page.
- Sick pay £127.55 and maternity pay £201.11 are proposals: https://www.gov.uk/government/publications/benefit-and-pension-rates-2027-to-2028

## Next pages, in order
Notice period (low search volume). Salary sacrifice, pension contribution and employer cost are live.
