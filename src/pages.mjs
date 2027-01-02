import { nhsCar, nhsSick, nhsSickUsed, RATES, redundancy, redundancyWeeks, proRata, ssp, maternity, holiday, nhsLeave, nhsRedundancy, nhsMaternity, salarySacrifice, pensionContribution, employerCost, carSacrifice, carRate, CAR_YEARS, TAX, incomeTax, employeeNi, nhsPay, nhsHourly, NHS_PAY, NHS_PENSION, HCAS, unsocialRate } from './calc.js';
import { gbp, gbp0, day } from './ui.js';

const GOV = 'https://www.gov.uk/';
const src = {
  redundancy: [GOV + 'redundancy-your-rights/redundancy-pay', 'Redundancy pay'],
  notice: [GOV + 'redundancy-your-rights/notice-periods', 'Redundancy notice periods'],
  rtax: [GOV + 'redundancy-your-rights/tax-and-national-insurance', 'Tax on redundancy pay'],
  holiday: [GOV + 'holiday-entitlement-rights/entitlement', 'Holiday entitlement'],
  wage: [GOV + 'national-minimum-wage-rates', 'Minimum wage rates'],
  ssp: [GOV + 'statutory-sick-pay', 'Statutory Sick Pay'],
  sspe: [GOV + 'guidance/statutory-sick-pay-manually-calculate-your-employees-payments', 'Working out sick pay by hand'],
  smp: [GOV + 'maternity-pay-leave', 'Maternity pay and leave'],
  smpe: [GOV + 'guidance/statutory-maternity-pay-manually-calculate-your-employees-payments', 'Working out maternity pay by hand'],
  rates: [GOV + 'guidance/rates-and-thresholds-for-employers-2026-to-2027', 'Rates and thresholds 2026 to 2027'],
  next: [GOV + 'government/publications/benefit-and-pension-rates-2027-to-2028', 'Proposed rates 2027 to 2028'],
  ni: ['https://github.com/alphagov/smart-answers/blob/main/config/smart_answers/rates/redundancy_pay_northern_ireland.yml', 'Northern Ireland weekly limits used by the GOV.UK calculator'],
};
Object.assign(src, {
  ptw: [GOV + 'part-time-worker-rights', 'Part-time workers’ rights'],
  holcalc: [GOV + 'holiday-entitlement-rights/calculate-leave-entitlement', 'How leave builds up'],
  holCarry: [GOV + 'holiday-entitlement-rights/calculate-leave-entitlement', 'Carrying leave into the next year'],
  holLeave: [GOV + 'holiday-entitlement-rights/taking-holiday-before-leaving-a-job', 'Holiday when you leave a job'],
  holpay: [GOV + 'holiday-entitlement-rights/holiday-pay', 'Holiday pay'],
  bank: [GOV + 'bank-holidays', 'Bank holiday dates'],
  ma: [GOV + 'maternity-allowance', 'Maternity Allowance'],
  nhs: ['https://www.nhsemployers.org/publications/tchandbook', 'NHS terms and conditions of service handbook'],
  nhsred: ['https://www.nhsemployers.org/articles/nhs-redundancy-arrangements', 'NHS Employers: redundancy arrangements'],
  scotLeave: ['https://www.publications.scot.nhs.uk/files/pcs2025-afc-06.pdf.pdf', 'NHS Scotland annual leave policy'],
  scotHours: ['https://www.publications.scot.nhs.uk/files/pcs-afc-2026-02.pdf', 'NHS Scotland 36-hour week'],
  walesLeave: ['https://heiw.nhs.wales/files/key-documents/policies/human-resources-policies/heiw-annual-leave-and-bank-holiday-policy-v1-pdf/', 'NHS Wales annual leave policy (HEIW)'],
});
const money = ['pay', 'salary', 'extras', 'earned', 'listPrice', 'other', 'monthly', 'own'];
Object.assign(src, {
  sac: [GOV + 'guidance/salary-sacrifice-and-the-effects-on-paye', 'Salary sacrifice for employers'],
  it: [GOV + 'income-tax-rates', 'Income Tax rates and Personal Allowances'],
  scotTax: [GOV + 'scottish-income-tax', 'Income Tax in Scotland'],
  sac2029: [GOV + 'government/publications/salary-sacrifice-reform-for-pension-contributions-effective-from-6-april-2029/salary-sacrifice-reform-for-pension-contributions', 'Salary sacrifice reform for pension contributions'],
  sacAct: ['https://www.legislation.gov.uk/ukpga/2026/15', 'National Insurance Contributions (Employer Pensions Contributions) Act 2026'],
  ev: [GOV + 'guidance/company-car-benefit-the-appropriate-percentage-480-appendix-2', 'Company car tax percentages'],
  evFuture: [GOV + 'government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances', 'Budget 2026: rates and allowances'],
  loan: [GOV + 'repaying-your-student-loan/what-you-pay', 'Student loan repayments'],
  wpen: [GOV + 'workplace-pensions/what-you-your-employer-and-the-government-pay', 'Workplace pensions: what you, your employer and the government pay'],
  annual: [GOV + 'tax-on-your-private-pension/annual-allowance', 'Annual allowance for pension saving'],
  leavePen: [GOV + 'workplace-pensions/changing-jobs-and-taking-leave', 'Workplace pensions when you take leave'],
  lowPen: [GOV + 'government/publications/low-earners-pension-payment/low-earners-pension-payment-what-you-need-to-know', 'Low earner’s pension payment'],
  ltdPen: [GOV + 'hmrc-internal-manuals/business-income-manual/bim46035', 'HMRC manual: company pension payments for directors'],
  aeBand: [GOV + 'government/publications/review-of-the-automatic-enrolment-earnings-trigger-and-qualifying-earnings-band-for-202627/review-of-the-automatic-enrolment-earnings-trigger-and-qualifying-earnings-band-for-202627', 'Automatic enrolment earnings limits 2026 to 2027'],
  aeBand27: [GOV + 'government/publications/review-of-the-automatic-enrolment-earnings-trigger-and-qualifying-earnings-band-for-2027-to-2028/review-of-the-automatic-enrolment-earnings-trigger-and-qualifying-earnings-band-for-2027-to-2028', 'Automatic enrolment earnings limits 2027 to 2028'],
  empAllow: [GOV + 'claim-employment-allowance', 'Employment Allowance'],
  levy: [GOV + 'guidance/pay-apprenticeship-levy', 'Apprenticeship Levy'],
  liab: [GOV + 'employers-liability-insurance', 'Employers’ liability insurance'],
  carTax: [GOV + 'tax-company-benefits/tax-on-company-cars', 'Tax on company cars'],
  opra: [GOV + 'hmrc-internal-manuals/employment-income-manual/eim44070', 'HMRC manual: cars and salary sacrifice'],
  listPrice: [GOV + 'hmrc-internal-manuals/employment-income-manual/eim24105', 'HMRC manual: what list price means'],
  eved: [GOV + 'government/publications/electric-vehicle-excise-duty-eved/electric-vehicle-excise-duty-eved', 'Electric Vehicle Excise Duty from April 2028'],
  nhsBuild: ['https://faq.nhsbsa.nhs.uk/knowledgebase/article/KA-29075/en-us', 'NHS Pensions: how a 2015 Scheme pension is worked out'],
  bmaSac: ['https://www.bma.org.uk/pay-and-contracts/pensions/tax/salary-sacrifice-schemes', 'BMA: salary sacrifice and your NHS pension'],
  trustCar: ['https://www.tewv.nhs.uk/content/uploads/2021/10/Non-Business-Use-Salary-Sacrifice-Scheme.pdf', 'Example of an NHS trust’s car scheme rules'],
  nmwSac: [GOV + 'guidance/calculating-the-minimum-wage/calculating-the-minimum-wage', 'Minimum wage and salary sacrifice'],
  nhsSac: ['https://faq.nhsbsa.nhs.uk/knowledgebase/article/KA-04372/en-us', 'NHS Pensions: what is salary sacrifice?'],
  nhsScale: ['https://www.nhsemployers.org/articles/pay-scales-202627', 'NHS Employers: pay scales for 2026/27'],
  careers: ['https://www.healthcareers.nhs.uk/working-health/working-nhs/nhs-pay-and-benefits/agenda-change-pay-rates', 'NHS Health Careers: pay and example jobs by band'],
  scotScale: ['https://www.publications.scot.nhs.uk/files/pcs2026-afc-01.pdf', 'NHS Scotland pay rates from 1 April 2026'],
  walesScale: ['https://www.nhs.wales/files/pc-resources/afc-w-02-2026-payroll-correction-band-3-pdf/', 'NHS Wales pay scales 2026/27'],
  niScale: ['https://nipsa.org.uk/images/attachments/2025-Attachments/afc-6-2025.pdf', 'Northern Ireland pay circular HSC (AfC) 06/2025'],
  niPolicy: ['https://www.health-ni.gov.uk/publications/workforce-policy-guidance-2026', 'Northern Ireland pay circulars issued in 2026'],
  nhsPen: ['https://www.nhsbsa.nhs.uk/member-hub/cost-being-scheme', 'NHS Pensions: what you pay'],
  scotPen: ['https://pensions.gov.scot/sites/default/files/2026-03/2026_03_-_NHS_Employee_contribution_tier_bandings_from_1_April_2026.pdf', 'NHS pension rates in Scotland'],
  niPen: ['https://hscpensions.hscni.net/hsc-pension-scheme/hsc-pension-members-section/membership-contributions-pay/', 'HSC pension rates in Northern Ireland'],
  scotBook: ['https://www.msg.scot.nhs.uk/pay/agenda-for-change/agenda-for-change-terms-and-conditions-handbook-master-scottish-copy', 'NHS Scotland copy of the handbook'],
  walesSick: ['https://www.gov.wales/implementation-non-pay-parts-2022-2024-collective-agreement-whc2024017-html', 'Welsh Government: unsocial hours pay after one week of sickness'],
  sspMan: [GOV + 'guidance/statutory-sick-pay-manually-calculate-your-employees-payments', 'HMRC: working out Statutory Sick Pay by hand'],
  childBen: [GOV + 'child-benefit-tax-charge', 'High Income Child Benefit Charge'],
  penRelief: [GOV + 'tax-on-your-private-pension/pension-tax-relief', 'Tax relief on pension payments'],
});
const num = (name, label, value, hint = '', extra = '') => {
  const input = `<input id="${name}" name="${name}" data-type="number" inputmode="decimal" autocomplete="off" value="${value}"${extra}>`;
  return `<div><label for="${name}">${label}${hint && `<span class="hint">${hint}</span>`}</label>${money.includes(name) ? `<span class="money">${input}</span>` : input}</div>`;
};
const date = (name, label, value, hint = '') =>
  `<div><label for="${name}">${label}${hint && `<span class="hint">${hint}</span>`}</label><input id="${name}" name="${name}" type="date" value="${value}"></div>`;
// Two or three short choices become a row of buttons; longer lists stay a drop-down.
const short = (options) => options.length < 4 && options.every(([, t]) => t.length <= (options.length === 2 ? 9 : 5));
const select = (name, label, options, chosen) => short(options)
  ? `<fieldset class="seg"><legend>${label}</legend><div>${options.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === chosen ? ' checked' : ''}>${t}</label>`).join('')}</div></fieldset>`
  : `<div><label for="${name}">${label}</label><select id="${name}" name="${name}">${options.map(([v, t]) => `<option value="${v}"${v === chosen ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
const workDays = (hint = '') => `<fieldset><legend>Days you normally work${hint && `<span class="hint">${hint}</span>`}</legend><div class="days">${[['Mon', 1], ['Tue', 2], ['Wed', 3], ['Thu', 4], ['Fri', 5], ['Sat', 6], ['Sun', 0]].map(([t, v]) => `<label><input type="checkbox" name="pattern" value="${v}"${v >= 1 && v <= 5 ? ' checked' : ''}> ${t}</label>`).join('')}</div></fieldset>`;
const period = (chosen) => select('period', 'That pay is per', [['week', 'Week'], ['month', 'Month'], ['year', 'Year']], chosen);
const table = (caption, head, rows, cls = '') =>
  `<div class="scroll" tabindex="0" role="region" aria-label="${caption}"><table${cls && ` class="${cls}"`}><caption>${caption}</caption><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;

const exRed = redundancy({ age: 45, years: 10, pay: 600 });
const exPro = proRata({ salary: 30000, fullHours: 37.5, hours: 22.5, days: 3 });
const home = (pay) => pay - incomeTax(pay) - employeeNi(pay);
const exTerm = proRata({ salary: 26000, fullHours: 37, hours: 37, weeks: 44, days: 5 });
const exSmp = maternity({ due: '2027-06-16', start: '2027-05-31', pay: 520 });
const month = (weekly) => gbp((weekly * 52) / 12);
const exSac = salarySacrifice({ salary: 35000, amount: 5, unit: 'percent' });
const exCar = salarySacrifice({ salary: 50000, amount: 500, unit: 'month', type: 'car', listPrice: 35000 });
const exEv = carSacrifice({ salary: 40000, monthly: 450, listPrice: 32000 });
const exPlug = carSacrifice({ salary: 40000, monthly: 450, listPrice: 40000, type: 'plugin', range: 50 });
const ex100 = salarySacrifice({ salary: 110000, amount: 10000 });
const exPen = pensionContribution({ salary: 30000, employee: 5, employer: 3 });
const ex40 = pensionContribution({ salary: 60000, employee: 5, employer: 3, basis: 'all', method: 'source' });
const exNhs = nhsPay({ band: '5' });
const NHS_BANDS = ['2', '3', '4', '5', '6', '7', '8a', '8b', '8c', '8d', '9'];
const bandTable = (name, nation) => table(`Full-time basic pay a year: ${name}`, ['Band', 'Start', 'Middle', 'Top', 'Hourly rate'], NHS_BANDS.map((b) => {
  const s = NHS_PAY[nation][b].map(([, pay]) => pay);
  const rates = [...new Set([s[0], s.at(-1)].map((pay) => gbp(nhsHourly(pay, nation))))];
  return ['Band ' + b, gbp0(s[0]), s[2] ? gbp0(s[1]) : '–', gbp0(s.at(-1)), rates.join(' to ')];
}));
const nhsForm = (band) => `<div class="pair">${select('nation', 'Where you work', [['england', 'England'], ['scotland', 'Scotland'], ['wales', 'Wales'], ['ni', 'Northern Ireland']], 'england')}${select('band', 'Pay band', NHS_BANDS.map((b) => [b, 'Band ' + b]), band)}</div>
<div class="pair">${select('years', 'Full years in this band', [['0', 'Under 2'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5 or more']], '0')}${select('time', 'Working hours', [['full', 'Full time'], ['part', 'Part time']], 'full')}</div>
<div data-when="time:part" hidden>${num('hours', 'Contracted hours a week', 30)}</div>
<div data-when="nation:england">${select('zone', 'London supplement', [['none', 'None'], ['inner', 'Inner London'], ['outer', 'Outer London'], ['fringe', 'Fringe']], 'none')}</div>
${select('extra', 'Do you work nights or weekends?', [['no', 'No'], ['yes', 'Yes']], 'no')}
<div class="pair" data-when="extra:yes" hidden>${num('nights', 'Night and Saturday hours a week', 0)}${num('sundays', 'Sunday and bank holiday hours a week', 0)}</div>
<div class="pair">${select('pension', 'In the NHS pension?', [['yes', 'Yes'], ['no', 'No']], 'yes')}${select('loan', 'Student loan', [['none', 'None'], ['1', 'Plan 1'], ['2', 'Plan 2'], ['4', 'Plan 4 (Scotland)'], ['5', 'Plan 5'], ['pg', 'Postgraduate']], 'none')}</div>`;
const whole = (n) => gbp0(Math.round(n));
const b6 = nhsPay({ band: '6', years: 5 }), a8 = nhsPay({ band: '8a' });
const NATIONS = [['England', 'england'], ['Scotland', 'scotland'], ['Wales', 'wales'], ['Northern Ireland', 'ni']];
// The three pay points of bands 5, 6 and 7, and the tables their pages share.
const points = (band, nation = 'england', more = {}) => NHS_PAY[nation][band].map(([years]) => nhsPay({ band, nation, years, ...more }));
const homeRange = (r) => `${whole(r[0].takeHome / 12)} to ${whole(r.at(-1).takeHome / 12)}`;
const pointsTable = (band, years) => table(`Band ${band} full time, England 2026 to 2027`, [`Years in band ${band}`, 'Salary', 'Hourly rate', 'Take home a month'], points(band).map((r, i) => [years[i], whole(r.salary), gbp(r.hourly), whole(r.takeHome / 12)]));
const deductionsTable = (band) => table('Monthly deductions, full time in England', ['Each month', 'Starting pay', 'Middle', 'Top'], [['Before deductions', 'gross'], ['NHS pension', 'pensionPaid'], ['Income Tax', 'tax'], ['National Insurance', 'ni'], ['Take home', 'takeHome']].map(([t, k]) => [t, ...points(band).map((r) => gbp(r[k] / 12))]));
const nationTable = (band, niLabel = 'Northern Ireland') => table(`Band ${band} full time, by nation`, ['Nation', 'Start', 'Middle', 'Top', 'Take home a month'], NATIONS.map(([t, nation]) => { const r = points(band, nation); return [nation === 'ni' ? niLabel : t, whole(r[0].salary), r[2] ? whole(r[1].salary) : '–', whole(r.at(-1).salary), homeRange(r)]; }));
const londonTable = (band) => table(`Band ${band} with the London supplement, 2026 to 2027`, ['Zone', 'Start', 'Middle', 'Top', 'Take home a month'], [['Inner London', 'inner'], ['Outer London', 'outer'], ['Fringe', 'fringe']].map(([t, zone]) => { const r = points(band, 'england', { zone }); return [t, ...r.map((x) => gbp0(Math.ceil(x.gross))), homeRange(r)]; }));
const partTimeTable = (band) => table(`Band ${band} part time, England 2026 to 2027`, ['Hours a week', 'Starting pay', 'Take home a month', 'Top pay', 'Take home a month'], [34.5, 30, 28, 22.5, 18.75, 15].map((hours) => { const [x, , z] = points(band, 'england', { hours }); return [hours, whole(x.gross), whole(x.takeHome / 12), whole(z.gross), whole(z.takeHome / 12)]; }));
const riseTable = (band, years, before) => table(`Band ${band} in England, before and after 1 April 2026`, [`Years in band ${band}`, '2025 to 2026', '2026 to 2027', 'Rise a year'], points(band).map((r, i) => [years[i], whole(before[i]), whole(r.salary), whole(r.salary - before[i])]));
const hourlyTable = (band) => table(`Band ${band} hourly rates in England`, ['Pay point', 'Basic', 'Nights and Saturdays', 'Sundays and public holidays', 'Overtime'], points(band).map((r, i) => [['Start', 'Middle', 'Top'][i], ...[1, 1.3, 1.6, 1.5].map((x) => gbp(r.hourly * x))]));
const hourlyNations = (band) => new Intl.ListFormat('en-GB').format(NATIONS.slice(1).map(([t, nation]) => { const r = points(band, nation); return `${gbp(r[0].hourly)} to ${gbp(r.at(-1).hourly)} in ${t}`; }));
const b5 = points('5'), s6 = points('6'), b7 = points('7'), p8 = points('8a'), sc8 = points('8a', 'scotland'), in8 = points('8a', 'england', { zone: 'inner' });
// Scottish Income Tax slice by slice, for pay after pension.
const scotSlices = (() => {
  const pay = points('8a', 'scotland').map((r) => r.gross - r.pensionPaid);
  let low = TAX.allowance;
  return [['Up to £12,570', '0%', 0, 0], ...TAX.bands.scotland.slice(0, 4).map(([top, rate]) => {
    const from = low, to = TAX.allowance + top;
    low = to;
    return [`${gbp0(from + 1)} to ${gbp0(to)}`, Math.round(rate * 100) + '%', ...pay.map((p) => Math.max(0, Math.min(p, to) - from) * rate)];
  })];
})();
const loanTable = table('Monthly student loan repayment on basic pay, full time in England', ['Loan', 'Band 5 start', 'Band 5 middle', 'Band 5 top'], [['Plan 1', '1'], ['Plan 2', '2'], ['Plan 4 (Scotland)', '4'], ['Plan 5', '5'], ['Postgraduate', 'pg']].map(([t, loan]) => [t, ...points('5', 'england', { loan }).map((x) => gbp(x.repay / 12))]));
const shift5 = nhsPay({ band: '5', nights: 9, sundays: 5 });
const keep30 = (band) => Math.round((points(band, 'england', { hours: 30 })[0].takeHome / points(band)[0].takeHome) * 100);
const exNhsCar = nhsCar({ band: '5', monthly: 400, listPrice: 30000 });
const room = (band, years, key) => { const n = nhsCar({ band, years, monthly: 1, listPrice: 1 })[key]; return n ? gbp0(n) : 'None'; };
const exCost = employerCost({ salary: 30000 });
const ex3 = employerCost({ salary: 30000, staff: 3, allowanceClaimed: true });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sick = (pay, n) => ssp({ start: '2026-06-01', end: '2026-06-07', pattern: [1, 2, 3, 4, 5].slice(0, n), pay });

const exSickPay = nhsPay({ band: '5', years: 2 });
const exSick = nhsSick({ years: 2, start: '2027-01-11', end: '2027-07-31', basic: exSickPay.basic });
const exSickUsed = nhsSick({ years: 5, start: '2027-01-11', end: '2027-01-11', basic: exSickPay.basic, usedFull: nhsSickUsed('2027-01-11', [{ from: '2025-12-01', to: '2026-01-31', paid: 'full' }]).full });

// Calculators shown at the end of each page, most useful first.
const related = {
  'redundancy-pay-calculator': ['nhs-redundancy-calculator', 'holiday-entitlement-calculator', 'statutory-sick-pay-calculator'],
  'pro-rata-salary-calculator': ['holiday-entitlement-calculator', 'pension-contribution-calculator', 'nhs-annual-leave-calculator'],
  'statutory-sick-pay-calculator': ['nhs-sick-pay-calculator', 'maternity-pay-calculator', 'holiday-entitlement-calculator'],
  'nhs-sick-pay-calculator': ['nhs-pay-calculator', 'statutory-sick-pay-calculator', 'nhs-annual-leave-calculator'],
  'maternity-pay-calculator': ['nhs-maternity-pay-calculator', 'statutory-sick-pay-calculator', 'holiday-entitlement-calculator'],
  'holiday-entitlement-calculator': ['pro-rata-salary-calculator', 'nhs-annual-leave-calculator', 'redundancy-pay-calculator'],
  'salary-sacrifice-calculator': ['car-salary-sacrifice-calculator', 'pension-contribution-calculator', 'employer-cost-calculator'],
  'car-salary-sacrifice-calculator': ['salary-sacrifice-calculator', 'nhs-car-salary-sacrifice-calculator', 'pension-contribution-calculator'],
  'pension-contribution-calculator': ['salary-sacrifice-calculator', 'employer-cost-calculator', 'pro-rata-salary-calculator'],
  'employer-cost-calculator': ['pension-contribution-calculator', 'salary-sacrifice-calculator', 'redundancy-pay-calculator'],
  'nhs-car-salary-sacrifice-calculator': ['nhs-pay-calculator', 'car-salary-sacrifice-calculator', 'nhs-maternity-pay-calculator'],
  'nhs-pay-calculator': ['nhs-band-5-pay', 'nhs-band-6-pay', 'nhs-band-7-pay'],
  'nhs-band-5-pay': ['nhs-band-6-pay', 'nhs-pay-calculator', 'nhs-annual-leave-calculator'],
  'nhs-band-6-pay': ['nhs-band-5-pay', 'nhs-band-7-pay', 'nhs-pay-calculator'],
  'nhs-band-7-pay': ['nhs-band-6-pay', 'nhs-pay-calculator', 'nhs-annual-leave-calculator'],
  'nhs-band-8a-pay': ['nhs-band-7-pay', 'nhs-pay-calculator', 'nhs-sick-pay-calculator'],
  'nhs-annual-leave-calculator': ['nhs-pay-calculator', 'nhs-maternity-pay-calculator', 'nhs-redundancy-calculator'],
  'nhs-redundancy-calculator': ['nhs-pay-calculator', 'nhs-annual-leave-calculator', 'redundancy-pay-calculator'],
  'nhs-maternity-pay-calculator': ['nhs-pay-calculator', 'nhs-annual-leave-calculator', 'maternity-pay-calculator'],
};
export const pages = [
  {
    slug: 'redundancy-pay-calculator',
    nav: 'Redundancy',
    title: 'Redundancy Calculator UK 2026/27: Statutory Pay',
    description: 'Work out your statutory redundancy pay and minimum notice for 2026/27. Uses the £751 weekly limit, with a full table by age and years of service.',
    h1: 'Redundancy calculator',
    summary: 'Statutory redundancy pay and minimum notice, from your age, service and weekly pay.',
    lead: 'Find out the least your employer must pay you if you are made redundant. You need 2 full years with the same employer.',
    calc: 'redundancy',
    example: { age: 45, years: 10, pay: 600, period: 'week', region: 'gb', ended: '2026' },
    form: `<div class="pair">${num('age', 'Your age when the job ends', 45)}${num('years', 'Full years in the job', 10)}</div>
<div class="pair">${num('pay', 'Pay before tax', 600)}${period('week')}</div>
${select('region', 'Where you work', [['gb', 'England, Scotland or Wales'], ['ni', 'Northern Ireland']], 'gb')}
${select('ended', 'Date you are made redundant', [['2026', '6 April 2026 to 5 April 2027'], ['2025', '6 April 2025 to 5 April 2026']], '2026')}`,
    button: 'Work out my redundancy pay',
    body: `<h2>How redundancy pay is worked out</h2>
<p>Each full year in the job earns you part of a week’s pay. The amount depends on how old you were in that year:</p>
<ul><li>under 22: half a week’s pay</li><li>22 to 40: one week’s pay</li><li>41 or older: one and a half weeks’ pay</li></ul>
<p>Three limits apply. Only your last 20 years count. Weekly pay above £751 is ignored. The most you can get is £22,530. In Northern Ireland the weekly limit is £783 and the most is £23,490.</p>
<p>Weekly pay means your average over the 12 weeks before you got your redundancy notice. The rules are the same in England, Scotland and Wales.</p>
<h3>Example</h3>
<p>Sam is 45, has worked for the same employer for 10 full years, and earns £600 a week. The 4 years since turning 41 count at one and a half weeks each. The other 6 count at one week each. That is ${exRed.weeks} weeks, so Sam gets ${exRed.weeks} × £600 = <strong>${gbp0(exRed.pay)}</strong>.</p>
<h2>How much redundancy pay will I get?</h2>
<p>These are the legal minimums for some common cases. Use the calculator for your own figure.</p>
${table('Statutory redundancy pay, 2026 to 2027', ['Weekly pay', 'Age 35, 5 years', 'Age 45, 10 years', 'Age 55, 20 years'], [300, 400, 500, 600, 700, 751].map((p) => [gbp0(p) + (p === 751 ? ' or more' : ''), ...[[35, 5], [45, 10], [55, 20]].map(([age, years]) => gbp0(redundancy({ age, years, pay: p }).pay))]))}
<h2>Redundancy pay table: weeks of pay by age and service</h2>
<p>Find your age on the left and your full years of service along the top. Multiply the number by your weekly pay, up to £751.</p>
${table('Weeks of statutory redundancy pay', ['Age', ...range(2, 20)], range(18, 61).map((a) => [a === 61 ? '61+' : a, ...range(2, 20).map((y) => (a - y < 15 ? '–' : redundancyWeeks(a, y)))]), 'dense')}
<h2>How much notice you should get</h2>
<p>Redundancy pay is separate from notice. By law you should get at least:</p>
<ul><li>1 week if you have worked there from 1 month to 2 years</li><li>1 week for each year if you have worked there from 2 to 12 years</li><li>12 weeks if you have worked there for 12 years or more</li></ul>
<p>Your contract may give you more, but it cannot give you less. The £751 limit does not apply to normal notice pay in this calculator: it uses your full weekly pay.</p>
<h2>Is redundancy pay taxed?</h2>
<p>Statutory redundancy pay under £30,000 is not taxed. Other money you get when you leave, such as unpaid wages and holiday pay, is treated differently and is usually taxed. To see how much holiday you are owed, use the <a href="/holiday-entitlement-calculator/">holiday entitlement calculator</a>. If your redundancy payment is more than £30,000, the part above £30,000 is taxed as income.</p>
<h2>Who pays redundancy pay?</h2>
<p>Your employer pays it. If your employer is insolvent and cannot pay, you can apply to the government’s Redundancy Payments Service instead.</p>
<h2>When you may not get it</h2>
<p>You can lose the right to statutory redundancy pay if your employer offers to keep you on, or if you turn down suitable other work without a good reason. Being dismissed for misconduct is not redundancy.</p>
<p>You have 6 months from the date your job ends to make a claim.</p>
<h2>Voluntary and enhanced redundancy</h2>
<p>This page shows the legal minimum. Many employers offer more, especially for voluntary redundancy. The civil service and local councils have their own schemes. NHS staff can use the <a href="/nhs-redundancy-calculator/">NHS redundancy calculator</a>, because the NHS pays a month’s pay for each year. Check your contract or staff handbook, then compare the offer with the figure above.</p>`,
    sources: ['redundancy', 'notice', 'rtax', 'ni'],
  },
  {
    slug: 'pro-rata-salary-calculator',
    nav: 'Pro rata salary',
    title: 'Pro Rata Calculator UK: Salary, Hours and Take-Home Pay',
    description: 'Work out a pro rata salary from your hours or days. See pay a year, month, week and hour, take-home pay for 2026/27 and your holiday days.',
    h1: 'Pro rata salary calculator',
    summary: 'Part-time or term-time pay from a full-time salary, with take-home pay.',
    lead: 'A job advert says “£30,000 pro rata”. Enter the hours to see what you would really be paid.',
    calc: 'proRata',
    updated: '2027-01-02',
    example: { salary: 30000, fullHours: 37.5, hours: 22.5, days: 3, weeks: 52, nation: 'uk' },
    form: `${num('salary', 'Full-time salary a year', 30000)}
<div class="pair">${num('fullHours', 'Full-time hours a week', 37.5)}${num('hours', 'Your hours a week', 22.5)}</div>
<div class="pair">${num('days', 'Days you work a week', 3)}${num('weeks', 'Paid weeks a year', 52)}</div>
<p class="hint">For term-time jobs, use the paid weeks in the contract, including paid holiday. Otherwise leave it at 52.</p>
${select('nation', 'Where you live', [['uk', 'England, Wales or NI'], ['scotland', 'Scotland']], 'uk')}`,
    button: 'Work out my pay',
    body: `<h2>How to work out pro rata salary</h2>
<p>Divide your weekly hours by the full-time weekly hours, then multiply by the full-time salary.</p>
<p><strong>Pro rata salary = full-time salary × your hours ÷ full-time hours</strong></p>
<ol><li>Find the full-time salary and full-time hours in the job advert or contract. Most full-time jobs are 35 to 40 hours a week, not counting unpaid breaks.</li>
<li>Divide your hours by the full-time hours. For 22.5 hours out of 37.5, that is 0.6, or 60%.</li>
<li>Multiply the full-time salary by that number. £30,000 × 0.6 = <strong>${gbp0(exPro.annual)}</strong> a year, or ${gbp0(exPro.monthly)} a month before tax.</li></ol>
<p>To get your pay for a shorter period:</p>
<ul><li>Month: pro rata salary ÷ 12</li><li>Week: pro rata salary ÷ 52</li><li>Hour: full-time salary ÷ 52 ÷ full-time weekly hours</li></ul>
<p>Some employers divide by 52.14 weeks rather than 52, so their figure can be slightly different.</p>
<h2>What does pro rata mean?</h2>
<p>Pro rata means “in proportion”. A pro rata salary is the part of a full-time salary that matches the hours you work. If an advert says “£30,000 pro rata” and you work half the full-time hours, you are paid £15,000. The hourly rate is the same as a full-time worker’s.</p>
<p>Part-time workers have a legal right to the same pay rate as full-time staff doing similar work, unless the employer has a good reason to treat them differently. Overtime is different: you may not get a higher rate until you have worked more than the normal full-time hours.</p>
<h2>Pro rata hours: salary by hours a week</h2>
<p>Use this table if full time is 37.5 hours. For any other full-time week, use the calculator.</p>
${table('Yearly pay before tax, based on a 37.5-hour full-time week', ['Hours a week', 'Share of full time', '£25,000', '£30,000', '£35,000'], [32, 30, 28, 25, 24, 22.5, 20, 18.75, 16, 15, 7.5].map((hours) => [hours, proRata({ salary: 30000, fullHours: 37.5, hours }).share + '%', ...[25000, 30000, 35000].map((salary) => whole(proRata({ salary, fullHours: 37.5, hours }).annual))]))}
<p>Your share of full time is also called FTE, or full-time equivalent. Working 60% of full-time hours is 0.6 FTE. To turn FTE into hours, multiply it by the full-time hours: 0.6 × 37.5 = 22.5 hours.</p>
<h2>Pro rata salary by days a week</h2>
${table('Yearly pay before tax, based on a 5-day full-time week', ['Full-time salary', '4 days', '3 days', '2.5 days', '2 days', '1 day'], [20000, 24000, 25000, 26000, 27000, 28000, 30000, 32000, 35000, 40000, 45000, 50000].map((s) => [gbp0(s), ...[4, 3, 2.5, 2, 1].map((d) => gbp0(proRata({ salary: s, fullHours: 5, hours: d }).annual))]))}
<p>This assumes every working day is the same length. If yours are not, use hours.</p>
<h2>Pro rata take-home pay</h2>
<p>You pay no Income Tax on the first £12,570 you earn. Part-time pay uses up less of the taxed part, so you keep more of each pound. On £30,000, going from 5 days to 3 cuts your pay by 40%, but your take-home pay falls by only ${Math.round((1 - home(18000) / home(30000)) * 100)}%.</p>
${table('Monthly take-home pay after tax and National Insurance, 2026 to 2027', ['Full-time salary', '5 days', '4 days', '3 days', '2.5 days', '2 days'], [25000, 28000, 30000, 35000, 40000, 50000].map((s) => [gbp0(s), ...[5, 4, 3, 2.5, 2].map((d) => whole(home(s * d / 5) / 12))]))}
<p>These figures are for England, Wales and Northern Ireland with the standard tax code, before pension or student loan payments. The calculator also covers Scotland. If you have a second job, that job is usually taxed from the first pound.</p>
<h2>Term-time only salary</h2>
<p>For a term-time job, multiply by the weeks you are paid for as well. That includes your paid holiday.</p>
<p><strong>Full-time salary × your hours ÷ full-time hours × paid weeks ÷ 52</strong></p>
<p>Example: a school job pays £26,000 for a full year at 37 hours a week. You work full hours but are paid for 44 weeks. £26,000 × 44 ÷ 52 = <strong>${gbp0(exTerm.annual)}</strong>. Many schools spread this over 12 equal months, which gives ${gbp(exTerm.monthly)} a month.</p>
<h2>Starting or leaving part way through a month</h2>
<p>You are paid for the part of the month you worked. Employers usually do this in one of two ways, and the answers differ a little. Your contract should say which one applies.</p>
<ul><li><strong>Calendar days:</strong> monthly pay × days employed ÷ days in the month</li><li><strong>Working days:</strong> monthly pay × days worked ÷ working days in the month</li></ul>
<p>Example: you earn £2,000 a month and start on Monday 14 June 2027. By calendar days you get £2,000 × 17 ÷ 30 = ${gbp(2000 * 17 / 30)}. By working days, Monday to Friday, you get £2,000 × 13 ÷ 22 = ${gbp(2000 * 13 / 22)}.</p>
<h2>Pro rata holiday and bank holidays</h2>
<p>People who work regular hours all year get at least 5.6 weeks of paid holiday. Multiply your days a week by 5.6. The legal minimum stops at 28 days, and employers can count bank holidays towards it.</p>
${table('Minimum paid holiday a year', ['Days worked a week', 'Holiday days'], [1, 2, 2.5, 3, 4, 5, 6].map((d) => [d, proRata({ salary: 1, fullHours: 1, hours: 1, days: d }).holidayDays]))}
<p>If full-time staff get more than the minimum, work out your share in the same way. For 25 days plus 8 bank holidays, someone on 3 days a week gets 33 × 3 ÷ 5 = 19.8 days in total.</p>
<p>If your hours change often, or you work only part of the year, holiday builds up at 12.07% of the hours you work. The <a href="/holiday-entitlement-calculator/">holiday entitlement calculator</a> covers this, and people who start or leave part way through the year.</p>
<h2>Pro rata pay in the NHS</h2>
<p>NHS pay is pro rata too, and full time is usually 37.5 hours. The <a href="/nhs-pay-calculator/">NHS pay calculator</a> has every band, and the <a href="/nhs-annual-leave-calculator/">NHS annual leave calculator</a> covers holiday.</p>
<h2>Pro rata pension and sick pay</h2>
<p>Your workplace pension is worked out on what you actually earn, not on the full-time salary. The <a href="/pension-contribution-calculator/">pension contribution calculator</a> shows what goes in each month.</p>
<p>Statutory Sick Pay is not cut in line with your hours. You get ${gbp(RATES.ssp[0].rate)} a week or 80% of your normal weekly earnings, whichever is lower. The <a href="/statutory-sick-pay-calculator/">sick pay calculator</a> works it out from the days you usually work.</p>
<h2>Check it against the minimum wage</h2>
<p>For people aged 21 and over the minimum is ${gbp(RATES.minimumWage21.april2026)} an hour. It goes up to ${gbp(RATES.minimumWage21.april2027)} on 1 April 2027. The calculator tells you if the salary looks lower than this.</p>`,
    sources: ['ptw', 'holiday', 'it', 'scotTax', 'rates', 'ssp', 'wage'],
  },
  {
    slug: 'statutory-sick-pay-calculator',
    updated: '2027-01-02',
    nav: 'Sick pay',
    title: 'SSP Calculator UK 2026/27: Statutory Sick Pay Rates',
    description: 'Work out Statutory Sick Pay under the rules that began in April 2026: paid from the first day, at £123.25 a week or 80% of your pay if that is lower.',
    h1: 'Statutory Sick Pay calculator',
    summary: 'Sick pay for the days you missed, under the April 2026 rules.',
    lead: 'Enter your dates and normal working days to see the sick pay you are due. It is now paid from the first full day you are off.',
    calc: 'ssp',
    example: { pay: 480, period: 'week', start: '2027-01-11', end: '2027-01-20', pattern: [1, 2, 3, 4, 5], daysAlreadyPaid: 0 },
    form: `<div class="pair">${num('pay', 'Average pay before tax', 480)}${period('week')}</div>
<div class="pair">${date('start', 'First day off sick', '2027-01-11')}${date('end', 'Last day off sick', '2027-01-20')}</div>
${workDays()}
${num('daysAlreadyPaid', 'Sick pay days already paid', 0, 'Only count earlier sickness that ended 8 weeks or less before this one.')}`,
    button: 'Work out my sick pay',
    body: `<h2>How much is Statutory Sick Pay?</h2>
<p>For 2026 to 2027, Statutory Sick Pay (SSP) is <strong>£123.25 a week</strong>, or 80% of your average weekly pay if that is lower. A full month at the flat rate is about ${month(123.25)}. The rate is the same in England, Scotland and Wales.</p>
${table('Statutory Sick Pay per day at the full rate', ['Days you work a week', 'Pay for each day off'], [5, 4, 3, 2, 1].map((n) => [n, gbp(sick(480, n).dailyRate)]))}
<h2>What changed in April 2026</h2>
<ul><li>Sick pay starts on the first full working day you miss. Before, the first 3 days were unpaid.</li><li>You no longer need to earn a minimum amount to qualify.</li><li>The rate is £123.25 a week, or 80% of your average weekly pay if that is lower.</li></ul>
<h2>How Statutory Sick Pay is worked out</h2>
<p>Take the weekly rate and divide it by the number of days you normally work in a week. That gives a daily rate. You are paid it for each normal working day you miss.</p>
<h3>Example</h3>
<p>You work Monday to Friday and earn £480 a week. 80% of that is £384, so the flat rate of £123.25 is lower and applies. Your daily rate is £24.65. If you miss 3 working days you get <strong>£73.95</strong>.</p>
<h3>Example: lower pay</h3>
<p>You work 2 days a week and earn £120. 80% of that is £96, which is lower than £123.25. Your daily rate is £48.</p>
${table('Sick pay for one full week off, 2026 to 2027', ['Weekly pay', 'Weekly rate', 'Daily rate, 5-day week', 'Daily rate, 3-day week'], [80, 100, 120, 140, 154, 200, 480].map((p) => [gbp0(p), gbp(sick(p, 5).weeklyRate), gbp(sick(p, 5).dailyRate), gbp(sick(p, 3).dailyRate)]))}
<p>Once you earn about £154.07 a week or more, you get the full flat rate.</p>
<h2>How long it lasts</h2>
<p>You can get Statutory Sick Pay for up to 28 weeks. Two periods of sickness that are 8 weeks or less apart are linked and count towards the same 28 weeks.</p>
<h2>Who pays it, and is it taxed?</h2>
<p>Your employer pays Statutory Sick Pay with your normal wages. Employers cannot normally claim it back from the government. They can work out their other staff costs with the <a href="/employer-cost-calculator/">employer cost calculator</a>. Tax and National Insurance are taken off in the usual way, but you may owe nothing if your total pay is low.</p>
<h2>Can you get it if you are self-employed?</h2>
<p>No. Statutory Sick Pay is only for employees, including some agency workers. If you are self-employed, you may be able to claim Universal Credit or Employment and Support Allowance.</p>
<h2>How to claim, and what your employer can ask for</h2>
<p>There is no claim to send to the government. Tell your employer you are ill. If they want it in writing, you can use form SC2.</p>
<p>You need a fit note only if you are off for more than 7 days in a row, counting weekends. Tell your employer by their deadline, or within 7 days if they have not set one. You can lose pay for days you report late.</p>
<h2>What happens in April 2027</h2>
<p>The government has proposed a flat rate of £127.55 a week for 2027 to 2028. The calculator uses it for sick days from 6 April 2027. We will update this page when the final rate is confirmed.</p>
<h2>Who cannot get it</h2>
<p>You cannot get Statutory Sick Pay while you get Statutory Maternity Pay, or once you have used the full 28 weeks. Your company may have its own sick pay scheme that pays more, so check your contract.</p>
<h2>Working for the NHS</h2>
<p>Most NHS staff get full pay and then half pay from their contract, with Statutory Sick Pay counted inside it. Use the <a href="/nhs-sick-pay-calculator/">NHS sick pay calculator</a> to see how long each part lasts.</p>`,
    sources: ['ssp', 'sspe', 'rates', 'next'],
  },
  {
    slug: 'maternity-pay-calculator',
    nav: 'Maternity pay',
    title: 'Maternity Pay Calculator UK 2026/27: SMP Week by Week',
    description: 'Work out Statutory Maternity Pay for all 39 weeks, plus your key leave dates. Includes the £194.32 rate and the £201.11 proposed for April 2027.',
    h1: 'Maternity pay calculator',
    summary: 'Statutory Maternity Pay for all 39 weeks, with your key leave dates.',
    lead: 'Enter your due date, leave date and pay to see your maternity pay week by week. It includes the rate proposed for April 2027.',
    calc: 'maternity',
    example: { due: '2027-06-16', start: '2027-05-31', pay: 520, period: 'week' },
    form: `<div class="pair">${date('due', 'Baby’s due date', '2027-06-16')}${date('start', 'First day of leave', '2027-05-31')}</div>
<div class="pair">${num('pay', 'Average pay before tax', 520)}${period('week')}</div>
<p class="hint">Use your average over the 8 weeks up to your last payday before the end of the 15th week before the baby is due.</p>`,
    button: 'Work out my maternity pay',
    body: `<h2>How much Statutory Maternity Pay is</h2>
<p>It is paid for up to 39 weeks:</p>
<ul><li>first 6 weeks: 90% of your average weekly pay before tax</li><li>next 33 weeks: £194.32 a week, or 90% of your average weekly pay if that is lower</li></ul>
<p>Do you work in the NHS? Use the <a href="/nhs-maternity-pay-calculator/">NHS maternity pay calculator</a>, because the NHS scheme pays more.</p>
<h3>Example</h3>
<p>Your average pay is £520 a week and your leave starts on ${day('2027-05-31')}. You get ${gbp0(exSmp.weeks[0].amount)} a week for 6 weeks. You then get £201.11 a week for 33 weeks, if the proposed April 2027 rate is confirmed. The total is <strong>${gbp0(exSmp.total)}</strong> before tax.</p>
<h2>How much is maternity pay per month?</h2>
<p>After the first 6 weeks, £194.32 a week works out at about ${month(194.32)} a month before tax. Your payslip can vary, because months have different numbers of weeks.</p>
<h2>Who pays maternity pay, and is it taxed?</h2>
<p>Your employer pays Statutory Maternity Pay in the same way as your wages. It can usually claim most of the cost back from the government. Tax and National Insurance are taken off as normal.</p>
<p>If you use <a href="/salary-sacrifice-calculator/">salary sacrifice</a>, your maternity pay is based on your lower salary, so it can be less.</p>
<h2>Maternity pay if you are self-employed</h2>
<p>Statutory Maternity Pay is only for employees. If you are self-employed you may get Maternity Allowance for up to 39 weeks. It is between £27 and £194.32 a week, depending on your National Insurance record.</p>
<h2>Maternity pay from April 2027</h2>
<p>These 2027 to 2028 figures are proposals published by the government. They are not final yet.</p>
${table('Statutory Maternity Pay rates', ['', '2026 to 2027', '2027 to 2028 (proposed)'], [['Weekly rate after 6 weeks', '£194.32', '£201.11'], ['Average weekly pay needed', '£129', '£133']])}
<p>If your leave crosses April, you get the new rate for the weeks after the change. You do not need to have started leave after that date.</p>
<h2>Who can get it</h2>
<p>You must have worked for your employer for at least 26 weeks up to and into the 15th week before the baby is due. Your average pay must also reach the weekly minimum. The calculator shows the latest date you could have started the job.</p>
<p>If you do not qualify, your employer must give you form SMP1. You may be able to claim Maternity Allowance instead.</p>
<h2>Maternity leave dates</h2>
<ul><li>You can take up to 52 weeks of leave, whatever you earn and however long you have worked there.</li><li>The earliest you can normally start is 11 weeks before the week your baby is due.</li><li>You must take at least 2 weeks after the birth, or 4 weeks if you work in a factory.</li><li>Leave starts the day after the birth if your baby comes early.</li></ul>
<h2>Total maternity pay by weekly wage</h2>
${table('Total for 39 weeks at the 2026 to 2027 rate, before tax', ['Average weekly pay', 'First 6 weeks', 'Next 33 weeks', 'Total'], [150, 200, 250, 300, 400, 500, 600, 700, 800, 1000].map((p) => { const r = maternity({ due: '2026-07-15', start: '2026-06-29', pay: p, rates: [{ from: '2026-04-05', rate: 194.32 }] }); return [gbp0(p), gbp(r.first6), gbp(r.last33), gbp(r.total)]; }))}
<p>Some employers pay more than this under their own scheme. Check your contract.</p>`,
    sources: ['smp', 'smpe', 'ma', 'rates', 'next'],
  },
  {
    slug: 'holiday-entitlement-calculator',
    nav: 'Holiday',
    title: 'Holiday Entitlement Calculator UK: Pro Rata Days, Hours',
    description: 'Work out your legal holiday in days and hours. Covers pro rata part-time holiday, starting or leaving mid-year, and 12.07% for zero hours.',
    h1: 'Holiday entitlement calculator',
    summary: 'Legal minimum holiday for full-time, part-time and zero-hours work.',
    lead: 'See the least paid holiday the law gives you. It works for a full year, part of a year, or hours that change.',
    calc: 'holiday',
    example: { type: 'regular', days: 3, hours: 22.5, year: 'full', yearStart: '2026-04-01', date: '2026-09-01', worked: 60, earned: 0 },
    form: `${select('type', 'Your working hours', [['regular', 'The same most weeks, all year'], ['irregular', 'They change, or I work part of the year']], 'regular')}
<div class="group" data-when="type:regular"><div class="pair">${num('days', 'Days you work a week', 3)}${num('hours', 'Hours you work a week', 22.5)}</div>
${select('year', 'This leave year', [['full', 'I work all of it'], ['start', 'I started part way through'], ['leave', 'I am leaving part way through']], 'full')}
<div class="pair" data-when="year:start,leave" hidden>${date('yearStart', 'Leave year starts', '2026-04-01')}${date('date', 'Date you start or leave', '2026-09-01')}</div></div>
<div class="group" data-when="type:irregular" hidden>${num('worked', 'Hours worked in the pay period', 60)}
${num('earned', 'Pay before tax for those hours', 0, 'Optional. Shows rolled-up holiday pay at 12.07%.')}</div>`,
    button: 'Work out my holiday',
    body: `<h2>How much holiday are you entitled to?</h2>
<p>Almost all workers in the UK get at least 5.6 weeks of paid holiday a year. If you work 5 days a week, that is <strong>28 days</strong>. This is the most the law requires, even if you work 6 or 7 days.</p>
<p>Multiply the days you work each week by 5.6:</p>
${table('Minimum holiday by days worked', ['Days a week', 'Days of holiday', 'Hours, at 7.5 hours a day'], [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6].map((d) => { const r = holiday({ days: d, hours: d * 7.5 }); return [d, r.days, r.hours]; }))}
<h2>Pro rata holiday entitlement for part-time workers</h2>
<p>Part-time workers get the same 5.6 weeks, which comes to fewer days. This is called pro rata holiday. If you work 3 days a week, you get 3 × 5.6 = 16.8 days. An employer can round this up but not down.</p>
<p><strong>Pro rata holiday = days you work a week × 5.6</strong></p>
<p>If full-time staff get more than the minimum, work out your share of that instead. For example, full-time staff get 33 days for a 5-day week. If you work 3 days, you get 33 × 3 ÷ 5 = 19.8 days.</p>
<p>If your working days are different lengths, count your holiday in hours. For example, 22.5 hours a week × 5.6 = 126 hours a year. To see your part-time pay as well, use the <a href="/pro-rata-salary-calculator/">pro rata salary calculator</a>.</p>
<h2>Do bank holidays count?</h2>
<p>They can. Your employer may include bank holidays in your 28 days, and does not have to give you those days off. Your contract should say which method it uses. “28 days including bank holidays” meets the legal minimum. “28 days plus bank holidays” is better than the minimum.</p>
<h3>Bank holidays if you work part time</h3>
<p>Many bank holidays fall on a Monday, so part-time staff who do not work Mondays can lose out. Many employers avoid this by giving everyone a pro rata share, whichever days they work. If full-time staff get 8 bank holidays and you work 3 days out of 5, your share is 8 × 3 ÷ 5 = 4.8 days.</p>
<h2>If you start a job part way through the year</h2>
<p>In your first year, holiday builds up by one twelfth each month. The total is rounded up to the next half day. For example, you work 5 days a week, the leave year starts on 1 April, and you join on 1 September. That leaves 7 months, so you get 28 × 7 ÷ 12, rounded up to <strong>${holiday({ days: 5, hours: 37.5, year: 'start', yearStart: '2026-04-01', date: '2026-09-01' }).days} days</strong>.</p>
<h2>Holiday entitlement when leaving a job</h2>
<p>Your holiday depends on how much of the leave year you worked. For example, you work 5 days a week, the leave year starts on 1 April, and your last day is 30 September. You get <strong>${holiday({ days: 5, hours: 37.5, year: 'leave', yearStart: '2026-04-01', date: '2026-09-30' }).days} days</strong> for that time. Your employer must pay you for any of them you have not taken.</p>
<h2>Zero hours, casual and term-time work: the 12.07% rule</h2>
<p>If your hours change, or you work only part of the year, you earn holiday at 12.07% of the hours you work. The result is rounded to the nearest hour. If you work 60 hours, you earn 7 hours of holiday.</p>
<p>The figure comes from 5.6 weeks of holiday ÷ 46.4 working weeks, which is 12.07%.</p>
<h3>Rolled-up holiday pay</h3>
<p>For irregular-hours and part-year workers, an employer can add 12.07% to each payslip instead of paying you when you take time off. On £500 of pay, that adds £60.35. Employers cannot do this for people with regular hours.</p>
<h2>What a week of holiday should pay</h2>
<p>If your hours and pay are fixed, a week off pays the same as a normal week. If they vary, your employer uses your average pay over the last 52 weeks in which you were paid.</p>
<h2>Carrying holiday over</h2>
<p>If you get 28 days, you can carry over up to 8 of them if your contract allows it. You can carry over more if you could not take your holiday because of sickness or family leave.</p>
<p>Work for the NHS? You get more than the legal minimum. Use the <a href="/nhs-annual-leave-calculator/">NHS annual leave calculator</a>.</p>`,
    sources: ['holiday', 'holcalc', 'holpay'],
  },
  {
    slug: 'salary-sacrifice-calculator',
    updated: '2027-01-02',
    nav: 'Salary sacrifice',
    checked: '2026-12-31',
    title: 'Salary Sacrifice Calculator UK 2026/27: Pension, Car, Bike',
    description: 'Pension salary sacrifice calculator: see the tax and National Insurance you save and your new take-home pay. Also for electric cars and bikes.',
    h1: 'Salary sacrifice calculator',
    summary: 'Tax and National Insurance saved on a pension, electric car or bike, and your new take-home pay.',
    lead: 'Find out how much tax and National Insurance you save, and what happens to your take-home pay. It works for pensions, electric cars and bikes.',
    calc: 'salarySacrifice',
    example: { type: 'pension', salary: 35000, amount: 5, unit: 'percent', listPrice: 35000, nation: 'uk', loan: 'none', share: '0', hours: 37.5 },
    form: `${select('type', 'What you get in return', [['pension', 'Money in my pension'], ['car', 'An electric car'], ['bike', 'A bike (cycle to work)']], 'pension')}
${num('salary', 'Yearly salary before tax', 35000)}
<div class="pair">${num('amount', 'Pay you give up', 5)}${select('unit', 'That is', [['percent', '% of salary'], ['month', '£ a month'], ['year', '£ a year']], 'percent')}</div>
<div data-when="type:car" hidden>${num('listPrice', 'Car’s list price (P11D value)', 35000, 'Your scheme can tell you this. It sets the tax on the car.')}</div>
<div class="pair">${select('nation', 'Where you live', [['uk', 'England, Wales or NI'], ['scotland', 'Scotland']], 'uk')}${num('hours', 'Hours you work a week', 37.5)}</div>
${select('loan', 'Student loan', [['none', 'None'], ['1', 'Plan 1'], ['2', 'Plan 2'], ['4', 'Plan 4'], ['5', 'Plan 5'], ['pg', 'Postgraduate loan']], 'none')}
<div data-when="type:pension">${select('share', 'Does your employer add its own saving to your pension?', [['0', 'No, or I do not know'], ['0.5', 'Yes, half of it'], ['1', 'Yes, all of it']], '0')}</div>`,
    button: 'Work out my saving',
    body: `<h2>What is salary sacrifice?</h2>
<p>You agree to a lower salary, and your employer gives you something else instead. Usually that is money in your pension, a car or a bike. You pay Income Tax and National Insurance on the lower salary, so you pay less of both.</p>
<p>It changes your contract, so your employer has to offer it and you have to agree. Some employers call it salary exchange or a SMART pension.</p>
<h2>How the saving is worked out</h2>
<p>For each £100 of pay you give up in 2026 to 2027, you save:</p>
${table('Saving on each £100 of pay given up', ['Your yearly salary', 'Income Tax', 'National Insurance', 'You save'], [['£12,571 to £50,270', '£20', '£8', '£28'], ['£50,271 to £100,000', '£40', '£2', '£42'], ['£100,001 to £125,140', '£60', '£2', '£62'], ['Over £125,140', '£45', '£2', '£47']])}
<p>These are for England, Wales and Northern Ireland. If the amount you give up crosses from one row into another, part of it is saved at each rate. The calculator does this for you.</p>
<h3>Example</h3>
<p>Priya earns £35,000 and gives up 5% of it, which is ${gbp0(exSac.given)} a year. Income Tax falls by ${gbp0(exSac.taxSaved)} and National Insurance by ${gbp0(exSac.niSaved)}. So ${gbp0(exSac.given)} goes into Priya’s pension, but take-home pay falls by only <strong>${gbp0(exSac.drop)}</strong> a year, or ${gbp0(exSac.drop / 12)} a month.</p>
<h2>Pension salary sacrifice: how much could you save?</h2>
<p>This table shows someone giving up 5% of their salary for their pension.</p>
${table('Giving up 5% of salary, 2026 to 2027', ['Salary', 'Into pension', 'You save', 'You save (Scotland)', 'Take-home falls by'], [25000, 30000, 35000, 40000, 50000, 60000, 80000, 110000].map((salary) => { const r = salarySacrifice({ salary, amount: 5, unit: 'percent' }); return [gbp0(salary), gbp0(r.given), gbp0(r.saved), gbp0(salarySacrifice({ salary, amount: 5, unit: 'percent', nation: 'scotland' }).saved), gbp0(r.drop)]; }))}
<p>The last column is for England, Wales and Northern Ireland.</p>
<h3>Salary sacrifice pension by percentage</h3>
${table('£35,000 salary, each month', ['You give up', 'Into your pension', 'You save', 'Take-home falls by'], [3, 5, 8, 10, 15, 20].map((amount) => { const r = salarySacrifice({ salary: 35000, amount, unit: 'percent' }); return [amount + '%', gbp(r.given / 12), gbp(r.saved / 12), gbp(r.drop / 12)]; }))}
<p>Money your employer pays in comes on top of this.</p>
<h3>Is it better than paying into a pension the normal way?</h3>
<p>You get Income Tax relief on pension payments either way. What salary sacrifice adds is the National Insurance saving. That is 8% of the pay you give up between £12,570 and £50,270, and 2% above that.</p>
<p>Your employer also saves 15% National Insurance. Some employers add part or all of that to your pension, so it is worth asking. To see what goes in each month under each method, use the <a href="/pension-contribution-calculator/">pension contribution calculator</a>.</p>
<h2>What your employer saves</h2>
<p>Your employer pays no National Insurance on the pay you give up. If it adds that saving to your pension, you get more without paying more.</p>
${table('Employer saving if you give up 5% of salary', ['Salary', 'You give up a year', 'Employer saves a year', 'Your pension if it is all passed on'], [25000, 35000, 50000, 80000].map((salary) => { const r = salarySacrifice({ salary, amount: 5, unit: 'percent', share: 1 }); return [gbp0(salary), gbp0(r.given), gbp(r.employerSaved), gbp(r.given + r.added)]; }))}
<h2>How much can you put in?</h2>
<p>There are two main limits. Your pay cannot drop below the minimum wage, and up to £60,000 a year can normally go into your pension, including what your employer pays. You may be able to use allowance left over from the last 3 years.</p>
<h2>Can you use it for the NHS pension?</h2>
<p>No. You cannot pay your NHS Pension contributions, or buy extra NHS pension, through salary sacrifice. You still get Income Tax relief on them. NHS staff can use it for a car, and the <a href="/nhs-car-salary-sacrifice-calculator/">NHS car salary sacrifice calculator</a> shows the cost on each band.</p>
<h2>Electric car salary sacrifice</h2>
<p>You give up pay to cover the cost of the car, and pay tax on having it. For a fully electric car in 2026 to 2027, 4% of the list price counts as income. That goes up each year.</p>
<p>For example, you earn £50,000, give up £500 a month, and choose a car with a list price of £35,000. The £500 a month costs you <strong>${gbp0(exCar.drop / 12)}</strong> a month.</p>
<p>For hybrids, petrol cars and the cost in later years, use the <a href="/car-salary-sacrifice-calculator/">car salary sacrifice calculator</a>.</p>
<h2>Cycle to work</h2>
<p>There is normally no tax to pay on a bike or safety equipment from a cycle to work scheme. You save Income Tax and National Insurance on all the pay you give up. Ask your employer what it costs to keep the bike at the end.</p>
<h2>Salary sacrifice changes in April 2029</h2>
<p>From 6 April 2029, only the first £2,000 a year you give up for your pension will be free of National Insurance. You and your employer will pay it on anything above that. This became law in April 2026.</p>
<ul><li>You will still save Income Tax on the full amount.</li><li>If you give up £2,000 a year or less, nothing changes.</li><li>Nothing changes before April 2029.</li></ul>
${table('Extra National Insurance a year from April 2029, at today’s rates', ['Salary', 'Giving up £3,000', 'Giving up £5,000', 'Giving up £10,000'], [35000, 45000, 60000, 80000].map((salary) => [gbp0(salary), ...[3000, 5000, 10000].map((amount) => gbp0(salarySacrifice({ salary, amount }).ni2029))]))}
<h2>If you earn over £100,000</h2>
<p>You lose £1 of your tax-free Personal Allowance for every £2 you earn over £100,000. Giving up pay between £100,000 and £125,140 gets that allowance back, so the saving is much bigger. For example, someone on £110,000 who gives up £10,000 saves <strong>${gbp0(ex100.saved)}</strong>.</p>
<p>A lower income can also reduce the Child Benefit charge, which starts at £60,000. The calculator does not include this.</p>
<h2>Disadvantages of salary sacrifice</h2>
<p>The main one is that your official salary goes down. That can affect other things that depend on it, so check these before you agree:</p>
<ul><li><strong>Minimum wage.</strong> Your pay cannot fall below it. This rules out salary sacrifice for many people on low pay.</li><li><strong>Maternity and sick pay.</strong> These depend on your average pay, so a lower salary can reduce them. Check with the <a href="/maternity-pay-calculator/">maternity pay calculator</a> or the <a href="/statutory-sick-pay-calculator/">sick pay calculator</a>.</li><li><strong>Redundancy pay and overtime.</strong> Ask which salary your employer uses, the old one or the new one.</li><li><strong>Mortgages.</strong> Some lenders look at the lower salary.</li><li><strong>State Pension.</strong> If your pay falls below £6,708 a year, you may stop building up a record for it.</li></ul>
<h2>What this calculator assumes</h2>
<p>It treats this job as your only income, with the standard Personal Allowance and the same pay all year. Your payslip can differ by a few pence. It does not take off pension payments you already make.</p>`,
    sources: ['sac', 'rates', 'it', 'scotTax', 'annual', 'nmwSac', 'nhsSac', 'sac2029', 'sacAct', 'ev', 'evFuture', 'loan', 'childBen', 'penRelief'],
  },
  {
    slug: 'car-salary-sacrifice-calculator',
    updated: '2027-01-02',
    nav: 'Car salary sacrifice',
    checked: '2026-12-31',
    title: 'Car Salary Sacrifice Calculator UK 2026/27: EV and Hybrid',
    description: 'Salary sacrifice car calculator: see the real monthly cost after tax, now and up to 2030. For electric, plug-in hybrid and petrol cars.',
    h1: 'Car salary sacrifice calculator',
    summary: 'The real monthly cost of an electric, hybrid or petrol car, now and up to 2030.',
    lead: 'Enter the figures from your quote to see what the car really costs you each month, and how that changes as car tax goes up.',
    calc: 'carSacrifice',
    example: { type: 'electric', monthly: 450, listPrice: 32000, range: 50, co2: 110, salary: 40000, nation: 'uk', hours: 37.5, own: 0 },
    form: `${select('type', 'Type of car', [['electric', 'Fully electric'], ['plugin', 'Plug-in hybrid'], ['other', 'Petrol or other hybrid']], 'electric')}
<div data-when="type:plugin" hidden>${num('range', 'Miles it can go on electric power', 50, 'Look for “electric range” on your quote.')}</div>
<div data-when="type:other" hidden>${num('co2', 'CO2 emissions (g/km)', 110)}</div>
${num('monthly', 'Pay you give up each month', 450, 'The amount before tax on your quote.')}
${num('listPrice', 'Car’s list price (P11D value)', 32000, 'The new price with VAT and extras, even if you got a discount.')}
${num('salary', 'Yearly salary before tax', 40000)}
<div class="pair">${select('nation', 'Where you live', [['uk', 'England, Wales or NI'], ['scotland', 'Scotland']], 'uk')}${num('hours', 'Hours you work a week', 37.5)}</div>
${num('own', 'Monthly cost if you got the car yourself', 0, 'Optional. Add insurance, servicing and tyres if the scheme includes them.')}`,
    button: 'Work out the monthly cost',
    body: `<h2>How does car salary sacrifice work?</h2>
<p>Your employer leases a car for you, and you accept a lower salary in return. You pay less Income Tax and National Insurance because your salary is lower. You then pay some tax for having the car, called company car tax or benefit in kind.</p>
<p>So the real cost is: <strong>pay you give up − tax and National Insurance saved + tax on the car</strong>.</p>
<h3>Example: an electric car</h3>
<p>Alex earns £40,000 and gives up £450 a month for an electric car with a list price of £32,000. Each month Alex saves ${gbp0(exEv.taxSaved / 12)} in Income Tax and ${gbp0(exEv.niSaved / 12)} in National Insurance. The tax on the car is ${gbp(exEv.years[0].carTax / 12)}. The car costs Alex <strong>${gbp(exEv.years[0].cost / 12)}</strong> a month, not £450.</p>
<h2>Salary sacrifice car examples</h2>
${table('Real monthly cost of an electric car, 2026 to 2027', ['Pay given up a month', 'List price', '£30,000 salary', '£40,000', '£60,000'], [[300, 25000], [400, 30000], [500, 35000], [600, 42000], [700, 50000]].map(([monthly, listPrice]) => ['£' + monthly, gbp0(listPrice), ...[30000, 40000, 60000].map((salary) => { const x = carSacrifice({ salary, monthly, listPrice }); return x.hourly < RATES.minimumWage21.april2026 ? 'Not allowed' : gbp(x.years[0].cost / 12); })]))}
<p>“Not allowed” means pay would drop below the minimum wage for someone aged 21 or over who works 37.5 hours a week. The list prices are examples, so use the figures on your own quote.</p>
<h2>How much pay can you give up?</h2>
<p>Your pay after the car must still be at least the minimum wage. That sets a limit, and the limit drops when the minimum wage goes up to ${gbp(RATES.minimumWage21.april2027)} in April 2027. Leave some room, or your scheme may turn you down.</p>
${table('Most you could give up each month, aged 21 or over on 37.5 hours a week', ['Salary', 'Until March 2027', 'From April 2027'], [27000, 28000, 30000, 32000, 35000, 40000].map((salary) => [gbp0(salary), ...[RATES.minimumWage21.april2026, RATES.minimumWage21.april2027].map((wage) => gbp0(Math.floor((salary - wage * 52 * 37.5) / 12)))]))}
<p>Other salary sacrifice, such as a pension, uses up the same room.</p>
<h2>Cost of a £450 a month electric car by salary</h2>
${table('Real monthly cost, electric car with a £32,000 list price', ['Salary', '2026 to 2027', '2028 to 2029', '2029 to 2030'], [35000, 40000, 50000, 60000, 80000, 110000].map((salary) => { const y = carSacrifice({ salary, monthly: 450, listPrice: 32000 }).years; return [gbp0(salary), gbp(y[0].cost / 12), gbp(y[2].cost / 12), gbp(y[3].cost / 12)]; }))}
<p>These are for England, Wales and Northern Ireland, if tax bands stay the same. The saving is bigger if you pay 40% tax.</p>
<h2>Company car tax rates up to 2030</h2>
<p>You are taxed on a percentage of the car’s list price. The percentage goes up over the years, so check every year of your lease and not just the first.</p>
${table('Percentage of the list price you are taxed on', ['Type of car', '2026/27', '2027/28', '2028/29', '2029/30', '2030/31'], [['Fully electric', { type: 'electric' }], ['Plug-in hybrid, 130+ electric miles', { type: 'plugin', range: 130 }], ['Plug-in hybrid, 70 to 129', { type: 'plugin', range: 70 }], ['Plug-in hybrid, 40 to 69', { type: 'plugin', range: 40 }], ['Plug-in hybrid, 30 to 39', { type: 'plugin', range: 30 }], ['Plug-in hybrid, under 30', { type: 'plugin', range: 29 }], ['Petrol, 100g/km CO2', { type: 'other', co2: 100 }], ['Petrol, 130g/km CO2', { type: 'other', co2: 130 }]].map(([name, car]) => [name, ...CAR_YEARS.map((y) => carRate(y, car) + '%')]))}
<p>To find your yearly tax, multiply the list price by the percentage, then by your tax rate. For a £32,000 electric car in 2026 to 2027, that is £32,000 × 4% × 20% = £256 a year.</p>
<h2>Plug-in hybrids get much dearer in April 2028</h2>
<p>From April 2028 all plug-in hybrids with CO2 of 50g/km or less are taxed at 18%, however far they can go on electric power. For example, a £40,000 car with 50 electric miles is taxed at 10% now. For someone who pays 20% tax, the tax goes from ${gbp0(exPlug.years[0].carTax / 12)} to ${gbp0(exPlug.years[2].carTax / 12)} a month.</p>
<h2>Petrol and other hybrid cars</h2>
<p>If CO2 is over 75g/km, you do not save Income Tax in the normal way. You are taxed on the car’s value or the pay you give up, whichever is higher. You still save National Insurance, but that is only 8% or 2%. This is why most schemes offer electric cars.</p>
<h2>Is car salary sacrifice worth it?</h2>
<p>Compare it with the full cost of getting the same car yourself. Many schemes include insurance, servicing and tyres, so add those to your own figure. The calculator shows the difference if you fill in the last box.</p>
<p>It is more likely to be worth it if you want a new electric car, pay 40% tax and expect to stay in your job. An older car that you buy yourself may still cost less overall.</p>
<h3>Advantages</h3>
<ul><li>You save Income Tax and National Insurance on the pay you give up.</li><li>Tax on electric cars is low, at 4% of the list price this year.</li><li>Many schemes include insurance, servicing and breakdown cover in one payment.</li></ul>
<h3>Disadvantages</h3>
<ul><li>You do not own the car, and leaving early can be expensive.</li><li>A lower salary can reduce your pension, maternity pay and how much you can borrow for a mortgage.</li><li>Car tax goes up every year until at least 2030.</li></ul>
<h2>Is a salary sacrifice car a company car?</h2>
<p>Yes, for tax. Your employer provides the car and HMRC taxes it in the same way. The tax is normally taken through your tax code, so your code will change after you get the car.</p>
<h2>What happens if you leave your job?</h2>
<p>The car goes back, because the lease is with your employer. You may have to pay an early return charge. Some schemes include cover for redundancy, long-term sickness or parental leave, but often not for the first few months. Ask for the charge in writing for each year of the lease.</p>
<h2>What to check before you sign</h2>
<ul><li><strong>Minimum wage.</strong> Your pay cannot fall below it after the car is taken off.</li><li><strong>Pension.</strong> Ask if your pension is worked out on your old or your new salary.</li><li><strong>Maternity and sick pay.</strong> A lower salary can reduce them. See the <a href="/maternity-pay-calculator/">maternity pay calculator</a>.</li><li><strong>Mileage and damage.</strong> Check the mileage limit and the charges when you hand the car back.</li><li><strong>Pay per mile.</strong> The government plans to charge 3p a mile for electric cars and 1.5p for plug-in hybrids from April 2028. For 8,000 miles in an electric car, that is £240 a year. Ask who pays it.</li></ul>
<h2>Car salary sacrifice in the NHS</h2>
<p>You usually get an NHS car through the scheme your trust or board has chosen. The tax works in the same way. The <a href="/nhs-car-salary-sacrifice-calculator/">NHS car salary sacrifice calculator</a> works it out from your band, including the pension you lose. The big difference is your pension: pay you give up does not count towards your NHS Pension. You pay less into it, and you build up less pension while you have the car.</p>
<p>If you have benefits in the older 1995 or 2008 sections, giving up pay in the years before you retire can have a bigger effect. Ask your payroll or pensions team before you sign.</p>
<h2>Can you keep the car at the end?</h2>
<p>Normally you hand it back. Some schemes offer to sell it to you, but you do not own it during the lease.</p>
<h2>What this calculator assumes</h2>
<p>It assumes you have the car for the whole tax year, pay nothing upfront, and this job is your only income. It does not cover diesel cars, which can be taxed at 4 percentage points more. Your quote may also deal with VAT or your employer’s savings in its own way.</p>
<p>For a pension or a bike, use the main <a href="/salary-sacrifice-calculator/">salary sacrifice calculator</a>.</p>`,
    sources: ['evFuture', 'ev', 'carTax', 'opra', 'listPrice', 'eved', 'sac', 'rates', 'it', 'scotTax', 'nhsSac'],
  },
  {
    slug: 'pension-contribution-calculator',
    updated: '2027-01-02',
    nav: 'Pension contributions',
    checked: '2026-12-31',
    title: 'Pension Contribution Calculator UK 2026/27 With Tax Relief',
    description: 'Work out your workplace pension contributions from your salary: what you pay, what your employer pays, your tax relief and your new take-home pay.',
    h1: 'Pension contribution calculator',
    summary: 'What you, your employer and tax relief pay into your workplace pension.',
    lead: 'See what goes into your workplace pension each month, who pays it, and how much your take-home pay falls.',
    calc: 'pension',
    example: { salary: 30000, employee: 5, employer: 3, basis: 'band', method: 'net', nation: 'uk' },
    form: `${num('salary', 'Yearly salary before tax', 30000)}
<div class="pair">${num('employee', 'You pay (%)', 5)}${num('employer', 'Employer pays (%)', 3)}</div>
<p class="hint">The legal minimum is 5% from you, including tax relief, and 3% from your employer.</p>
${select('basis', 'Which pay counts', [['band', '£6,240 to £50,270 (usual)'], ['all', 'All of my pay']], 'band')}
${select('method', 'How you get tax relief', [['net', 'Net pay (before tax)'], ['source', 'Relief at source (after tax)'], ['sacrifice', 'Salary sacrifice']], 'net')}
<p class="hint">Your payslip, employer or pension provider can tell you this.</p>
${select('nation', 'Where you live', [['uk', 'England, Wales or NI'], ['scotland', 'Scotland']], 'uk')}`,
    button: 'Work out my contributions',
    body: `<h2>How to calculate pension contributions</h2>
<ol><li>Find the pay that counts. In most schemes it is your salary minus £6,240, up to a salary of £50,270. Some schemes count all of your pay.</li>
<li>Multiply it by your percentage. This is your contribution.</li>
<li>Multiply it by your employer’s percentage and add the two together.</li></ol>
<p>Example: Sam earns £30,000. The pay that counts is £30,000 − £6,240 = ${gbp0(exPen.base)}. Sam’s 5% is ${gbp0(exPen.own)} a year, and the employer’s 3% is ${gbp0(exPen.company)}. Together that is <strong>${gbp0(exPen.total)}</strong> a year, or ${gbp(exPen.total / 12)} a month.</p>
<p>Sam’s contribution is taken before tax, so take-home pay falls by only ${gbp0(exPen.drop)} a year.</p>
<h2>Minimum pension contributions</h2>
<p>If your employer enrols you automatically, at least 8% of your qualifying earnings must go into your pension:</p>
${table('Minimum workplace pension contributions', ['Who pays', 'Share'], [['You, including tax relief', '5%'], ['Your employer', '3%'], ['Total', '8%']])}
<p>Many employers pay more than 3%. If yours does, you may be allowed to pay less than 5%, as long as the total is at least 8%.</p>
<h2>What are qualifying earnings?</h2>
<p>They are the part of your pay between £6,240 and £50,270 a year. These limits stay the same in 2027 to 2028. Overtime, bonuses, and sick or maternity pay all count.</p>
<h2>Pension contributions by salary</h2>
${table('Each month at the minimum 5% and 3%, on qualifying earnings', ['Salary', 'You, with tax relief', 'Employer', 'Total', 'Take-home falls by'], [15000, 20000, 25000, 30000, 35000, 40000, 50000, 60000].map((salary) => { const r = pensionContribution({ salary, employee: 5, employer: 3 }); return [gbp0(salary), gbp(r.own / 12), gbp(r.company / 12), gbp(r.total / 12), gbp(r.drop / 12)]; }))}
<p>The last column is for net pay schemes in England, Wales and Northern Ireland.</p>
<p>If you work part time, use your real pay and not the full-time salary. The <a href="/pro-rata-salary-calculator/">pro rata salary calculator</a> works it out.</p>
<h2>What if you pay in a higher percentage?</h2>
${table('£30,000 salary, paid on all of your pay, each month', ['You pay', 'Into your pension from you', 'Take-home falls by'], [3, 5, 6, 8, 10, 12, 15].map((employee) => { const x = pensionContribution({ salary: 30000, employee, employer: 3, basis: 'all' }); return [employee + '%', gbp(x.own / 12), gbp(x.drop / 12)]; }))}
<p>If you pay 20% tax, each £100 you put in costs you £80. If you pay 40% tax, it costs £60. Ask if your employer matches extra payments, because that is added on top.</p>
<h2>How pension tax relief works</h2>
<ul><li><strong>Net pay.</strong> Your contribution comes out of your pay before tax. You get all your tax relief straight away.</li><li><strong>Relief at source.</strong> Your contribution comes out after tax. You pay £80 and your pension provider adds £20.</li><li><strong>Salary sacrifice.</strong> You accept a lower salary and your employer pays the money in. You save National Insurance as well as tax.</li></ul>
<p>To compare them in more detail, use the <a href="/salary-sacrifice-calculator/">salary sacrifice calculator</a>.</p>
<h3>Higher-rate tax relief</h3>
<p>With relief at source, only 20% is added for you. You need to claim the rest from HMRC, either online or on your tax return. For example, on a £60,000 salary, paying in 5% of all your pay is ${gbp0(ex40.own)} a year. You can claim another <strong>${gbp0(ex40.claim)}</strong>.</p>
<h3>If you do not pay Income Tax</h3>
<p>With relief at source you still get the 20% added. With net pay there is no tax to save, so nothing is added at the time. For 2024 to 2025 onwards, HMRC makes a yearly <strong>low earner’s pension payment</strong> to make up for this. HMRC contacts you if you are due it.</p>
<h2>Who is enrolled automatically?</h2>
<p>Your employer must enrol you if you are aged from 22 up to State Pension age, earn at least £10,000 a year, and usually work in the UK. If you earn less, you can still ask to join.</p>
<p>You can opt out. If you do, you normally lose what your employer pays in.</p>
<h2>Maximum pension contributions</h2>
<p>You get tax relief on your own contributions up to 100% of what you earn in a year. There is also an annual allowance of £60,000, which includes what your employer pays. You may be able to use allowance left over from the last 3 years.</p>
<p>The allowance can be lower if you have already taken money from a pension pot, or if your income is over £200,000.</p>
<h2>NHS pension contributions</h2>
<p>The NHS Pension works differently. In England and Wales you pay from ${NHS_PENSION.england[0][1]}% to ${NHS_PENSION.england.at(-1)[1]}% of your pay, depending on how much you earn. Your pension is based on your pay and not on a pot of money. The <a href="/nhs-pay-calculator/">NHS pay calculator</a> shows the exact amount for every band.</p>
<h2>Pension contributions on maternity leave</h2>
<p>While you get maternity pay, you pay your percentage of that lower amount. Your employer still pays as if you were on your normal salary. If you are not being paid, your employer must keep paying in for the first 26 weeks. The <a href="/maternity-pay-calculator/">maternity pay calculator</a> shows your pay week by week.</p>
<h2>Limited company directors</h2>
<p>If you run a limited company, it can pay into your pension as your employer. HMRC normally allows this as a business cost, as long as your total pay package is reasonable for the work you do. The £60,000 allowance still applies. The 100% of earnings limit is only for money you pay in yourself.</p>
<h2>What this calculator assumes</h2>
<p>It treats this job as your only income and assumes the same pay all year. It is for schemes where you build up a pot of money. The NHS, teachers, civil service and councils have their own rates. It does not predict what your pension will be worth.</p>`,
    sources: ['wpen', 'aeBand', 'aeBand27', 'penRelief', 'annual', 'lowPen', 'leavePen', 'ltdPen', 'nhsPen', 'it', 'scotTax', 'rates'],
  },
  {
    slug: 'employer-cost-calculator',
    updated: '2027-01-02',
    nav: 'Employer cost',
    checked: '2026-12-31',
    title: 'Employer Cost Calculator UK 2026/27: NI and Pension',
    description: 'Work out what an employee really costs: salary, 15% employer National Insurance, pension and Employment Allowance. By year, month and hour.',
    h1: 'Employer cost calculator',
    summary: 'The full cost of an employee, with employer National Insurance and pension.',
    lead: 'Find out what an employee costs you on top of their salary, including employer National Insurance and pension.',
    calc: 'employerCost',
    example: { salary: 30000, staff: 1, hours: 37.5, pension: 3, basis: 'band', category: 'standard', claims: 'no', other: 0 },
    form: `${num('salary', 'Yearly salary before tax', 30000)}
<div class="pair">${num('staff', 'People on this salary', 1)}${num('hours', 'Hours each works a week', 37.5)}</div>
<div class="pair">${num('pension', 'Employer pension (%)', 3)}${select('basis', 'Pension is paid on', [['band', '£6,240 to £50,270'], ['all', 'All pay']], 'band')}</div>
${select('category', 'Type of employee', [['standard', 'Most employees'], ['reduced', 'Under 21, or an apprentice under 25']], 'standard')}
${select('claims', 'Do you claim Employment Allowance?', [['no', 'No, or it is already used up'], ['yes', 'Yes']], 'no')}
${num('other', 'Other yearly costs per person', 0, 'Optional, such as equipment, training or insurance.')}`,
    button: 'Work out the cost',
    body: `<h2>How much does an employee cost?</h2>
<p>You pay more than the salary. For most staff, the legal extras are employer National Insurance and a workplace pension.</p>
<h3>Example</h3>
<p>You hire someone on £30,000. Employer National Insurance is ${gbp0(exCost.ni)} and the minimum 3% pension is ${gbp0(exCost.pensionCost)}. The total is <strong>${gbp0(exCost.total)}</strong> a year, which is ${exCost.above}% more than the salary.</p>
<h2>Employer cost by salary</h2>
${table('Yearly cost of one employee, 2026 to 2027', ['Salary', 'Employer NI', 'Pension at 3%', 'Total cost', 'Cost a month'], [15000, 20000, 25000, 30000, 35000, 40000, 50000, 60000, 80000].map((salary) => { const r = employerCost({ salary }); return [gbp0(salary), gbp0(r.ni), gbp0(r.pensionCost), gbp0(r.total), gbp0(r.total / 12)]; }))}
<p>This does not take off Employment Allowance.</p>
<h2>Employer National Insurance in 2026 to 2027</h2>
<p>You pay 15% on everything an employee earns above £5,000 a year. That is £96 a week or £417 a month. There is no upper limit. The government has confirmed the same rate and threshold for 2027 to 2028.</p>
<p>To work it out yourself, take £5,000 off the salary and multiply by 0.15. For £30,000, that is £25,000 × 0.15 = £3,750.</p>
<h3>Staff under 21 and apprentices under 25</h3>
<p>You pay no employer National Insurance on their earnings up to £50,270 a year. Above that, you pay 15%. The apprentice must be on an approved apprenticeship. Lower rates can also apply to some armed forces veterans, and in Freeports and Investment Zones.</p>
<h2>Employment Allowance</h2>
<p>Most businesses and charities can take up to <strong>£10,500</strong> a year off their employer National Insurance bill. For example, with three people on £30,000, employer National Insurance would be ${gbp0(ex3.ni)}. After the allowance, you would pay ${gbp0(ex3.ni - ex3.relief)}.</p>
<p>You cannot claim if your company has one director who is the only employee you pay employer National Insurance for. Most public bodies cannot claim either.</p>
<h2>Workplace pension costs</h2>
<p>You must enrol staff who are aged from 22 up to State Pension age and earn at least £10,000 a year. The minimum you pay is 3% of their earnings between £6,240 and £50,270. To see what the employee pays, use the <a href="/pension-contribution-calculator/">pension contribution calculator</a>.</p>
<h2>Cost for each hour worked</h2>
<p>You pay for holiday as well as working time. The calculator takes 5.6 weeks of holiday off the year, then divides the total cost by the hours left. This helps when you set prices or compare an employee with a contractor.</p>
<p>Hiring someone part time? Work out the salary first with the <a href="/pro-rata-salary-calculator/">pro rata calculator</a>, then enter it here.</p>
<h2>Other costs to plan for</h2>
<ul><li>Sick pay, which you now pay from the first day. See the <a href="/statutory-sick-pay-calculator/">sick pay calculator</a>.</li><li>Employers’ liability insurance, which most employers must have.</li><li>Recruitment, equipment, software and training.</li><li>Apprenticeship Levy of 0.5%, if your yearly pay bill is over £3 million.</li><li>Redundancy pay after 2 years. See the <a href="/redundancy-pay-calculator/">redundancy calculator</a>.</li></ul>
<h2>Can salary sacrifice cut the cost?</h2>
<p>Yes. If staff swap part of their salary for pension payments, you do not pay the 15% on that part. From April 2029 this applies only to the first £2,000 a year for each person. See the <a href="/salary-sacrifice-calculator/">salary sacrifice calculator</a>.</p>
<h2>What this calculator assumes</h2>
<p>It assumes the same pay all year. National Insurance is worked out each payday, so your payroll can differ by a few pounds. Bonuses, or someone starting part way through the year, will change it.</p>`,
    sources: ['rates', 'evFuture', 'empAllow', 'wpen', 'aeBand', 'levy', 'liab', 'sacAct'],
  },
  {
    slug: 'nhs-pay-calculator',
    updated: '2027-01-02',
    nav: 'NHS pay',
    checked: '2026-12-31',
    title: 'NHS Pay Calculator 2026/27: Take-Home Pay by Band',
    description: 'Work out your NHS take-home pay for 2026/27 after tax, National Insurance and pension. Bands 2 to 9, part-time, London pay and unsocial hours.',
    h1: 'NHS pay calculator',
    summary: 'Take-home pay for bands 2 to 9, after tax, National Insurance and NHS pension.',
    lead: 'Choose your Agenda for Change band to see what reaches your bank account each month. For England, Scotland, Wales and Northern Ireland.',
    calc: 'nhsPay',
    example: { nation: 'england', band: '5', years: '0', time: 'full', hours: 30, zone: 'none', extra: 'no', nights: 0, sundays: 0, pension: 'yes', loan: 'none' },
    form: nhsForm('5'),
    button: 'Work out my take-home pay',
    body: `<h2>NHS take-home pay by band</h2>
<p>This is what full-time staff in England take home each month in 2026/27. It is after Income Tax, National Insurance and the NHS pension.</p>
${table('Monthly take-home pay, England 2026 to 2027', ['Band', 'Starting pay', 'Take home', 'Top of band', 'Take home'], NHS_BANDS.map((band) => { const [a, z] = [0, 5].map((years) => nhsPay({ band, years })); return ['Band ' + band, gbp0(a.salary), gbp0(Math.round(a.takeHome / 12)), gbp0(z.salary), gbp0(Math.round(z.takeHome / 12))]; }))}
<p>These use basic pay only, with no student loan. In a few bands, a pay rise can move you into a higher pension rate, so part of the rise goes into your pension.</p>
<h2>NHS pay bands 2026/27 in England</h2>
<p>Basic pay went up by 3.3% on 1 April 2026. You move up when you have spent enough years in your band and meet your employer’s standards.</p>
${bandTable('England', 'england')}
<p>Bands 2 to 4 have no middle point. Bands 3 and 4 reach the top after 2 and 3 years. Band 5 takes 4 years, and bands 6 to 9 take 5. In band 2 everyone gets the same pay. For more detail, see <a href="/nhs-band-5-pay/">band 5 pay</a>, <a href="/nhs-band-6-pay/">band 6 pay</a> or <a href="/nhs-band-7-pay/">band 7 pay</a>.</p>
<h2>Scotland, Wales and Northern Ireland</h2>
<h3>NHS Scotland</h3>
<p>Pay went up by 3.75% on 1 April 2026, and full time is now 36 hours a week. Scotland also has its own Income Tax and pension rates. The pay deal promises a rise at least 1 percentage point above average inflation for 2026. If inflation was above 2.75%, staff get a small extra rise, paid in March 2027.</p>
${bandTable('Scotland', 'scotland')}
<h3>NHS Wales</h3>
<p>Pay went up by 3.3%. Band 2 is higher than in England because Wales pays the real Living Wage. Band 3 starting pay was corrected to £26,813 in June 2026.</p>
${bandTable('Wales', 'wales')}
<h3>Northern Ireland</h3>
<p>Health and social care staff had not had a 2026/27 pay rise when we checked on 31 December 2026. The scale below started on 1 April 2025. Band 2 is below the minimum wage on this scale, so the calculator uses the minimum wage instead.</p>
${bandTable('Northern Ireland, from 1 April 2025', 'ni')}
<h2>What comes off your pay</h2>
<ul><li><strong>NHS pension:</strong> one percentage of all your pensionable pay. It comes off before Income Tax, so you pay less tax.</li><li><strong>Income Tax:</strong> nothing on the first £12,570 for most people, then 20%, and 40% on income above £50,270. Scotland has its own bands.</li><li><strong>National Insurance:</strong> 8% on pay from £12,570 to £50,270, then 2%.</li><li><strong>Student loan:</strong> 9% of pay above your plan’s limit, or 6% for a postgraduate loan.</li></ul>
<h3>Example: a new band 5 nurse</h3>
<p>You are full time in England and earn ${gbp0(exNhs.salary)} a year, or ${gbp(exNhs.gross / 12)} a month. The pension takes ${gbp(exNhs.pensionPaid / 12)}, Income Tax ${gbp(exNhs.tax / 12)} and National Insurance ${gbp(exNhs.ni / 12)}. You take home <strong>${gbp(exNhs.takeHome / 12)} a month</strong>.</p>
<h2>NHS pension contributions 2026/27</h2>
<p>Your rate depends on what you are actually paid, not the full-time salary. Part-time staff often pay a lower rate.</p>
${table('Pension rates from 1 April 2026', ['Pensionable pay a year', 'England and Wales', 'Northern Ireland'], NHS_PENSION.england.map(([from, r], i, all) => [i === all.length - 1 ? `${gbp0(from)} or more` : i ? `${gbp0(from)} to ${gbp0(all[i + 1][0] - 1)}` : `Up to ${gbp0(all[1][0] - 1)}`, r + '%', NHS_PENSION.ni[i][1] + '%']))}
${table('Pension rates in Scotland from 1 April 2026', ['Pensionable pay a year', 'You pay'], NHS_PENSION.scotland.map(([from, r], i, all) => [i === all.length - 1 ? `${gbp0(from)} or more` : i ? `${gbp0(from)} to ${gbp0(all[i + 1][0] - 1)}` : `Up to ${gbp0(all[1][0] - 1)}`, r + '%']))}
<p>In Scotland, if you were already in the scheme on 31 March 2026, your rate is based on last year’s pay. It can differ from this if you have moved up a pay point.</p>
<h2>Nights, weekends and bank holidays</h2>
<p>Unsocial hours are paid as extra on top of your basic hourly rate:</p>
${table('Extra pay for unsocial hours', ['Band', 'Nights and Saturdays', 'Sundays and bank holidays'], [['Band 2', '2'], ['Band 3', '3'], ['Bands 4 to 9', '4']].map(([t, b]) => [t, ...unsocialRate('england', b).map((x) => `+${x}%`)]))}
<p>Night means a weekday between 8pm and 6am. In Scotland it is +44% and +88% for band 2, and +37% and +74% for band 3. Enter your average hours a week. Overtime is different, so it is not included here. Some ambulance staff are on older terms.</p>
<h2>London pay</h2>
<p>Staff in and around London get a supplement on top of basic pay. It is shared out by hours if you work part time.</p>
${table('London supplement, 2026 to 2027', ['Zone', 'Share of basic pay', 'Least', 'Most'], [['Inner London', 'inner'], ['Outer London', 'outer'], ['Fringe', 'fringe']].map(([t, z]) => [t, HCAS[z][0] * 100 + '%', gbp0(HCAS[z][1]), gbp0(HCAS[z][2])]))}
<h2>Part-time NHS pay</h2>
<p>Divide your hours by full-time hours, then multiply by the full-time salary. Full time is 37.5 hours, or 36 in Scotland. Your take-home pay does not fall by as much, because you pay less tax. Part-time staff also get a share of leave, which the <a href="/nhs-annual-leave-calculator/">NHS annual leave calculator</a> works out in hours.</p>
<p>For a part-time job outside the NHS, use the <a href="/pro-rata-salary-calculator/">pro rata salary calculator</a>.</p>
<h2>Why your payslip may differ</h2>
<ul><li>You have a tax code other than 1257L, or a second job.</li><li>You started, left or moved up a pay point part way through the year.</li><li>You pay for parking, a union, or a car or bike through salary sacrifice. See the <a href="/nhs-car-salary-sacrifice-calculator/">NHS car salary sacrifice calculator</a>.</li><li>You are on maternity leave. Use the <a href="/nhs-maternity-pay-calculator/">NHS maternity pay calculator</a>.</li><li>Payroll works out tax each month, so figures can differ by a few pence.</li></ul>
<p>This page is for Agenda for Change staff. Doctors, dentists and very senior managers have different contracts. If your job is at risk, the <a href="/nhs-redundancy-calculator/">NHS redundancy calculator</a> shows what you could get.</p>`,
    sources: ['nhsScale', 'scotScale', 'walesScale', 'niScale', 'niPolicy', 'nhsPen', 'scotPen', 'niPen', 'nhs', 'it', 'scotTax', 'loan'],
  },
  {
    slug: 'nhs-band-5-pay',
    nav: 'NHS band 5',
    checked: '2026-12-31',
    title: 'NHS Band 5 Pay 2026/27: Nurse Salary and Take-Home Pay',
    description: 'NHS band 5 pay for 2026/27 is £32,073 to £39,043 in England. See monthly take-home pay, hourly rates, nights and weekends, student loans and London.',
    h1: 'NHS band 5 pay',
    summary: 'Salary, hourly rate and take-home pay for newly qualified nurses and other band 5 staff.',
    lead: `Band 5 pays ${whole(points('5')[0].salary)} to ${whole(points('5')[2].salary)} a year in England. That is ${homeRange(points('5'))} a month in your bank account.`,
    calc: 'nhsPay',
    example: { nation: 'england', band: '5', years: '0', time: 'full', hours: 30, zone: 'none', extra: 'no', nights: 0, sundays: 0, pension: 'yes', loan: 'none' },
    form: nhsForm('5'),
    button: 'Work out my take-home pay',
    body: `<h2>Band 5 salary and take-home pay in England</h2>
<p>Most newly qualified nurses start here. There are three pay points. You move up after 2 years, then after 2 more, if you meet your employer’s standards.</p>
${pointsTable('5', ['Under 2', '2 to 3', '4 or more'])}
<p>Take-home pay is after Income Tax, National Insurance and the NHS pension, with no student loan.</p>
<h2>Band 5 hourly rate, nights and weekends</h2>
<p>Many band 5 staff work shifts, so basic pay is often not the whole story. Hours at night or on a Saturday pay an extra 30%. Sundays and public holidays pay an extra 60%.</p>
${hourlyTable('5')}
<p>Overtime is time and a half, or double time on public holidays. Basic hourly pay is ${hourlyNations('5')}.</p>
<h3>Example: a starting nurse on shifts</h3>
<p>You average 9 night or Saturday hours and 5 Sunday hours a week. That adds ${whole(shift5.unsocial)} a year. Your take-home pay goes from ${whole(b5[0].takeHome / 12)} to <strong>${whole(shift5.takeHome / 12)} a month</strong>. ${shift5.pensionRate > b5[0].pensionRate ? `Your pension rate also goes up from ${b5[0].pensionRate}% to ${shift5.pensionRate}%, because it depends on everything you are paid.` : ''}</p>
<h2>Student loan on band 5 pay</h2>
<p>Take these amounts off the take-home figures above. If you have a postgraduate loan as well, you pay both.</p>
${loanTable}
<p>Night and weekend pay counts too, so repayments go up when you work more of those shifts.</p>
<h2>What comes off band 5 pay each month</h2>
${deductionsTable('5')}
<p>Your pension rate is ${b5[0].pensionRate}% at the start and ${b5[2].pensionRate}% at the top. That is why the last pay rise feels smaller: the salary goes up by ${whole(b5[2].salary - b5[1].salary)} a year, and you see ${whole((b5[2].takeHome - b5[1].takeHome) / 12)} more a month.</p>
<h2>Band 5 pay in Scotland, Wales and Northern Ireland</h2>
${nationTable('5')}
<ul><li><strong>Scotland:</strong> pay is higher and full time is 36 hours, not 37.5. Pension rates are higher too.</li><li><strong>Wales:</strong> uses its own scale, about 1.5% above England.</li><li><strong>Northern Ireland:</strong> still on the scale from 1 April 2025. We had not found a 2026/27 award when we checked on 31 December 2026.</li></ul>
<h2>Band 5 pay in London</h2>
${londonTable('5')}
<h2>Part-time band 5 pay</h2>
${partTimeTable('5')}
<p>If you start on 30 hours, you earn 80% of the full-time salary but keep about ${keep30('5')}% of the take-home pay.</p>
<h2>How much did band 5 go up in 2026?</h2>
${riseTable('5', ['Under 2', '2 to 3', '4 or more'], [31049, 33487, 37796])}
<p>This was the 3.3% pay award. Pay for 2027/28 will be on this page once it is confirmed.</p>
<h2>What jobs are band 5?</h2>
<p>NHS Health Careers lists newly qualified nurses, operating department practitioners, podiatrists and therapeutic radiographers. It also gives ICT test analyst as an example.</p>
<h2>Moving up to band 6</h2>
<p>The top of band 5 and the start of band 6 are only ${whole(s6[0].salary - b5[2].salary)} a year apart. The <a href="/nhs-band-6-pay/">NHS band 6 pay</a> page shows what that means after deductions. For any other band, use the <a href="/nhs-pay-calculator/">NHS pay calculator</a>.</p>`,
    sources: ['nhsScale', 'careers', 'scotScale', 'walesScale', 'niScale', 'nhsPen', 'scotPen', 'niPen', 'nhs', 'it', 'scotTax', 'loan'],
  },
  {
    slug: 'nhs-band-6-pay',
    nav: 'NHS band 6',
    checked: '2026-12-31',
    title: 'NHS Band 6 Pay 2026/27: Salary and Take-Home Pay',
    description: 'NHS band 6 pay for 2026/27 is £39,959 to £48,117 in England. See monthly take-home pay, hourly rates, moving up from band 5, London and Scotland.',
    h1: 'NHS band 6 pay',
    summary: 'Salary, hourly rate and take-home pay for band 6, and what moving up from band 5 adds.',
    lead: `Band 6 pays ${whole(points('6')[0].salary)} to ${whole(points('6')[2].salary)} a year in England. That is ${homeRange(points('6'))} a month in your bank account.`,
    calc: 'nhsPay',
    example: { nation: 'england', band: '6', years: '0', time: 'full', hours: 30, zone: 'none', extra: 'no', nights: 0, sundays: 0, pension: 'yes', loan: 'none' },
    form: nhsForm('6'),
    button: 'Work out my take-home pay',
    body: `<h2>Band 6 salary and take-home pay in England</h2>
<p>There are three pay points. You move up after 2 years, then after 3 more, if you meet your employer’s standards.</p>
${pointsTable('6', ['Under 2', '2 to 4', '5 or more'])}
<p>Take-home pay is after Income Tax, National Insurance and the NHS pension, with no student loan.</p>
<h2>Moving from band 5 to band 6</h2>
<p>On promotion in England you start at the bottom of band 6. How much more you get depends on where you are in <a href="/nhs-band-5-pay/">band 5</a>:</p>
${table('Extra pay on moving to band 6, full time in England', ['Your band 5 pay point', 'Rise a year', 'Extra take-home a month'], b5.map((x, i) => [['Start', 'Middle', 'Top'][i], whole(s6[0].salary - x.salary), whole((s6[0].takeHome - x.takeHome) / 12)]))}
<p>From the top of band 5 the first rise is small. If the new job has fewer nights and weekends, you could take home less at first. The handbook protects your old pay only if your working pattern stays much the same.</p>
<h2>The big rise comes after 5 years</h2>
<p>Moving to the middle point adds ${whole(s6[1].salary - s6[0].salary)} a year. Moving to the top adds ${whole(s6[2].salary - s6[1].salary)}, or about <strong>${whole((s6[2].takeHome - s6[1].takeHome) / 12)} more a month</strong> after deductions. If you are thinking of changing jobs, check how close you are. Ask the new employer in writing whether your years in band 6 will count. A promotion to band 7 starts a new count.</p>
<h2>What comes off band 6 pay each month</h2>
${deductionsTable('6')}
<p>The pension rate is ${s6[0].pensionRate}% at all three points. On basic pay alone you do not pay 40% tax in England, even at the top.</p>
<h2>Band 6 hourly rate, nights and overtime</h2>
${hourlyTable('6')}
<p>Overtime is double time on public holidays. Basic hourly pay is ${hourlyNations('6')}.</p>
<h2>Band 6 pay in Scotland, Wales and Northern Ireland</h2>
${nationTable('6')}
<ul><li><strong>Scotland:</strong> full time is 36 hours, not 37.5. At the top, part of your pay is taxed at Scotland’s 42% rate.</li><li><strong>Wales:</strong> uses its own scale, about 1.5% above England.</li><li><strong>Northern Ireland:</strong> still on the scale from 1 April 2025. We had not found a 2026/27 award when we checked on 31 December 2026.</li></ul>
<h2>Band 6 pay in London</h2>
${londonTable('6')}
<p>At the top of band 6 in Inner London, total pay goes above £52,779. Your pension rate is then ${points('6', 'england', { zone: 'inner' })[2].pensionRate}% instead of ${s6[2].pensionRate}%.</p>
<h2>Part-time band 6 pay</h2>
${partTimeTable('6')}
<p>If you start on 30 hours, you earn 80% of the full-time salary but keep about ${keep30('6')}% of the take-home pay. At 30 hours your pay is ${whole(points('6', 'england', { hours: 30 })[0].gross)}, so your pension rate drops to ${points('6', 'england', { hours: 30 })[0].pensionRate}%.</p>
<h2>How much did band 6 go up in 2026?</h2>
${riseTable('6', ['Under 2', '2 to 4', '5 or more'], [38682, 40823, 46580])}
<p>This was the 3.3% pay award. Pay for 2027/28 will be on this page once it is confirmed.</p>
<h2>What jobs are band 6?</h2>
<p>NHS Health Careers gives these examples: school nurse, experienced paramedic, estates officer, health records manager and clinical psychology trainee.</p>
<h2>After band 6</h2>
<p>See <a href="/nhs-band-7-pay/">NHS band 7 pay</a> for the next step up. The <a href="/nhs-pay-calculator/">NHS pay calculator</a> covers every band.</p>`,
    sources: ['nhsScale', 'careers', 'scotScale', 'walesScale', 'niScale', 'nhsPen', 'scotPen', 'niPen', 'nhs', 'it', 'scotTax'],
  },
  {
    slug: 'nhs-band-7-pay',
    updated: '2027-01-02',
    nav: 'NHS band 7',
    checked: '2026-12-31',
    title: 'NHS Band 7 Pay 2026/27: Salary and Take-Home Pay',
    description: 'NHS band 7 pay for 2026/27 is £49,387 to £56,515 in England. See monthly take-home pay, hourly rates, London pay, part-time pay, Scotland and Wales.',
    h1: 'NHS band 7 pay',
    summary: 'Salary, hourly rate and take-home pay for band 7, in all four nations.',
    lead: `Band 7 pays ${whole(b7[0].salary)} to ${whole(b7[2].salary)} a year in England. That is ${whole(b7[0].takeHome / 12)} to ${whole(b7[2].takeHome / 12)} a month in your bank account.`,
    calc: 'nhsPay',
    example: { nation: 'england', band: '7', years: '0', time: 'full', hours: 30, zone: 'none', extra: 'no', nights: 0, sundays: 0, pension: 'yes', loan: 'none' },
    form: nhsForm('7'),
    button: 'Work out my take-home pay',
    body: `<h2>Band 7 salary and take-home pay in England</h2>
<p>There are three pay points. You move up after 2 years, then after 3 more, if you meet your employer’s standards.</p>
${pointsTable('7', ['Under 2', '2 to 4', '5 or more'])}
<p>Take-home pay is after Income Tax, National Insurance and the NHS pension, with no student loan.</p>
<h2>What comes off band 7 pay each month</h2>
${deductionsTable('7')}
<p>At the start and middle points you pay ${b7[0].pensionRate}% into the pension. At the top it is ${b7[2].pensionRate}%, because your pay is above £52,779. The pension comes off before tax is worked out. This keeps your taxable pay at the top to ${whole(b7[2].gross - b7[2].pensionPaid)}, so only ${whole(b7[2].gross - b7[2].pensionPaid - 50270)} of it is taxed at 40%.</p>
<h2>Band 7 pay in Scotland, Wales and Northern Ireland</h2>
${nationTable('7')}
<ul><li><strong>Scotland:</strong> pay is higher and full time is 36 hours, not 37.5. Income Tax and pension rates are higher too, so less of the difference reaches your bank account.</li><li><strong>Wales:</strong> uses its own scale, about 1.5% above England.</li><li><strong>Northern Ireland:</strong> still on the scale from 1 April 2025. We had not found a 2026/27 award when we checked on 31 December 2026.</li></ul>
<h2>Band 7 pay in London</h2>
${londonTable('7')}
<h2>Part-time band 7 pay</h2>
${partTimeTable('7')}
<p>Working 30 hours is 80% of full time, but you keep about ${keep30('7')}% of the take-home pay at the starting point. This is because more of your pay falls inside your tax-free allowance.</p>
<h2>Moving from band 6 to band 7</h2>
<p>This compares the top of <a href="/nhs-band-6-pay/">band 6</a> with the start of band 7. In England you start at the bottom of band 7 when you are promoted, and your years in the band start again. From the top of band 6 that is a rise of ${whole(b7[0].salary - b6.salary)} a year, or about <strong>${whole((b7[0].takeHome - b6.takeHome) / 12)} a month</strong> after deductions. The bigger rises come later, at 2 and 5 years.</p>
<p>If you get regular unsocial hours pay in band 6, compare that too. Losing it can cancel out the rise. The handbook protects your old pay only if your working pattern stays much the same.</p>
<h2>Band 7 or band 8a?</h2>
<p>Band 8a starts at ${whole(a8.salary)}, which is ${whole(a8.salary - b7[2].salary)} more than the top of band 7. You take home about ${whole((a8.takeHome - b7[2].takeHome) / 12)} more a month. But band 7 is the highest band that gets paid overtime. Staff in bands 8 and 9 do not. The <a href="/nhs-band-8a-pay/">NHS band 8a pay</a> page shows the 40% tax and every pay point.</p>
<h2>Overtime, nights and weekends</h2>
<p>Overtime is paid at time and a half, or double time on public holidays. At the starting point in England that is ${gbp(b7[0].hourly * 1.5)} or ${gbp(b7[0].hourly * 2)} an hour before tax.</p>
<p>Normal shifts at night or on a Saturday pay an extra 30%. Sundays and public holidays pay an extra 60%. Choose “Yes” for nights or weekends in the calculator to add them.</p>
<h2>How much did band 7 go up in 2026?</h2>
${riseTable('7', ['Under 2', '2 to 4', '5 or more'], [47810, 50273, 54710])}
<p>This was the 3.3% pay award. Pay for 2027/28 will be on this page once it is confirmed.</p>
<h2>What jobs are band 7?</h2>
<p>NHS Health Careers gives these examples: communications manager, estates manager, high intensity therapist and advanced speech and language therapist. The band depends on the job, not your profession, so check the advert.</p>
<h2>Other bands and leave</h2>
<p>The <a href="/nhs-pay-calculator/">NHS pay calculator</a> has tables for every band and the full pension rates. For time off, use the <a href="/nhs-annual-leave-calculator/">NHS annual leave calculator</a>.</p>`,
    sources: ['nhsScale', 'careers', 'scotScale', 'walesScale', 'niScale', 'nhsPen', 'scotPen', 'niPen', 'nhs', 'it', 'scotTax'],
  },
  {
    slug: 'nhs-band-8a-pay',
    updated: '2027-01-02',
    checked: '2027-01-02',
    nav: 'NHS band 8a',
    title: 'NHS Band 8a Pay 2026/27: Salary and Take-Home Pay',
    description: 'NHS band 8a pay for 2026/27 is £57,528 to £64,750 in England. See take-home pay after 40% tax and pension, London pay, Scotland, Wales and bands 8b to 8d.',
    h1: 'NHS band 8a pay',
    summary: 'Salary, higher-rate tax and take-home pay for band 8a, in all four nations.',
    lead: `Band 8a pays ${whole(p8[0].salary)} to ${whole(p8[2].salary)} a year in England. That is about ${whole(p8[0].takeHome / 12)} to ${whole(p8[2].takeHome / 12)} a month after tax, National Insurance and pension.`,
    calc: 'nhsPay',
    example: { nation: 'england', band: '8a', years: '0', time: 'full', hours: 30, zone: 'none', extra: 'no', nights: 0, sundays: 0, pension: 'yes', loan: 'none' },
    form: nhsForm('8a'),
    button: 'Work out my take-home pay',
    body: `<h2>Band 8a salary and take-home pay in England</h2>
<p>These are the full-time figures for the 2026 to 2027 tax year. There are three pay points. You can move up after 2 years, and again after 5 years in the band, if you meet your employer’s standards.</p>
${pointsTable('8a', ['Under 2', '2 to 4', '5 or more'])}
<p>Take-home pay is an estimate with the standard tax code, the NHS pension and no student loan. Change these in the calculator.</p>
<h2>How much of band 8a pay is taxed at 40%?</h2>
<p>Only the top slice. The 40% rate applies to taxable pay above £50,270, not to your whole salary. Your pension payment comes off first, which makes that slice smaller.</p>
${table('Income Tax on band 8a pay in a year, full time in England', ['Part of your pay', 'Starting pay', 'Middle', 'Top'], [
  ['Pay after pension', ...p8.map((r) => whole(r.gross - r.pensionPaid))],
  ['No tax, first £12,570', ...p8.map(() => gbp0(12570))],
  ['Taxed at 20%', ...p8.map(() => gbp0(37700))],
  ['Taxed at 40%', ...p8.map((r) => whole(r.gross - r.pensionPaid - 50270))],
  ['Income Tax for the year', ...p8.map((r) => whole(r.tax))],
  ['Tax as a share of salary', ...p8.map((r) => ((r.tax / r.gross) * 100).toFixed(1) + '%')],
])}
<p>So at the starting point you pay 40% on about ${whole(p8[0].gross - p8[0].pensionPaid - 50270)}, and tax takes ${((p8[0].tax / p8[0].gross) * 100).toFixed(1)}% of your salary overall.</p>
<p><strong>What this assumes:</strong> full time in England, tax code 1257L, ${p8[0].pensionRate}% NHS pension taken before tax, no other income and no London supplement or extra pay. The ${((p8[0].tax / p8[0].gross) * 100).toFixed(1)}% is ${whole(p8[0].tax)} of Income Tax ÷ ${whole(p8[0].salary)} of salary. It leaves out National Insurance and pension.</p>
<p>Above £50,270 of pay, National Insurance falls from 8% to 2%.</p>
<h3>If you pay Scottish Income Tax</h3>
<p>Scottish tax depends on where you live, not where you work. Its bands are different, and the 42% rate starts at £43,663. As in the rest of the UK, each rate applies only to its own slice of pay.</p>
${table('Income Tax on full-time band 8a pay in Scotland, 2026 to 2027', ['Slice of pay after pension', 'Rate', 'Tax at starting pay', 'Tax at top pay'], [
  ...scotSlices.map(([label, rate, a, b]) => [label, rate, gbp(a), gbp(b)]),
  ['Total for the year', '', gbp(sc8[0].tax), gbp(sc8[1].tax)],
])}
<p>This is for a full-time job in NHS Scotland at ${whole(sc8[0].salary)} or ${whole(sc8[1].salary)}, with an ${sc8[0].pensionRate}% pension payment and tax code S1257L. The calculator assumes you live in the nation you work in.</p>
<h2>What comes off band 8a pay each month</h2>
${deductionsTable('8a')}
<p>You pay ${p8[0].pensionRate}% into the NHS pension at all three points in England, unless a London supplement or extra hours take your pay to £67,669 or more.</p>
<h2>Band 8a pay in Scotland, Wales and Northern Ireland</h2>
${nationTable('8a', 'Northern Ireland (2025 to 2026 scale)')}
<ul><li><strong>Scotland:</strong> has two pay points, not three. You move up after 5 years. Full time is 36 hours a week, and both tax and pension rates are higher.</li><li><strong>Wales:</strong> has its own scale, a little above England, with the same tax and pension rates.</li><li><strong>Northern Ireland:</strong> this is the 2025 to 2026 scale, which is still being paid. The 2026 to 2027 scale had not been published when we checked on 2 January 2027.</li></ul>
<h2>Band 8a pay in London</h2>
${londonTable('8a')}
<p>Inner London staff reach the top limit of the supplement, £8,746, so it does not grow as you move up. Watch the pension too. When your yearly pay reaches £67,669, the rate goes from 10.7% to 12.5% on <strong>all</strong> of your pay. Moving from the first to the middle point in Inner London adds ${whole(in8[1].gross - in8[0].gross)} a year before deductions, but only about <strong>${whole(in8[1].takeHome - in8[0].takeHome)} a year</strong> to your take-home pay. You do build up more pension.</p>
${table('Inner London, full time: first pay point to middle pay point, a year', ['', 'Starting pay', 'Middle', 'Change'], [['Pay with the London supplement', 'gross'], ['NHS pension', 'pensionPaid'], ['Income Tax', 'tax'], ['National Insurance', 'ni'], ['Take-home pay', 'takeHome']].map(([l, k]) => [l, whole(in8[0][k]), whole(in8[1][k]), whole(in8[1][k] - in8[0][k])]))}
<p><strong>What this assumes:</strong> the pension rate is ${in8[0].pensionRate}% before and ${in8[1].pensionRate}% after, tax code 1257L, no student loan, no extra pay and a full year at each pay point. In the year you move up, your figures will fall in between.</p>
<h2>Moving from band 7 to band 8a</h2>
<p>In England you normally start at the bottom of band 8a. What you gain depends on where you are in <a href="/nhs-band-7-pay/">band 7</a>.</p>
${table('Starting band 8a from each band 7 pay point, full time in England', ['Band 7 pay point', 'Rise before tax', 'Rise in take-home pay a month'], b7.map((r, i) => [['Starting pay', 'Middle', 'Top'][i], whole(p8[0].salary - r.salary) + ' a year', whole((p8[0].takeHome - r.takeHome) / 12)]))}
<p>From the top of band 7 the first rise is small. The bigger steps come after 2 and 5 years in band 8a.</p>
<p>Check what you would lose as well. Band 7 is paid for overtime at time and a half. Staff in bands 8 and 9 are not entitled to overtime pay. Being called out while on call is different, and bands 8 and 9 can be paid for that. If you get regular unsocial hours pay now and your pattern will stay much the same, your total earnings should not fall when you are promoted.</p>
<h2>Band 8 pay: 8a, 8b, 8c and 8d</h2>
<p>Band 8 is four separate bands. An advert should say which one it is.</p>
${table('Band 8 full time, England 2026 to 2027', ['Band', 'Start', 'Middle', 'Top', 'Take home a month'], ['8a', '8b', '8c', '8d'].map((b) => { const r = points(b); return ['Band ' + b, ...r.map((x) => whole(x.salary)), homeRange(r)]; }))}
<p>You do not move from 8a to 8b with time. You need a new job or a regrading.</p>
<h2>Band 8a hourly rate</h2>
<p>In England the basic rate is ${gbp(p8[0].hourly)}, ${gbp(p8[1].hourly)} or ${gbp(p8[2].hourly)} an hour. It is ${hourlyNations('8a')}, which is still on the 2025 to 2026 scale. If your normal hours include nights or Saturdays you get 30% more for them, and 60% more for Sundays and public holidays.</p>
<h2>Part-time band 8a pay</h2>
${partTimeTable('8a')}
<p>At 30 hours you work 80% of full time but keep about ${keep30('8a')}% of the take-home pay at the starting point, because no pay is taxed at 40% and the pension rate is lower.</p>
<h2>How much did band 8a go up in 2026?</h2>
${riseTable('8a', ['Under 2', '2 to 4', '5 or more'], [55690, 58487, 62682])}
<p>If you see £55,690 as the starting salary, that is the 2025/26 figure for England.</p>
<h2>What jobs are band 8a?</h2>
<p>NHS Health Careers gives these examples: modern matron, nurse consultant in mental health nursing, dental laboratory manager, consultant prosthetist or orthotist, and project and programme management. The band depends on the job, not your profession.</p>
<h2>Child Benefit, sick pay and leave</h2>
<p>If you or your partner has income above £60,000 after pension payments, you may have to pay back some Child Benefit. Basic band 8a pay in England is below this on its own, after the NHS pension, but pay in Inner and Outer London can go above it.</p>
<p>If you are ill, the <a href="/nhs-sick-pay-calculator/">NHS sick pay calculator</a> shows how long full pay lasts. For time off, use the <a href="/nhs-annual-leave-calculator/">NHS annual leave calculator</a>. For other bands, use the <a href="/nhs-pay-calculator/">NHS pay calculator</a>.</p>`,
    sources: ['nhsScale', 'careers', 'scotScale', 'walesScale', 'niScale', 'niPolicy', 'nhsPen', 'scotPen', 'niPen', 'nhs', 'it', 'scotTax', 'childBen'],
  },
  {
    slug: 'nhs-car-salary-sacrifice-calculator',
    updated: '2027-01-02',
    checked: '2027-01-02',
    nav: 'NHS car scheme',
    title: 'NHS Car Salary Sacrifice Calculator 2026/27: Cost by Band',
    description: 'See what an NHS car scheme really costs on your band after tax and pension, how much pension you lose, and the most your pay lets you give up.',
    h1: 'NHS car salary sacrifice calculator',
    summary: 'What an NHS lease car really costs on your band, and what it does to your pension.',
    lead: 'Pick your band and enter the figures from your NHS car scheme quote. See the real monthly cost and what it takes off your pension.',
    calc: 'nhsCar',
    example: { nation: 'england', band: '5', years: '0', time: 'full', hours: 30, type: 'electric', range: 50, monthly: 400, listPrice: 30000, pension: 'yes' },
    form: `<div class="pair">${select('nation', 'Where you work', [['england', 'England'], ['scotland', 'Scotland'], ['wales', 'Wales'], ['ni', 'Northern Ireland']], 'england')}${select('band', 'Pay band', NHS_BANDS.map((b) => [b, 'Band ' + b]), '5')}</div>
<div class="pair">${select('years', 'Full years in this band', [['0', 'Under 2'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5 or more']], '0')}${select('time', 'Working hours', [['full', 'Full time'], ['part', 'Part time']], 'full')}</div>
<div data-when="time:part" hidden>${num('hours', 'Contracted hours a week', 30)}</div>
${select('type', 'Type of car', [['electric', 'Electric'], ['plugin', 'Plug-in']], 'electric')}
<div data-when="type:plugin" hidden>${num('range', 'Miles it can go on electric power', 50, 'Look for “electric range” on your quote.')}</div>
${num('monthly', 'Pay you give up each month', 400, 'The amount before tax on your quote.')}
${num('listPrice', 'Car’s list price (P11D value)', 30000, 'The new price with VAT and extras.')}
${select('pension', 'In the NHS pension?', [['yes', 'Yes'], ['no', 'No']], 'yes')}`,
    button: 'Work out the monthly cost',
    body: `<h2>How does the NHS car salary sacrifice scheme work?</h2>
<p>Your trust or health board leases a new car for you, usually for 2 to 4 years. You give up part of your salary before tax. Many schemes put insurance, servicing, breakdown cover and tyres in the same payment.</p>
<p>You pay less Income Tax, National Insurance and NHS pension, because all three are worked out on your lower pay. You then pay some tax for having the car.</p>
<h3>Example: band 5</h3>
<p>Jo has just started on band 5 in England and gives up £400 a month for an electric car with a list price of £30,000. After the savings and the car tax, Jo’s take-home pay falls by <strong>${gbp(exNhsCar.years[0].cost / 12)}</strong> a month. But part of that is money that would have gone into Jo’s pension.</p>
<h2>NHS lease car cost by band</h2>
${table('£400 a month electric car, £30,000 list price, full time in England', ['Band and pay point', 'Basic pay', 'Real monthly cost', 'Pension lost for each year of the lease'], [['2', 0], ['3', 0], ['3', 5], ['4', 0], ['5', 0], ['5', 5], ['6', 0], ['6', 5], ['7', 0], ['8a', 0]].map(([band, years]) => { const x = nhsCar({ band, years, monthly: 400, listPrice: 30000 }), bad = x.hourly < RATES.minimumWage21.april2026; return [`Band ${band}${band === '2' ? '' : years ? ' top' : ' start'}`, whole(x.gross), bad ? 'Not allowed' : gbp(x.years[0].cost / 12), bad ? '–' : gbp0(Math.round(x.pensionLost)) + ' a year']; }))}
<p>“Not allowed” means your pay would fall below the minimum wage. These figures use basic pay only. The cost in some rows is lower because the pay left moves into a lower pension tier.</p>
<h2>How much can you give up on each band?</h2>
<p>Your basic pay after the car must stay at or above the minimum wage. This is why many staff on bands 2 and 3 are turned down. The minimum wage goes up from ${gbp(RATES.minimumWage21.april2026)} to ${gbp(RATES.minimumWage21.april2027)} an hour on 1 April 2027.</p>
${table('Most you could give up each month, full time in England, aged 21 or over', ['Band and pay point', 'Until March 2027', 'From April 2027, on today’s pay scale'], [['2', 0], ['3', 0], ['3', 5], ['4', 0], ['4', 5], ['5', 0], ['5', 5], ['6', 0]].map(([band, years]) => [`Band ${band}${band === '2' ? '' : years ? ' top' : ' start'}`, room(band, years, 'roomNow'), room(band, years, 'roomNext')]))}
<p>The next NHS pay rise would raise the last column. Many trusts also keep a safety margin, so your own limit may be lower. Other salary sacrifice, such as a bike, uses up the same room.</p>
<h2>How does it affect your NHS pension?</h2>
<p>Pay you give up does not count towards your pension. You pay less in, but you also build up less.</p>
<p>In the 2015 Scheme you earn 1/54 of your pensionable pay as pension each year. If you give up £400 a month, that is £4,800 a year, so you lose £4,800 ÷ 54 = <strong>${gbp0(Math.round(4800 / 54))} a year of pension</strong> for each year you have the car. Over a 3-year lease that is about ${gbp0(Math.round(3 * 4800 / 54))} a year, every year of your retirement, before yearly increases.</p>
<p>It can matter more if you have benefits in the 1995 or 2008 sections and plan to retire soon. Those use your best pay from your last years at work. Ask your pensions team before you sign.</p>
<h3>Scotland</h3>
<p>The same applies to cars in Scotland. Since December 2023, only childcare vouchers and cycle to work leave your pensionable pay unchanged. Deals already running then could carry on under the old terms.</p>
<h2>Is the NHS car scheme worth it?</h2>
<p>Get a quote for leasing the same car yourself, and add insurance, servicing and tyres. Then compare that with the real monthly cost above, and keep the lost pension in mind.</p>
<ul><li><strong>More likely to be worth it:</strong> you want a new electric car, your own insurance is expensive, or you pay 40% tax.</li><li><strong>Less likely:</strong> you may leave the NHS or go on maternity leave during the lease, you are close to retiring, or a used car would do.</li></ul>
<h2>What if you leave the NHS or change trust?</h2>
<p>The lease is with your employer, so the car normally goes back if you resign, even if you move to another trust. You may have to pay an early termination charge. Some trusts do not charge you if you are made redundant or leave through ill health. Ask for your trust’s rules in writing.</p>
<h2>Maternity leave and sick pay</h2>
<p>Maternity pay is based on your average pay in the 8 weeks up to about the 15th week before your baby is due. If you have the car then, that pay is lower, so your maternity pay is lower too. The <a href="/nhs-maternity-pay-calculator/">NHS maternity pay calculator</a> shows what you would get.</p>
<h2>Who can apply?</h2>
<p>Each trust sets its own rules and chooses its own provider. You normally need a permanent contract, a full driving licence and enough pay above the minimum wage. Bank staff and people on probation often cannot join. Look for “car scheme” or “staff benefits” on your trust’s intranet.</p>
<h2>What this calculator assumes</h2>
<p>It uses basic pay from the 2026 to 2027 Agenda for Change scales, and last year’s scale in Northern Ireland, where the new one is not agreed yet. It leaves out unsocial hours, London supplements and student loans. To see those, use the <a href="/nhs-pay-calculator/">NHS pay calculator</a>. Doctors are on different pay scales.</p>
<p>Petrol cars and most other hybrids save you much less. Use the <a href="/car-salary-sacrifice-calculator/">car salary sacrifice calculator</a> for those.</p>`,
    sources: ['nhsSac', 'nhsBuild', 'bmaSac', 'nhsPen', 'scotPen', 'niPen', 'nhsScale', 'nmwSac', 'wage', 'evFuture', 'trustCar', 'it', 'scotTax'],
  },
  {
    slug: 'nhs-annual-leave-calculator',
    updated: '2027-01-02',
    checked: '2027-01-02',
    nav: 'NHS leave',
    title: 'NHS Annual Leave Calculator 2026/27: Hours and Days',
    description: 'NHS annual leave entitlement for 2026/27 in hours, days and 12-hour shifts. Full-time or part-time, with the rise after 5 and 10 years of service.',
    h1: 'NHS annual leave calculator',
    summary: 'Agenda for Change leave and bank holidays in hours, full-time or part-time.',
    lead: 'Turn your Agenda for Change leave into hours and shifts. For staff in England, Scotland, Wales and Northern Ireland.',
    calc: 'nhsLeave',
    example: { nation: 'england', service: '5', hours: 30, publicDays: 8, months: 12, shift: 7.5 },
    form: `<div class="pair">${select('nation', 'Where you work', [['england', 'England'], ['scotland', 'Scotland'], ['wales', 'Wales'], ['ni', 'Northern Ireland']], 'england')}${select('service', 'NHS service', [['0', 'Under 5 years'], ['5', '5 to 9 years'], ['10', '10 years or more']], '5')}</div>
<div class="pair">${num('hours', 'Contracted hours a week', 30)}${num('shift', 'Paid hours in your usual shift', 7.5)}</div>
<div class="pair">${num('publicDays', 'Bank holidays', 8)}${num('months', 'Months worked this leave year', 12)}</div>
<p class="hint">Most years have 8 bank holidays, or 10 in Northern Ireland. If you work part of the year, count only the ones in that time.</p>`,
    button: 'Work out my leave',
    body: `<h2>NHS annual leave entitlement 2026/27</h2>
<p>Full-time Agenda for Change staff in England get <strong>27 days</strong> of annual leave when they start, <strong>29 days</strong> after 5 years and <strong>33 days</strong> after 10 years. Bank holidays are on top. Wales gives 1 more day at each stage.</p>
${table('Annual leave a year, plus bank holidays', ['NHS service', 'England', 'Scotland', 'Wales', 'Northern Ireland'], [['Under 5 years', '27 days + 8', '27 days + 8', '28 days + 8', '27 days + 10'], ['After 5 years', '29 days + 8', '29 days + 8', '30 days + 8', '29 days + 10'], ['After 10 years', '33 days + 8', '33 days + 8', '34 days + 8', '33 days + 10']])}
<p>Doctors, dentists and very senior managers have different contracts, so this page is not for them.</p>
<h2>Does previous NHS service count?</h2>
<p>Yes. Time with any NHS employer counts towards your 5 or 10 years of leave, and so do earlier periods if you left and came back. Your employer can also choose to count relevant work outside the NHS. If your leave looks too low, ask HR which start date they used.</p>
<h2>NHS annual leave in hours</h2>
<p>If your shifts are not 7.5 hours, your leave should be worked out in hours. This keeps it fair for people on long shifts.</p>
<p><strong>Leave days × your weekly hours ÷ 5 = leave in hours</strong></p>
<p>For example, you work 30 hours a week and have 5 years of service in England. 29 × 30 ÷ 5 = <strong>174 hours</strong> of annual leave. Bank holidays add 8 × 30 ÷ 5 = 48 hours. The total is 222 hours.</p>
${table('Annual leave in hours by contract, England', ['Hours a week', 'Under 5 years', '5 to 9 years', '10 years or more', '8 bank holidays'], [37.5, 34.5, 30, 28, 25, 22.5, 20, 18.75, 15, 11.5, 7.5].map((h) => { const r = [0, 5, 10].map((service) => nhsLeave({ service, hours: h })); return [h, ...r.map((x) => x.leave), r[0].bank]; }))}
<h2>NHS annual leave for 12-hour shifts</h2>
<p>A 12-hour shift usually has an unpaid break, so you are often paid for 11.5 hours. Each shift you take off then uses 11.5 hours of leave. That is why you get fewer days off than someone on 7.5-hour days, but the same number of hours.</p>
${table('How many 11.5-hour shifts your leave covers, England, with 8 bank holidays', ['Hours a week', 'Under 5 years', '5 to 9 years', '10 years or more'], [37.5, 34.5, 30, 23, 11.5].map((h) => [h, ...[0, 5, 10].map((service) => nhsLeave({ service, hours: h, shift: 11.5 }).shifts + ' shifts')]))}
<p>If your break is a different length, change “Paid hours in your usual shift” in the calculator.</p>
<h2>Part-time staff and bank holidays</h2>
<p>Part-time staff get a share of bank holidays, whichever days they work. It is added to your annual leave as one total. If you would normally work on a bank holiday and want it off, you use hours from that total. The handbook says the share is rounded up to the nearest half day.</p>
<h2>Bank holidays in 2026/27 and 2027/28</h2>
<p>Most NHS leave years run from 1 April to 31 March, and Easter moves. In England and Wales there are 10 bank holidays between 1 April 2026 and 31 March 2027, because two Easters fall in that year. There are only 6 in the next leave year. The handbook figure is 8. Ask your employer how it handles this, then change the number in the calculator if needed.</p>
<h2>NHS Scotland and the 36-hour week</h2>
<p>Full-time hours in NHS Scotland went down to 36 a week on 1 April 2026. Leave is still 27, 29 or 33 days, but a full-time day is now 7.2 hours. Leave in hours is therefore slightly lower than it is for 37.5 hours.</p>
<h2>When you reach 5 or 10 years</h2>
<p>Your higher leave starts from the date you reach the service point. If that is part way through the year, work out each part separately. Enter the months before the change, then the months after it, and add the two results. Split the bank holidays between the two as well.</p>
<p>For example, you work full time in England and reach 5 years on 1 October. You get 6 months at 27 days and 6 months at 29 days. That is 13.5 + 14.5 = <strong>28 days</strong>, or ${nhsLeave({ service: 0, hours: 37.5, months: 6 }).leave + nhsLeave({ service: 5, hours: 37.5, months: 6 }).leave} hours.</p>
<h2>Starting or leaving mid-year</h2>
<p>Enter the number of months you will work in this leave year. Some employers count days instead of months, so their figure can be slightly different.</p>
<p>If you leave, take the leave you have already used away from the result. Your employer must pay you for legal holiday you have built up and not taken. If you have taken too much, your employer can only take the money from your final pay if you agreed to this in writing beforehand, for example in your contract.</p>
<h2>What pay do you get on annual leave?</h2>
<p>You should be paid what you would have earned at work, including regular extra pay for nights, weekends and the London supplement. With regular hours, this is usually based on your last 3 months at work. With irregular hours, it is based on the last 52 weeks.</p>
<h2>Can you carry over NHS annual leave?</h2>
<p>There is no single NHS rule, so check your employer’s leave policy. Many set a limit and a date to use it by. The law protects you in two cases. If maternity or other family leave stopped you taking your legal holiday, you can carry it over. If you were off sick, you can carry over up to 20 days of it.</p>
<p>For the legal minimum outside the NHS, use the <a href="/holiday-entitlement-calculator/">holiday entitlement calculator</a>. If your hours are changing, the <a href="/nhs-pay-calculator/">NHS pay calculator</a> shows your new take-home pay. For a job outside the NHS, use the <a href="/pro-rata-salary-calculator/">pro rata salary calculator</a>.</p>`,
    sources: ['nhs', 'holCarry', 'holLeave', 'scotLeave', 'scotHours', 'walesLeave', 'bank'],
  },
  {
    slug: 'nhs-sick-pay-calculator',
    updated: '2027-01-02',
    checked: '2027-01-02',
    nav: 'NHS sick pay',
    title: 'NHS Sick Pay Calculator 2026/27: Full and Half Pay',
    description: 'See how long your NHS full pay and half pay last, with earlier sickness taken off and Statutory Sick Pay shown apart. For all four UK nations.',
    h1: 'NHS sick pay calculator',
    summary: 'Full pay, half pay and the dates they end, for Agenda for Change staff.',
    lead: 'See when your full pay and half pay end, and what you are paid before tax. It takes off sick pay you had in the last 12 months.',
    calc: 'nhsSick',
    example: { nation: 'england', start: '2027-01-11', end: '2027-07-31', serviceBy: 'known', service: '2', before: 'none', band: '5', years: '2', time: 'full', zone: 'none', extras: 0, injury: 'no', pattern: [1, 2, 3, 4, 5] },
    form: `<div class="pair">${date('start', 'First day off sick', '2027-01-11')}${date('end', 'Last day, or your best guess', '2027-07-31')}</div>
${select('nation', 'Where you work', NATIONS.map(([t, v]) => [v, t]), 'england')}
${workDays('Statutory Sick Pay is paid for these days. If your shifts change, tick the number of days you usually work in a week.')}
<div class="pair">${select('serviceBy', 'Your NHS service', [['known', 'I know the total'], ['dates', 'Use my dates']], 'known')}<div data-when="serviceBy:known">${select('service', 'On your first sick day', [['0', 'Under 1 year'], ['1', '1 full year'], ['2', '2 full years'], ['3', '3 or 4 full years'], ['5', '5 full years or more']], '2')}</div></div>
<p class="hint" data-when="serviceBy:known">Count all NHS employers, not just this one. Leave out service before a break of more than 12 months.</p>
<div data-when="serviceBy:dates" hidden>${date('jobStart', 'This job started', '', 'If you moved straight from another NHS employer, use the date you joined that one.')}</div>
<p class="hint" data-when="serviceBy:dates" hidden>Did you leave the NHS and come back? Add the earlier service. If not, leave these empty.</p>
<div class="pair" data-when="serviceBy:dates" hidden>${date('pastStart', 'Earlier service started', '')}${date('pastEnd', 'Earlier service ended', '')}</div>
${select('before', 'Other sickness in the 12 months before', [['none', 'None'], ['dates', 'Yes, I have the dates'], ['totals', 'Yes, I know the total days']], 'none')}
<div data-when="before:dates" hidden><p class="hint">Count weekends. If a period moved from full pay to half pay, enter it as two periods.</p></div>
${[1, 2, 3].map((n) => `<div class="pair" data-when="before:dates" hidden>${date('from' + n, `Period ${n}: first day`, '')}${date('to' + n, `Period ${n}: last day`, '')}</div>
<div data-when="before:dates" hidden>${select('paid' + n, `Period ${n}: how it was paid`, [['full', 'Full pay'], ['half', 'Half pay'], ['none', 'No NHS sick pay (not counted)'], ['excluded', 'Work injury or illness (not counted)'], ['excluded2', 'Injury from a violent crime linked to work (not counted)']], 'full')}</div>`).join('\n')}
<div class="pair" data-when="before:totals" hidden>${num('usedFull', 'Days on full pay', 0, 'Count weekends')}${num('usedHalf', 'Days on half pay', 0, 'Count weekends')}</div>
<div data-when="before:totals" hidden>${num('sspDays', 'Statutory Sick Pay days already used', 0, 'Count working days only, and only sickness that ended 8 weeks or less before this one.')}</div>
<div class="pair">${select('band', 'Pay band', [...NHS_BANDS.map((b) => [b, 'Band ' + b]), ['own', 'Type my own pay']], '5')}<div data-when="band:${NHS_BANDS.join(',')}">${select('years', 'Full years in this band', [['0', 'Under 2'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5 or more']], '2')}</div></div>
<div data-when="band:own" hidden>${num('salary', 'Yearly pay before tax', 33487, 'For your own hours, with any London supplement. Leave out unsocial hours pay.')}</div>
<div class="group" data-when="band:${NHS_BANDS.join(',')}">${select('time', 'Working hours', [['full', 'Full time'], ['part', 'Part time']], 'full')}
<div data-when="time:part" hidden>${num('hours', 'Contracted hours a week', 30)}</div>
<div data-when="nation:england">${select('zone', 'London supplement', [['none', 'None'], ['inner', 'Inner London'], ['outer', 'Outer London'], ['fringe', 'Fringe']], 'none')}</div></div>
${num('extras', 'Regular extra pay a month', 0, 'Nights, weekends and regular on-call. Use your average for the 3 months before you were sick.')}
${select('injury', 'Did your NHS work cause this sickness?', [['no', 'No'], ['yes', 'Yes']], 'no')}`,
    button: 'Work out my NHS sick pay',
    body: `<h2>NHS sick pay entitlement by length of service</h2>
<p>NHS sick pay depends on how long you have worked for the NHS. You get <strong>1 month of full pay and 2 months of half pay</strong> in your first year. This rises to <strong>6 months of full pay and 6 months of half pay</strong> after 5 years. The scale is the same in England, Scotland, Wales and Northern Ireland.</p>
${table('NHS sick pay in any 12 months', ['Your NHS service', 'Full pay', 'Half pay'], [['First year', '1 month', '2 months'], ['Second year', '2 months', '2 months'], ['Third year', '4 months', '4 months'], ['Fourth and fifth years', '5 months', '5 months'], ['After 5 full years', '6 months', '6 months']])}
<p>What counts is your service on the first day you are sick. This page is for Agenda for Change staff. Doctors, dentists and very senior managers have different contracts, and bank workers often do too.</p>
<h2>NHS sick pay and Statutory Sick Pay are different</h2>
<p>NHS sick pay comes from your contract. Statutory Sick Pay (SSP) is the legal minimum, paid for up to 28 weeks. For 2026 to 2027 it is £123.25 a week, or 80% of your average pay if that is lower.</p>
<ul><li><strong>On full pay:</strong> SSP is already inside your full pay. You do not get it on top.</li><li><strong>On half pay:</strong> SSP is added to half pay, but the two together can never be more than full pay.</li><li><strong>After NHS sick pay ends:</strong> you get SSP alone if any of your 28 weeks are left.</li></ul>
<p>SSP starts on your first sick day, so 28 weeks can run out while you are still on half pay. Your pay then drops to half pay only. To check SSP by itself, use the <a href="/statutory-sick-pay-calculator/">Statutory Sick Pay calculator</a>.</p>
<h2>How much you get on half pay</h2>
${table('Full-time basic pay for one month in England, 2026 to 2027, before tax', ['Band, starting pay', 'Full pay', 'Half pay', 'Half pay plus SSP'], ['2', '3', '4', '5', '6', '7', '8a'].map((b) => { const m = nhsPay({ band: b }).basic / 12; return ['Band ' + b, gbp(m), gbp(m / 2), gbp(Math.min(m, m / 2 + (123.25 * 52) / 12))]; }))}
<p>This counts SSP as 52 weeks ÷ 12. For other bands, pay points and normal take-home pay, use the <a href="/nhs-pay-calculator/">NHS pay calculator</a>, or see <a href="/nhs-band-8a-pay/">band 8a pay</a>.</p>
<h2>When does NHS sick pay reset?</h2>
<p>It does not reset on 1 April or on your work anniversary. On the first day of each new absence, your employer looks back over the 12 months before it. Paid sick days in those 12 months are taken off your entitlement. Older days no longer count.</p>
<p>So your entitlement comes back bit by bit, as old sick days pass the 12-month mark. If you have had no paid sickness for 12 months, you have your full entitlement again.</p>
<h3>Example</h3>
<p>You have 5 years of service and go off sick on 11 January 2027. Your employer looks at 11 January 2026 to 10 January 2027. You were off on full pay from 1 December 2025 to 31 January 2026. Only the 21 days from 11 January count. Your 6 months of full pay is 181 days from 11 January, so you have <strong>${exSickUsed.fullDays} days of full pay</strong> left, up to ${day(exSickUsed.fullEnd)}. Six months of half pay follows.</p>
<h2>Sickness that does not count against you</h2>
<p>These earlier absences are not taken off your entitlement:</p>
<ul><li>Sickness you were not paid for.</li><li>An injury or illness caused wholly or mainly by your NHS work.</li><li>An injury from a violent crime that happened off duty but was linked to your job. It must have led to a criminal injuries payment, or missed one only for the reasons the handbook allows.</li></ul>
<p>Your employer decides if an absence fits one of these. Ask for it to be recorded that way, because it affects any sick pay you need later.</p>
<h2>Which NHS service counts</h2>
<p>The handbook calls it reckonable service. It is not the same as your time with your current trust or health board.</p>
<ul><li>Continuous service with any NHS employer counts.</li><li>If you left the NHS and came back, earlier service counts for sick pay when the break was <strong>12 months or less</strong>. We count the time worked, not the break.</li><li>If your job moved out of the NHS to another provider of NHS services and you came back, that time can count too.</li><li>Your employer can choose to count relevant work outside the NHS.</li></ul>
<p>Annual leave is different. For leave, earlier NHS service counts however long the break was. See the <a href="/nhs-annual-leave-calculator/">NHS annual leave calculator</a>.</p>
<h2>Are nights and weekends included?</h2>
<p>This is the main difference between the four nations.</p>
${table('What full pay means when you are sick', ['Nation', 'Regular unsocial hours and other extras'], [['England', 'Not included. Full pay is basic pay plus any London supplement.'], ['Wales', 'Not paid for the first week, then included.'], ['Scotland', 'Included from the first day.'], ['Northern Ireland', 'Included from the first day.']])}
<p>If your NHS work caused the sickness and your employer agrees, extras are included from the first day in England and Wales too. England also protects staff who were in post on 30 June 2018 and have basic pay of £18,160 or less. Pay protection agreed by your employer can be part of full pay in England. If you have it, choose “Type my own pay” and add it in.</p>
<p>In Wales, extras are backdated to the first day if you are diagnosed with a terminal illness. The calculator does not do this. Some ambulance staff are on older terms.</p>
<h2>Worked example: 2 years of service</h2>
<p>You are a full-time band 5 nurse in England, paid ${gbp0(exSickPay.basic)} a year, with 2 full years of service. You are off from 11 January to 31 July 2027 and had no other sickness. You are in your third year, so you get 4 months of each.</p>
${table('Pay before tax, 11 January to 31 July 2027', ['Part', 'Dates', 'Amount'], [['Full pay', `11 January to ${day(exSick.fullEnd)}`, gbp(exSick.sum.full)], ['Half pay plus SSP', `${day(exSick.halfStart)} to 31 July 2027`, gbp(exSick.sum.half)], ['Total', `${exSick.days.full + exSick.days.half} days`, gbp(exSick.total)]])}
<p>SSP lasts 28 weeks, to ${day(exSick.sspEnd)}, so the last week is half pay only. Of the total, ${gbp(exSick.statutory)} is SSP and ${gbp(exSick.contractual)} is NHS sick pay.</p>
<h2>What happens when sick pay runs out</h2>
<p>Your employer can choose to extend full or half pay, for example if you are expected back soon. If you have been off for 12 months in a row, half pay should restart when your employer is late holding the final review meeting. It is not backdated.</p>
<p>Employers can end your job before your sick pay has run out, after looking at other options and following their policy. If this could happen to you, speak to your union or <a href="https://www.acas.org.uk/contact">Acas</a>, or the <a href="https://www.lra.org.uk/">Labour Relations Agency</a> in Northern Ireland.</p>
<p>If your work caused the sickness, ask about injury allowance. It can top up reduced pay to 85% for up to 12 months.</p>
<h2>How we work it out, and what is left out</h2>
<ul><li><strong>Months are an estimate.</strong> The handbook gives months, not days. We count calendar months from your first sick day, then take off earlier sick days one for one, weekends included. Your payroll team may use working days or hours.</li><li><strong>Earlier sickness is an assumption too.</strong> We take days on full pay off full pay, and days on half pay off half pay. The handbook only says to take paid sickness off your entitlement. If taking it all off full pay first would change your result, we show that figure as well.</li><li>NHS pay for a day is your monthly pay ÷ the days in that month.</li><li>SSP is the weekly rate ÷ the days you normally work, as HMRC sets out. You get it only for days you would have worked. Sickness 8 weeks (56 days) or less apart is linked and shares the same 28 weeks.</li><li>We use your yearly pay ÷ 52 as your average weekly pay. HMRC uses what you were paid in about the last 8 weeks.</li><li>We check the full pay limit for each calendar month.</li><li>Your pay stays at today’s rate. A pay rise during your absence would change it.</li><li>All figures are before tax. Tax depends on your pay for the whole year, so we do not guess your take-home pay. Income Tax and National Insurance are taken off sick pay as normal.</li><li>It does not cover injury allowance, compensation from someone else, sport as a job, or money already taken from your pay, such as a lease car.</li></ul>
${table('Rates this page uses', ['Rate', 'Period', 'Status'], [['SSP £123.25 a week', '6 April 2026 to 5 April 2027', 'Final'], ['SSP £127.55 a week', 'From 6 April 2027', 'Proposed, not final'], ['NHS pay in England, Scotland and Wales', '2026 to 2027', 'Published'], ['NHS pay in Northern Ireland', '2025 to 2026', 'Older scale. The 2026 to 2027 one is not published.']])}
<p>Sickness meetings, stages and triggers are not part of sick pay. Each employer has its own policy for those, and Scotland and Wales have national ones. Ask HR for yours.</p>`,
    sources: ['nhs', 'scotBook', 'walesSick', 'ssp', 'sspMan', 'sspe', 'rates', 'next', 'nhsScale', 'scotScale', 'walesScale', 'niScale'],
  },
  {
    slug: 'nhs-redundancy-calculator',
    nav: 'NHS redundancy',
    title: 'NHS Redundancy Calculator 2026/27: Pay and Tax',
    description: 'Work out NHS redundancy pay under Section 16: one month’s pay for each year of service, up to 24 years, with the £80,000 cap and the taxable part.',
    h1: 'NHS redundancy calculator',
    summary: 'Section 16 redundancy pay for Agenda for Change staff, with the taxable part.',
    lead: 'NHS staff usually get a month’s pay for each full year of service. See your payment and how much of it is tax free.',
    calc: 'nhsRedundancy',
    example: { nation: 'england', salary: 39043, hours: 37.5, years: 12 },
    form: `${select('nation', 'Where you work', [['england', 'England'], ['scotland', 'Scotland'], ['wales', 'Wales'], ['ni', 'Northern Ireland']], 'england')}
${num('salary', 'Full-time salary a year', 39043, 'Use the full-time figure for your job, even if you work part time. Include regular unsocial hours pay.')}
<div class="pair">${num('hours', 'Contracted hours a week', 37.5)}${num('years', 'Full years of NHS service', 12)}</div>`,
    button: 'Work out my NHS redundancy pay',
    body: `<h2>How NHS redundancy pay is calculated</h2>
<p>The rules are in Section 16 of the NHS terms and conditions handbook:</p>
<ul><li>You get one month’s pay for each full year of NHS service.</li><li>You need at least 2 years of continuous service.</li><li>No more than 24 years count.</li><li>Part years do not count.</li></ul>
<h3>Example</h3>
<p>You are full time in England on £39,043 and have 12 full years of service. One month’s pay is ${gbp(39043 / 12)}. Multiply it by 12 and you get <strong>${gbp(nhsRedundancy({ salary: 39043, hours: 37.5, years: 12 }).pay)}</strong>.</p>
<h2>The £80,000 cap and £23,000 minimum in England</h2>
<p>In England, full-time pay above £80,000 is counted as £80,000. Full-time pay below £23,000 is counted as £23,000. The most anyone can get is £160,000. Both limits are reduced in line with your hours if you work part time. The handbook sections for Scotland, Wales and Northern Ireland do not have these limits.</p>
<h2>NHS redundancy pay by band</h2>
${table('Full-time staff at the top of the band, England 2026 to 2027, before tax', ['Band', 'Salary', '5 years', '10 years', '20 years'], [['Band 2', 25272], ['Band 3', 27476], ['Band 4', 31157], ['Band 5', 39043], ['Band 6', 48117], ['Band 7', 56515], ['Band 8a', 64750], ['Band 8b', 77368], ['Band 8c', 91609]].map(([b, salary]) => [b, gbp0(salary), ...[5, 10, 20].map((years) => gbp0(Math.round(nhsRedundancy({ salary, hours: 37.5, years }).pay)))]))}
<p>These use basic pay only, and are rounded to the nearest pound. To check your band and pay point, use the <a href="/nhs-pay-calculator/">NHS pay calculator</a>, or see <a href="/nhs-band-7-pay/">band 7 pay</a>.</p>
<h2>Is NHS redundancy pay tax free?</h2>
<p>The first £30,000 is tax free. Anything above that is taxed as income in the year you get it. Pay for notice you did not work and for unused leave is separate, and is taxed.</p>
<h2>What counts as a month’s pay</h2>
<p>A month’s pay is the better of two figures: your yearly salary ÷ 12, or 4.35 × a week’s pay. This calculator uses salary ÷ 12, as NHS Employers does in its own example. Your employer should check both. Regular unsocial hours pay is included. Overtime is normally left out unless your contract guarantees it.</p>
<h2>Which NHS service counts</h2>
<ul><li>To qualify, you need 2 years without a break of a week or more. Different NHS employers can count.</li><li>Once you qualify, earlier NHS service also counts if the break was 12 months or less.</li><li>Service already used for a past redundancy payment does not count again.</li><li>Service in a GP practice does not count automatically, but your employer can choose to include it.</li></ul>
<h2>When you would not get it</h2>
<p>You can lose the payment if you take suitable NHS work that starts within 4 weeks of your job ending, or turn down suitable NHS work without a good reason. You can also lose it if you leave before your notice ends without agreement.</p>
<h2>Voluntary redundancy and MARS</h2>
<p>A mutually agreed resignation scheme (MARS) is not redundancy. Each scheme sets its own payment, so this calculator does not cover it. Local voluntary redundancy schemes can also have their own terms, so check your offer.</p>
<p>If you have a car through your trust, check what you would pay to hand it back early. The <a href="/car-salary-sacrifice-calculator/">car salary sacrifice calculator</a> page explains how these schemes work.</p>
<h2>Taking your pension early</h2>
<p>If you have reached the minimum pension age and have 2 years of membership, you may be able to use your redundancy payment towards taking your NHS pension early. Ask your employer for a written estimate before you decide.</p>
<p>Not in the NHS? Use the <a href="/redundancy-pay-calculator/">redundancy calculator</a> for the legal minimum.</p>`,
    sources: ['nhs', 'nhsred', 'rtax'],
  },
  {
    slug: 'nhs-maternity-pay-calculator',
    updated: '2027-01-02',
    nav: 'NHS maternity',
    title: 'NHS Maternity Pay Calculator 2026/27: Full and Half Pay',
    description: 'See NHS maternity pay week by week: 8 weeks full pay, 18 weeks half pay plus SMP, then 13 weeks SMP. Also shows it spread over 12 months.',
    h1: 'NHS maternity pay calculator',
    summary: 'Full pay, half pay and statutory pay for Agenda for Change staff, week by week.',
    lead: 'Enter your due date, leave date and pay to see your NHS maternity pay for every week. For staff in England, Wales and Northern Ireland.',
    calc: 'nhsMaternity',
    example: { due: '2027-06-16', start: '2027-05-31', pay: 39043, period: 'year' },
    form: `<div class="pair">${date('due', 'Baby’s due date', '2027-06-16')}${date('start', 'First day of leave', '2027-05-31')}</div>
<div class="pair">${num('pay', 'Average pay before tax', 39043)}${period('year')}</div>
<p class="hint">Enter what you are actually paid, including regular unsocial hours pay. If you work part time, use your part-time pay.</p>`,
    button: 'Work out my NHS maternity pay',
    body: `<h2>How much maternity pay the NHS gives</h2>
<p>If you qualify for the NHS scheme and plan to return to work, you get:</p>
${table('NHS maternity pay by week', ['Weeks', 'What you are paid'], [['1 to 8', 'Full pay, with statutory pay included in it'], ['9 to 26', 'Half pay plus Statutory Maternity Pay, up to full pay'], ['27 to 39', 'Statutory Maternity Pay only'], ['40 to 52', 'Unpaid']])}
<p>Statutory Maternity Pay is £194.32 a week for 2026 to 2027. The government has proposed £201.11 from April 2027.</p>
<h2>NHS maternity pay by band</h2>
${table('Full-time staff at the top of the band, England, at 2026 to 2027 rates, before tax', ['Band', 'Week 1 to 8', 'Week 9 to 26', 'Week 27 to 39', 'Total'], [['Band 2', 25272], ['Band 3', 27476], ['Band 4', 31157], ['Band 5', 39043], ['Band 6', 48117], ['Band 7', 56515], ['Band 8a', 64750]].map(([b, pay]) => { const r = nhsMaternity({ due: '2026-07-15', start: '2026-06-29', pay, period: 'year', rates: [{ from: '2026-04-05', rate: 194.32 }] }); return [b, gbp(r.weeks[7].amount), gbp(r.weeks[10].amount), gbp(r.weeks[30].amount), gbp0(Math.round(r.total))]; }))}
<p>The weekly figures use yearly basic pay ÷ 52. For your normal pay after tax and pension, use the <a href="/nhs-pay-calculator/">NHS pay calculator</a>.</p>
<h2>Who can get NHS maternity pay</h2>
<ul><li>You have 12 months of continuous NHS service by the 11th week before the week your baby is due. Different NHS employers can count.</li><li>You tell your employer in writing before the end of the 15th week before the baby is due.</li><li>You plan to return to the NHS for at least 3 months.</li><li>You give your employer your MATB1 form.</li></ul>
<p>If you do not go back to the NHS, you may have to repay the NHS part. You keep your statutory pay. If you do not qualify for the NHS scheme, use the <a href="/maternity-pay-calculator/">maternity pay calculator</a>.</p>
<h2>Spreading NHS maternity pay over 12 months</h2>
<p>You can ask your employer to pay the money in equal amounts across your leave. The total does not change. The calculator shows a rough monthly figure by dividing the total by 12. Your employer’s payroll team can give you the exact amount, or set up a different pattern such as 9 months.</p>
<h2>Pay rises and unsocial hours</h2>
<p>Your full pay is based on your average earnings, worked out in the same way as for Statutory Maternity Pay. If you get a pay award or move to a higher pay point before or during paid leave, your maternity pay should be worked out again.</p>
<h2>NHS Scotland</h2>
<p>NHS Scotland has its own policy. Use its <a href="https://workforce.nhs.scot/calculators/maternity-leave-calculator/">official maternity leave calculator</a>.</p>
<h2>Annual leave while you are away</h2>
<p>You keep building up annual leave during maternity leave. To see how much, use the <a href="/nhs-annual-leave-calculator/">NHS annual leave calculator</a>.</p>
<p>Sickness that is not part of your maternity leave has its own rules. See the <a href="/nhs-sick-pay-calculator/">NHS sick pay calculator</a>.</p>
<h2>NHS lease cars and salary sacrifice</h2>
<p>Salary sacrifice lowers your pay, so it can also lower your maternity pay. This includes a car from an NHS scheme. See the <a href="/car-salary-sacrifice-calculator/">car salary sacrifice calculator</a>, and ask your payroll team how your trust handles it.</p>`,
    sources: ['nhs', 'smp', 'rates', 'next'],
  },
].map((p) => ({ ...p, related: related[p.slug], sources: p.sources.map((k) => src[k]) }));
