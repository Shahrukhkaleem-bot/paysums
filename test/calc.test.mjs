import test from 'node:test';
import assert from 'node:assert/strict';
import { nhsCar, nhsSick, nhsSickFullFirst, nhsSickUsed, nhsSickWindow, nhsReckonable, addMonths, redundancy, redundancyWeeks, proRata, ssp, maternity, maternityDates, validIso, holiday, irregularHoliday, nhsLeave, nhsRedundancy, nhsMaternity, incomeTax, employeeNi, employerNi, loanRepayment, salarySacrifice, pensionContribution, employerCost, carSacrifice, carRate, CAR_YEARS, nhsPay, nhsHourly, nhsPensionRate, NHS_PAY } from '../src/calc.js';

// Expected values marked (gov) come from the tests in GOV.UK's own open source calculators.
test('redundancy matches the GOV.UK test cases (gov)', () => {
  const cases = [
    [430, 45, 12, 350, 4900], [430, 42, 22, 500, 8815], [450, 42, 22, 500, 9225], [430, 41, 4, 1500, 1720],
    [430, 18, 3, 500, 645], [450, 18, 3, 500, 675], [430, 26, 11, 250, 1875], [430, 32, 11, 420, 4410],
    [450, 32, 11, 460, 4725], [430, 34, 15, 386, 5211], [430, 40, 20, 401, 7619], [430, 48, 14, 381, 6667.5],
  ];
  for (const [cap, age, years, pay, want] of cases) assert.equal(redundancy({ cap, age, years, pay }).pay, want);
});
test('redundancy maximum is the published £22,530, or £23,490 in Northern Ireland', () => {
  assert.equal(redundancy({ age: 64, years: 30, pay: 2000 }).pay, 22530);
  assert.equal(redundancy({ age: 64, years: 30, pay: 2000, cap: 783 }).pay, 23490);
});
test('redundancy needs two years; notice is capped at 12 weeks', () => {
  assert.equal(redundancy({ age: 40, years: 1, pay: 500 }).pay, 0);
  assert.equal(redundancy({ age: 40, years: 1, pay: 500 }).noticeWeeks, 1);
  assert.equal(redundancy({ age: 40, years: 7, pay: 500 }).noticeWeeks, 7);
  assert.equal(redundancy({ age: 40, years: 25, pay: 500 }).noticeWeeks, 12);
  assert.equal(redundancyWeeks(61, 20), 30);
});
test('pro rata', () => {
  const r = proRata({ salary: 30000, fullHours: 37.5, hours: 22.5, days: 3 });
  assert.equal(r.annual, 18000);
  assert.equal(r.monthly, 1500);
  assert.equal(r.holidayDays, 16.8);
  assert.equal(r.hourly, 15.38);
  // 18,000: tax (18,000 - 12,570) x 20% = 1,086 and National Insurance 5,430 x 8% = 434.40.
  assert.equal(r.takeHome, 16479.6);
  assert.equal(proRata({ salary: 26000, fullHours: 40, hours: 40, weeks: 44, days: 5 }).annual, 22000);
  assert.equal(proRata({ salary: 1, fullHours: 1, hours: 1, days: 6 }).holidayDays, 28);
});
const MF = [1, 2, 3, 4, 5];
test('SSP matches the GOV.UK worked examples', () => {
  assert.equal(ssp({ start: '2026-06-01', end: '2026-06-03', pattern: MF, pay: 600 }).total, 73.95);
  assert.equal(ssp({ start: '2026-06-01', end: '2026-06-02', pattern: [1, 2, 3, 4], pay: 145 }).total, 58);
  assert.equal(ssp({ start: '2026-06-01', end: '2026-06-03', pattern: MF, pay: 145 }).total, 69.6);
});
test('SSP pays from day one, stops at 28 weeks and uses the new rate from 6 April 2027', () => {
  assert.equal(ssp({ start: '2026-06-01', end: '2026-06-01', pattern: MF, pay: 600 }).total, 24.65);
  const long = ssp({ start: '2026-04-06', end: '2026-12-31', pattern: MF, pay: 600 });
  assert.equal(long.paid, 140);
  assert.equal(long.total, 3451);
  assert.equal(long.reachedLimit, true);
  assert.equal(ssp({ start: '2026-06-01', end: '2026-06-05', pattern: MF, pay: 600, daysAlreadyPaid: 138 }).paid, 2);
  const cross = ssp({ start: '2027-04-05', end: '2027-04-06', pattern: MF, pay: 600 });
  assert.equal(cross.total, 50.16);
  assert.equal(cross.proposed, true);
});
test('SMP matches the GOV.UK test cases (gov)', () => {
  const rates = [{ from: '2012-04-01', rate: 135.45 }, { from: '2013-04-07', rate: 136.78 }];
  const base = { due: '2012-08-03', start: '2012-07-12', rates };
  assert.equal(maternity({ ...base, pay: 120.4 }).total, 4226.04);
  assert.equal(maternity({ ...base, pay: 235.4 }).total, 5741.01);
  assert.equal(maternity({ ...base, pay: 1600 / 2, period: 'month' }).awe, 184.6153846);
});
test('SMP crosses into the proposed April 2027 rate', () => {
  const r = maternity({ due: '2027-02-10', start: '2027-01-25', pay: 600 });
  assert.equal(r.first6, 3240);
  assert.equal(r.weeks[6].amount, 194.32);
  assert.equal(r.weeks[9].from, '2027-03-29');
  assert.equal(r.weeks[9].amount, 194.32);
  assert.equal(r.weeks[10].from, '2027-04-05');
  assert.equal(r.weeks[10].amount, 201.11);
  assert.equal(r.proposed, true);
});
test('maternity dates match the GOV.UK test cases (gov)', () => {
  // Any due date inside the expected week gives the same result.
  for (const [due, qualifying, employed, earliest] of [
    ['2012-04-08', '2011-12-25', '2011-07-09', '2012-01-22'],
    ['2012-07-18', '2012-04-01', '2011-10-15', '2012-04-29'],
    ['2012-09-15', '2012-05-27', '2011-12-10', '2012-06-24'],
  ]) {
    const d = maternityDates(due);
    assert.deepEqual([d.qualifyingStart, d.employedBy, d.earliestLeave], [qualifying, employed, earliest]);
  }
});
test('SSP matches the published 2026 to 2027 daily tables', () => {
  const tables = { 7: [17.61, 35.22, 52.83, 70.43, 88.04, 105.65, 123.25], 6: [20.55, 41.09, 61.63, 82.17, 102.71, 123.25], 4: [30.82, 61.63, 92.44, 123.25] };
  for (const [n, amounts] of Object.entries(tables)) {
    const pattern = [0, 1, 2, 3, 4, 5, 6].slice(0, n);
    amounts.forEach((want, i) => {
      const end = `2026-06-${String(7 + i).padStart(2, '0')}`;
      assert.equal(ssp({ start: '2026-06-07', end, pattern, pay: 600 }).total, want);
    });
  }
});
test('dates are validated', () => {
  assert.equal(validIso('2027-02-29'), false);
  assert.equal(validIso('2028-02-29'), true);
  assert.equal(validIso(''), false);
});
test('holiday days match the GOV.UK test cases (gov)', () => {
  const cases = [
    [5, 'full', '', '', 28], [7, 'full', '', '', 28], [3.5, 'full', '', '', 19.6], [2, 'full', '', '', 11.2], [0.5, 'full', '', '', 2.8],
    [5, 'start', '2019-01-01', '2019-06-01', 16.5], [3, 'start', '2019-04-01', '2019-11-23', 7], [6, 'start', '2019-01-01', '2019-11-14', 5],
    [3, 'start', '2020-08-01', '2021-02-09', 8.5], [5, 'start', '2019-05-01', '2019-09-23', 19], [1, 'start', '2019-07-01', '2020-02-13', 2.5],
    [1, 'start', '2018-04-01', '2018-10-28', 3], [2, 'start', '2018-06-06', '2019-05-10', 1], [4, 'start', '2020-03-01', '2020-03-03', 22.5],
    [5, 'leave', '2019-01-01', '2019-06-01', 11.7], [3, 'leave', '2018-04-01', '2018-11-23', 11], [5, 'leave', '2020-01-01', '2020-06-01', 11.8],
    [3, 'leave', '2019-04-01', '2019-11-23', 10.9], [6, 'leave', '2020-01-01', '2020-08-22', 18], [5, 'leave', '2020-05-01', '2020-10-20', 13.3],
    [6, 'leave', '2019-12-01', '2020-06-18', 15.4], [7, 'leave', '2019-06-01', '2020-03-17', 22.3],
  ];
  for (const [days, year, yearStart, date, want] of cases) assert.equal(holiday({ days, hours: 35, year, yearStart, date }).days, want, `${days} ${year} ${date}`);
});
test('holiday hours match the GOV.UK test cases (gov)', () => {
  const cases = [
    [7, 68, 'full', '', '', 272], [7, 73, 'full', '', '', 292], [5, 57, 'full', '', '', 319.2], [6, 80, 'full', '', '', 373.4], [5, 38, 'full', '', '', 212.8], [4, 40, 'full', '', '', 224],
    [2, 26, 'start', '2019-11-01', '2020-07-14', 52], [5, 49, 'start', '2018-04-01', '2018-09-12', 161.7], [3, 35, 'start', '2019-04-01', '2019-11-08', 81.7],
    [3, 33, 'leave', '2018-11-01', '2019-07-10', 127.6], [7, 73, 'leave', '2019-10-01', '2020-03-18', 135.7],
  ];
  for (const [days, hours, year, yearStart, date, want] of cases) assert.equal(holiday({ days, hours, year, yearStart, date }).hours, want, `${days} ${hours} ${year}`);
  for (const [worked, want] of [[30, 4], [12, 1], [60, 7]]) assert.equal(irregularHoliday({ worked }).hours, want);
  assert.equal(irregularHoliday({ worked: 60, earned: 500 }).rolledUp, 60.35);
});
test('NHS leave matches published full-time hours in Wales (255 + 60) and Scotland’s 7.2 hour day', () => {
  const wales = nhsLeave({ nation: 'wales', service: 10, hours: 37.5 });
  assert.deepEqual([wales.leave, wales.bank], [255, 60]);
  assert.equal(nhsLeave({ nation: 'scotland', service: 0, hours: 36 }).leave, 194.4);
  assert.equal(nhsLeave({ service: 5, hours: 30 }).total, 222);
});
test('NHS redundancy matches the NHS Employers example, the cap and the minimum', () => {
  assert.equal(nhsRedundancy({ salary: 100000, hours: 18.75, years: 30 }).pay, 80000);
  assert.equal(nhsRedundancy({ salary: 100000, hours: 37.5, years: 30 }).pay, 160000);
  assert.equal(nhsRedundancy({ salary: 20000, hours: 37.5, years: 12 }).pay, 23000);
  assert.equal(nhsRedundancy({ nation: 'wales', salary: 96000, hours: 37.5, years: 10 }).pay, 80000);
  assert.equal(nhsRedundancy({ salary: 30000, hours: 37.5, years: 1 }).pay, 0);
});
test('NHS maternity: full pay, half plus SMP capped at full pay, then SMP', () => {
  const rates = [{ from: '2026-04-05', rate: 194.32 }];
  const r = nhsMaternity({ due: '2026-07-15', start: '2026-06-29', pay: 800, rates });
  assert.deepEqual([0, 7, 8, 25, 26, 38].map((i) => r.weeks[i].amount), [800, 800, 594.32, 594.32, 194.32, 194.32]);
  assert.equal(r.total, 19623.92);
  assert.equal(nhsMaternity({ due: '2026-07-15', start: '2026-06-29', pay: 300, rates }).weeks[10].amount, 300);
});

test('income tax, National Insurance and loans match sums worked out by hand from the published bands', () => {
  assert.equal(incomeTax(12570), 0);
  assert.equal(incomeTax(35000), 4486);
  assert.equal(incomeTax(50270), 7540);
  assert.equal(incomeTax(110000), 33432); // allowance cut to 7,570
  assert.equal(incomeTax(150000), 53703); // no allowance
  assert.equal(incomeTax(35000, 'scotland'), 4501.07);
  assert.equal(incomeTax(75000, 'scotland'), Number((753.73 + 2597.8 + 2968.56 + 13161.96).toFixed(2)));
  assert.equal(employeeNi(35000), 1794.4);
  assert.equal(employeeNi(60000), 3210.6);
  assert.equal(employerNi(35000), 4500);
  assert.equal(loanRepayment(42000, '1'), 1359); // GOV.UK example
  assert.equal(loanRepayment(20000, '1'), 0);
});
test('salary sacrifice: pension, car, high earners and the 2029 limit', () => {
  const p = salarySacrifice({ salary: 35000, amount: 5, unit: 'percent', share: 1 });
  assert.deepEqual([p.given, p.taxSaved, p.niSaved, p.saved, p.drop, p.employerSaved, p.added], [1750, 350, 140, 490, 1260, 262.5, 262.5]);
  assert.equal(p.before, 28719.6);
  assert.equal(p.after, 27459.6);
  assert.equal(p.ni2029, 0);
  const c = salarySacrifice({ salary: 50000, amount: 500, unit: 'month', type: 'car', listPrice: 35000 });
  assert.deepEqual([c.benefit, c.taxSaved, c.niSaved, c.carTax, c.drop], [1400, 1200, 480, 280, 4600]);
  const h = salarySacrifice({ salary: 110000, amount: 10000 });
  assert.deepEqual([h.taxSaved, h.niSaved, h.allowanceGain, h.ni2029], [6000, 200, 5000, 160]);
  const loan = salarySacrifice({ salary: 35000, amount: 1000, loan: '2' });
  assert.equal(loan.loanLess, 90);
  assert.equal(loan.drop, 630);
  assert.equal(salarySacrifice({ salary: 35000, amount: 5000 }).ni2029, 240);
  assert.equal(salarySacrifice({ salary: 24784.5, amount: 1000, hours: 37.5 }).hourly, 12.2);
});

test('pension contributions match the GOV.UK examples', () => {
  // GOV.UK: you put in 40, tax relief 10, employer 30, total 80
  const g = pensionContribution({ salary: 1000, employee: 5, employer: 3, basis: 'all', method: 'source' });
  assert.deepEqual([g.drop, g.added, g.company, g.total], [40, 10, 30, 80]);
  // GOV.UK: earning 60,270 and paying 12,000 (15,000 with relief), claim 20% of 10,000
  const c = pensionContribution({ salary: 60270, employee: (15000 / 60270) * 100, employer: 0, basis: 'all', method: 'source' });
  assert.deepEqual([c.own, c.claim], [15000, 2000]);
  const n = pensionContribution({ salary: 30000, employee: 5, employer: 3 });
  assert.deepEqual([n.base, n.own, n.company, n.total, n.drop], [23760, 1188, 712.8, 1900.8, 950.4]);
  assert.equal(pensionContribution({ salary: 90000, employee: 5, employer: 3 }).base, 44030);
  assert.equal(pensionContribution({ salary: 11000, employee: 5, employer: 3 }).taxSaved, 0);
  const s = pensionContribution({ salary: 35000, employee: 5, employer: 3, basis: 'all', method: 'sacrifice' });
  assert.equal(s.drop, salarySacrifice({ salary: 35000, amount: 1750 }).drop);
});
test('employer cost: National Insurance, pension, allowance and lower-rate staff', () => {
  const r = employerCost({ salary: 30000 });
  assert.deepEqual([r.ni, r.pensionCost, r.total, r.above], [3750, 712.8, 34462.8, 14.9]);
  assert.equal(r.hourly, 19.81); // 34,462.80 / (46.4 x 37.5)
  const three = employerCost({ salary: 30000, staff: 3, allowanceClaimed: true });
  assert.deepEqual([three.ni, three.relief, three.total], [11250, 10500, 92888.4]);
  assert.equal(employerCost({ salary: 30000, category: 'reduced' }).ni, 0);
  assert.equal(employerCost({ salary: 60270, category: 'reduced' }).ni, 1500);
  assert.equal(employerCost({ salary: 4000, allowanceClaimed: true }).ni, 0);
});

test('car tax percentages match every row of the Budget 2026 table', () => {
  const official = [
    [{ type: 'electric' }, [4, 5, 7, 9, 10]],
    [{ type: 'plugin', range: 130 }, [4, 5, 18, 19, 20]],
    [{ type: 'plugin', range: 70 }, [7, 8, 18, 19, 20]],
    [{ type: 'plugin', range: 40 }, [10, 11, 18, 19, 20]],
    [{ type: 'plugin', range: 30 }, [14, 15, 18, 19, 20]],
    [{ type: 'plugin', range: 29 }, [16, 17, 18, 19, 20]],
    [{ type: 'other', co2: 54 }, [17, 18, 19, 20, 21]],
    [{ type: 'other', co2: 59 }, [18, 19, 20, 21, 22]],
    [{ type: 'other', co2: 64 }, [19, 20, 21, 22, 23]],
    [{ type: 'other', co2: 69 }, [20, 21, 22, 23, 24]],
    [{ type: 'other', co2: 74 }, [21, 21, 22, 23, 24]],
    [{ type: 'other', co2: 79 }, [21, 21, 22, 23, 24]],
    [{ type: 'other', co2: 84 }, [22, 22, 23, 24, 25]],
    [{ type: 'other', co2: 89 }, [23, 23, 24, 25, 26]],
    [{ type: 'other', co2: 94 }, [24, 24, 25, 26, 27]],
    [{ type: 'other', co2: 99 }, [25, 25, 26, 27, 28]],
    [{ type: 'other', co2: 104 }, [26, 26, 27, 28, 29]],
    [{ type: 'other', co2: 109 }, [27, 27, 28, 29, 30]],
    [{ type: 'other', co2: 114 }, [28, 28, 29, 30, 31]],
    [{ type: 'other', co2: 119 }, [29, 29, 30, 31, 32]],
    [{ type: 'other', co2: 124 }, [30, 30, 31, 32, 33]],
    [{ type: 'other', co2: 129 }, [31, 31, 32, 33, 34]],
    [{ type: 'other', co2: 134 }, [32, 32, 33, 34, 35]],
    [{ type: 'other', co2: 139 }, [33, 33, 34, 35, 36]],
    [{ type: 'other', co2: 144 }, [34, 34, 35, 36, 37]],
    [{ type: 'other', co2: 149 }, [35, 35, 36, 37, 38]],
    [{ type: 'other', co2: 154 }, [36, 36, 37, 38, 39]],
    [{ type: 'other', co2: 159 }, [37, 37, 38, 39, 40]],
    [{ type: 'other', co2: 160 }, [37, 37, 38, 39, 40]],
  ];
  for (const [car, rates] of official) assert.deepEqual(CAR_YEARS.map((y) => carRate(y, car)), rates, JSON.stringify(car));
});
test('car salary sacrifice: electric, over 75g/km, and same answer as the main calculator', () => {
  const e = carSacrifice({ salary: 40000, monthly: 450, listPrice: 32000 });
  assert.deepEqual([e.given, e.taxSaved, e.niSaved, e.years[0].carTax, e.years[0].cost], [5400, 1080, 432, 256, 4144]);
  assert.deepEqual(e.years.map((y) => y.carTax), [256, 320, 448, 576]);
  const main = salarySacrifice({ salary: 60000, amount: 500, unit: 'month', type: 'car', listPrice: 35000 });
  assert.equal(carSacrifice({ salary: 60000, monthly: 500, listPrice: 35000 }).years[0].cost, main.drop);
  const p = carSacrifice({ salary: 40000, monthly: 450, listPrice: 20000, type: 'other', co2: 110 });
  assert.deepEqual([p.years[0].rate, p.years[0].taxable, p.payTaxed], [28, 5600, false]); // car value above the 5,400 given up
  const q = carSacrifice({ salary: 40000, monthly: 500, listPrice: 20000, type: 'other', co2: 110 });
  assert.deepEqual([q.years[0].taxable, q.payTaxed, q.years[0].cost], [6000, true, 5520]); // only National Insurance saved
});

test('NHS hourly rates match every published pay point', () => {
  const published = {
    england: { 2: [12.92, 12.92], 3: [13.17, 14.05], 4: [14.52, 15.93], 5: [16.4, 17.69, 19.97], 6: [20.44, 21.57, 24.61], 7: [25.26, 26.56, 28.9], '8a': [29.42, 30.9, 33.11], '8b': [34.05, 36.26, 39.57], '8c': [40.66, 43.14, 46.85], '8d': [48.26, 51.21, 55.65], 9: [57.68, 61.16, 66.37] },
    ni: { 2: [12.51, 12.51], 3: [12.75, 13.6], 4: [14.06, 15.43], 5: [15.88, 17.13, 19.33], 6: [19.78, 20.88, 23.82], 7: [24.45, 25.71, 27.98], '8a': [28.48, 29.91, 32.06], '8b': [32.96, 35.1, 38.3], '8c': [39.36, 41.76, 45.35], '8d': [46.71, 49.58, 53.87], 9: [55.84, 59.2, 64.25] },
    scotland: { 2: [14.22, 15.44], 3: [15.5, 16.73], 4: [16.8, 18.27], 5: [18.4, 19.66, 22.93], 6: [23.03, 24.04, 28.06], 7: [28.15, 29.23, 32.74], '8a': [34.69, 37.45], '8b': [40.96, 43.82], '8c': [48.38, 51.85], '8d': [57.43, 59.89], 9: [67.93, 70.88] },
  };
  for (const [nation, bands] of Object.entries(published)) {
    for (const [band, rates] of Object.entries(bands)) assert.deepEqual(NHS_PAY[nation][band].map(([, pay]) => nhsHourly(pay, nation)), rates, `${nation} ${band}`);
  }
});
test('NHS London pay matches every published total to the pound', () => {
  const published = {
    inner: { 2: [31066, 31066], 3: [31554, 33270], 4: [34186, 37389], 5: [38488, 41511, 46852], 6: [47951, 50604, 56863], 7: [58133, 60678, 65261], '8a': [66274, 69163, 73496], '8b': [75328, 79642, 86114], '8c': [88250, 93092, 100355], '8d': [103102, 108886, 117560], 9: [121528, 128329, 138529] },
    outer: { 2: [30142, 30142], 3: [30630, 32346], 4: [33262, 36027], 5: [36943, 39781, 44900], 6: [45953, 48307, 54254], 7: [55524, 58069, 62652], '8a': [63665, 66554, 70887], '8b': [72719, 77033, 83505], '8c': [85641, 90483, 97746], '8d': [100493, 106277, 114951], 9: [118919, 125720, 135920] },
    fringe: { 2: [26618, 26618], 3: [27106, 28850], 4: [29812, 32715], 5: [33677, 36322, 40996], 6: [41957, 44279, 50387], 7: [51657, 54202, 58785], '8a': [59798, 62687, 67020], '8b': [68852, 73166, 79638], '8c': [81774, 86616, 93879], '8d': [96626, 102410, 111084], 9: [115052, 121853, 132053] },
  };
  for (const [zone, bands] of Object.entries(published)) {
    for (const [band, totals] of Object.entries(bands)) {
      NHS_PAY.england[band].forEach(([years], i) => {
        const r = nhsPay({ band, years, zone });
        assert.ok(Math.abs(r.basic + r.london - totals[i]) <= 1, `${zone} ${band} ${years}: ${r.basic + r.london} not ${totals[i]}`);
      });
    }
  }
});
test('NHS take-home pay: worked by hand, pension limits, part time, nights and Scotland', () => {
  // 32,073 x 8.3% = 2,662.06; (32,073 - 2,662.06 - 12,570) x 20% = 3,368.19; (32,073 - 12,570) x 8% = 1,560.24
  const r = nhsPay({ band: '5' });
  assert.deepEqual([r.pensionPaid, r.tax, r.ni, r.takeHome], [2662.06, 3368.19, 1560.24, 24482.51]);
  assert.deepEqual([13259.99, 13260, 28854.99, 28855, 35155, 35156, 52778, 52779, 67668, 67669].map((p) => nhsPensionRate('england', p)), [5.2, 6.5, 6.5, 8.3, 8.3, 9.8, 9.8, 10.7, 10.7, 12.5]);
  assert.deepEqual([13330, 13331, 28988, 34303, 43039, 45135, 54863, 59370, 83027].map((p) => nhsPensionRate('scotland', p)), [5.7, 6.4, 7, 8.7, 9.8, 10.5, 11.2, 11.6, 12.7]);
  const half = nhsPay({ band: '6', years: 5, hours: 18.75, zone: 'inner' });
  assert.deepEqual([half.basic, half.london, half.pensionRate], [24058.5, 4373, 6.5]);
  // 7.5 night hours and 7.5 Sunday hours a week at +30% and +60%: 32,073 / 37.5 x 6.75
  assert.equal(nhsPay({ band: '5', nights: 7.5, sundays: 7.5 }).unsocial, 5773.14);
  const s = nhsPay({ nation: 'scotland', band: '5' });
  assert.deepEqual([s.pensionRate, s.tax], [8.7, incomeTax(34544 - 3005.33, 'scotland')]);
  assert.deepEqual([nhsPay({ nation: 'ni', band: '2' }).salary, nhsPay({ nation: 'ni', band: '2' }).toppedUp], [24853, true]);
  for (const nation of ['england', 'scotland', 'wales']) assert.equal(nhsPay({ nation, band: '2' }).toppedUp, false);
  assert.equal(nhsPay({ band: '5', loan: '2' }).repay, 241.92);
  assert.deepEqual([0, 2, 3, 4, 5].map((years) => nhsPay({ band: '5', years }).salary), [32073, 34592, 34592, 39043, 39043]);
  assert.deepEqual([0, 2, 3].map((years) => nhsPay({ band: '4', years }).salary), [28392, 28392, 31157]);
});
test('NHS car: pension, tax and the minimum wage limit', () => {
  // Band 5 start, £400 a month, £30,000 electric car, worked by hand.
  // Before: 32,073 - pension 8.3% 2,662.06 - tax 3,368.19 - NI 1,560.24 = 24,482.51.
  // After: 27,273 - pension 6.5% 1,772.75 - tax on 26,700.25 2,826.05 - NI 1,176.24 = 21,497.96.
  const r = nhsCar({ band: '5', monthly: 400, listPrice: 30000 });
  assert.deepEqual([r.before, r.after, r.years[0].cost, r.years[0].carTax], [24482.51, 21497.96, 2984.55, 240]);
  assert.deepEqual([r.rateBefore, r.pensionRate, r.pensionLost], [8.3, 6.5, 88.89]);
  // The parts add up to the cost.
  assert.equal(Math.round((r.given - r.taxSaved - r.niSaved - r.pensionLess + r.years[0].carTax) * 100), Math.round(r.years[0].cost * 100));
  const b2 = nhsCar({ band: '2', monthly: 200, listPrice: 25000 });
  assert.ok(b2.hourly < 12.71 && b2.roomNow < 50);
  assert.equal(nhsCar({ band: '5', monthly: 400, listPrice: 30000, pension: false }).pensionLost, 0);
  for (const nation of ['scotland', 'wales', 'ni']) assert.ok(nhsCar({ nation, band: '6', monthly: 400, listPrice: 30000 }).years[3].cost > 2000);
});

// NHS sick pay: no official worked example exists, so these are worked by hand from handbook sections 12 and 14.
const S = { start: '2027-01-11', end: '2027-07-31', basic: 36000 };
test('NHS sick pay: months of full and half pay at every level of service', () => {
  for (const [years, full, half, fullEnd, halfEnd] of [
    [0, 1, 2, '2027-02-10', '2027-04-10'], [1, 2, 2, '2027-03-10', '2027-05-10'], [2, 4, 4, '2027-05-10', '2027-09-10'],
    [3, 5, 5, '2027-06-10', '2027-11-10'], [4, 5, 5, '2027-06-10', '2027-11-10'], [5, 6, 6, '2027-07-10', '2028-01-10'], [30, 6, 6, '2027-07-10', '2028-01-10'],
  ]) {
    const r = nhsSick({ ...S, years });
    assert.deepEqual([r.fullMonths, r.halfMonths, r.fullEnd, r.halfEnd], [full, half, fullEnd, halfEnd], `${years} years`);
  }
});
test('NHS sick pay: reckonable service, not only the current job', () => {
  const on = '2027-01-11';
  // The anniversary starts the next year of service; the day before does not.
  assert.equal(nhsReckonable({ jobStart: '2026-01-11', on }).years, 1);
  assert.equal(nhsReckonable({ jobStart: '2026-01-12', on }).years, 0);
  assert.equal(nhsReckonable({ jobStart: '2022-01-11', on }).years, 5);
  assert.equal(nhsReckonable({ jobStart: '2022-01-12', on }).years, 4);
  assert.equal(nhsReckonable({ jobStart: '2027-01-11', on }).years, 0);
  // Break of exactly 12 months counts, one day more does not. The break is not service.
  const back = { jobStart: '2026-01-01', earlierStart: '2020-01-01', on };
  assert.deepEqual(nhsReckonable({ ...back, earlierEnd: '2024-12-31' }), { years: 6, from: '2020-12-31', earlierCounts: true });
  assert.deepEqual(nhsReckonable({ ...back, earlierEnd: '2024-12-30' }), { years: 1, from: '2026-01-01', earlierCounts: false });
  assert.equal(nhsReckonable({ ...back, earlierEnd: '2025-12-31' }).years, 7);
});
test('NHS sick pay: the 12 months looked at end the day before the first sick day', () => {
  assert.deepEqual(nhsSickWindow('2027-01-11'), { from: '2026-01-11', to: '2027-01-10' });
  assert.deepEqual(nhsSickWindow('2028-02-29'), { from: '2027-03-01', to: '2028-02-28' });
  assert.deepEqual(nhsSickWindow('2028-03-01'), { from: '2027-03-01', to: '2028-02-29' });
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2027-08-31', 6), '2028-02-29');
  const used = (from, to, paid = 'full') => { const r = nhsSickUsed('2027-01-11', [{ from, to, paid }]); return [r.full, r.half, r.ignored]; };
  assert.deepEqual(used('2025-12-01', '2026-01-10'), [0, 0, 41]); // all too old
  assert.deepEqual(used('2026-01-11', '2026-01-11'), [1, 0, 0]); // first day that counts
  assert.deepEqual(used('2025-12-01', '2026-01-31'), [21, 0, 41]); // crosses the edge
  assert.deepEqual(used('2026-06-01', '2026-06-30', 'half'), [0, 30, 0]);
});
test('NHS sick pay: unpaid and excluded sickness is not deducted', () => {
  const list = [
    { from: '2026-03-01', to: '2026-03-10', paid: 'full' }, { from: '2026-04-01', to: '2026-04-20', paid: 'excluded' },
    { from: '2026-06-01', to: '2026-06-05', paid: 'none' }, { from: '2026-08-01', to: '2026-08-07', paid: 'half' },
  ];
  const r = nhsSickUsed('2027-01-11', list);
  assert.deepEqual([r.full, r.half, r.ignored], [10, 7, 25]);
  const s = nhsSick({ ...S, years: 2, usedFull: r.full, usedHalf: r.half });
  // 120 - 10 days of full pay from 11 January, then 4 months less 7 days of half pay.
  assert.deepEqual([s.fullDays, s.fullEnd, s.halfDays, s.halfEnd], [110, '2027-04-30', 116, '2027-08-24']);
});
test('NHS sick pay: earlier sickness can use up full pay, half pay or both', () => {
  const noFull = nhsSick({ ...S, years: 0, usedFull: 31 });
  assert.deepEqual([noFull.fullDays, noFull.halfStart, noFull.halfEnd], [0, '2027-01-11', '2027-03-10']);
  const none = nhsSick({ ...S, end: '2027-01-17', years: 0, usedFull: 40, usedHalf: 100 });
  assert.deepEqual([none.fullDays, none.halfDays, none.days.ssp, none.total, none.contractual], [0, 0, 7, 123.25, 0]);
});
test('NHS sick pay: amounts, and SSP kept apart from NHS sick pay', () => {
  // £36,000 a year is £3,000 a month. First year: full pay 11 Jan to 10 Feb, half pay 11 Feb to 10 Apr.
  const r = nhsSick({ ...S, years: 0 });
  assert.equal(r.sum.full, 3103.69); // 3000 x 21/31 + 3000 x 10/28
  // 1500 x (18/28 + 1 + 10/30) = 2964.29, plus SSP for working days: 38 at 24.65 and 4 at 25.51
  assert.equal(r.sum.half, 4003.03);
  // SSP alone from 11 April to Friday 23 July, the end of 28 weeks: 15 weeks at 127.55
  assert.deepEqual([r.sspEnd, r.days.ssp, r.sum.ssp, r.days.none], ['2027-07-23', 104, 1913.25, 8]);
  assert.equal(r.total, 9019.97);
  // 61 working days at 24.65 and 79 at 25.51
  assert.equal(r.statutory, 3518.94);
  assert.equal(r.contractual, 5501.03);
  assert.equal(r.proposed, true);
  // Full pay already contains SSP, so a full month is never more than normal pay.
  assert.equal(nhsSick({ ...S, start: '2026-06-01', end: '2026-06-30', years: 5 }).total, 3000);
});
test('NHS sick pay: half pay plus SSP never passes full pay', () => {
  const low = { years: 5, start: '2026-06-01', end: '2026-06-30', usedFull: 366 };
  // £6,000 a year: £500 a month. Half is £250, SSP is 80% of £115.38 a week, so the cap applies.
  const r = nhsSick({ ...low, basic: 6000 });
  assert.deepEqual([r.total, r.capped], [500, true]);
  const high = nhsSick({ ...low, basic: 36000 });
  assert.deepEqual([high.total, high.capped], [2042.3, false]); // 1500 + 22 x 24.65
  for (let basic = 1000; basic <= 60000; basic += 500) assert.ok(nhsSick({ ...low, basic }).total <= basic / 12 + 0.005, `${basic}`);
});
test('NHS sick pay: SSP stops after 28 weeks, counting linked sickness', () => {
  const r = nhsSick({ years: 5, start: '2026-06-01', end: '2027-05-31', basic: 36000 });
  assert.equal(r.sspEnd, '2026-12-11');
  const late = nhsSick({ years: 5, start: '2026-06-01', end: '2027-04-30', basic: 36000 }).sum.half - nhsSick({ years: 5, start: '2026-06-01', end: '2027-03-31', basic: 36000 }).sum.half;
  assert.equal(Math.round(late * 100) / 100, 1500); // half pay only
  const link = (to) => nhsSickUsed('2027-01-11', [{ from: '2026-10-01', to, paid: 'excluded' }]).sspUsed;
  assert.equal(link('2026-11-15'), 32); // 56 days between: linked
  assert.equal(link('2026-11-14'), 0); // 57 days between: not linked
  assert.equal(nhsSick({ ...S, years: 0, sspUsed: 140 }).statutory, 0);
});
test('NHS sick pay: extras in each nation, and work injuries', () => {
  const week2 = { years: 5, start: '2026-06-01', end: '2026-06-30', basic: 36000, extras: 300 };
  const total = (more) => nhsSick({ ...week2, ...more }).total;
  assert.equal(total({ nation: 'england' }), 3000);
  assert.equal(total({ nation: 'scotland' }), 3300);
  assert.equal(total({ nation: 'ni' }), 3300);
  assert.equal(total({ nation: 'wales' }), 3230); // 23 of 30 days
  assert.equal(total({ nation: 'england', workInjury: true }), 3300);
  assert.equal(total({ nation: 'wales', workInjury: true }), 3300);
});

// HMRC, "Work out your employee's Statutory Sick Pay manually", examples 1 to 4. In the NHS calculator, all NHS sick pay is used up, so only SSP is left.
test('SSP: all four HMRC worked examples, in both sick pay calculators', () => {
  for (const [awe, n, days, want] of [[185, 5, 3, 73.95], [185, 6, 4, 82.17], [145, 4, 2, 58], [145, 5, 3, 69.6]]) {
    const pattern = [1, 2, 3, 4, 5, 6].slice(0, n);
    const when = { start: '2026-06-01', end: `2026-06-0${days}`, pattern };
    assert.equal(ssp({ ...when, pay: awe }).total, want);
    assert.equal(nhsSick({ ...when, years: 0, basic: awe * 52, usedFull: 366, usedHalf: 366 }).total, want);
  }
  // Example 2 rounds the daily rate first and says 82.16. HMRC's own 2026 to 2027 rate table says 82.17 for the same case. We follow the table.
  assert.equal(Math.round(4 * 20.54 * 100) / 100, 82.16);
});
test('NHS sick pay: linked sickness shares one 28-week limit', () => {
  const spell = (from, to) => ({ from, to, paid: 'full' });
  const used = (...list) => nhsSickUsed('2027-01-11', list).sspUsed;
  assert.equal(used(spell('2026-11-02', '2026-11-15')), 10); // gap of 56 days
  assert.equal(used(spell('2026-11-01', '2026-11-14')), 0); // gap of 57 days
  // A chain: each gap is 56 days, so all three are one period. Break the last link and only the near one counts.
  assert.equal(used(spell('2026-11-09', '2026-11-15'), spell('2026-09-07', '2026-09-13')), 10);
  assert.equal(used(spell('2026-11-09', '2026-11-15'), spell('2026-09-06', '2026-09-12')), 5);
  // 130 of 140 days used: 2 more weeks. All 140 used: none. Three-day weeks have 84 days.
  const left = (sspUsed, pattern = [1, 2, 3, 4, 5]) => nhsSick({ ...S, end: '2027-03-31', years: 5, usedFull: 366, usedHalf: 366, sspUsed, pattern });
  assert.deepEqual([left(130).total, left(130).sspEnd], [246.5, '2027-01-22']);
  assert.deepEqual([left(140).total, left(140).sspEnd], [0, null]);
  assert.deepEqual([left(81, [1, 2, 3]).total, left(81, [1, 2, 3]).sspEnd], [123.25, '2027-01-13']);
  assert.equal(nhsSickUsed('2027-01-11', [spell('2026-01-01', '2026-12-31')]).sspUsed, 140);
});
test('NHS sick pay: SSP is the same as in the Statutory Sick Pay calculator', () => {
  for (const pattern of [[1, 2, 3, 4, 5], [1, 2, 3], [6, 0], [0, 1, 2, 3, 4, 5, 6]]) for (const end of ['2027-01-11', '2027-02-17', '2027-04-08', '2027-12-31']) {
    assert.equal(nhsSick({ ...S, years: 1, end, pattern }).statutory, ssp({ start: S.start, end, pattern, pay: 36000, period: 'year' }).total);
  }
});
test('NHS sick pay: the other way to take off earlier sickness', () => {
  // 5 years from 11 January: 181 days of full pay. 30 half-pay days used.
  const input = { ...S, years: 5, usedFull: 0, usedHalf: 30 };
  const ours = nhsSick(input);
  const other = nhsSickFullFirst(input, ours.fullEntitled);
  assert.deepEqual([ours.fullDays, ours.halfDays], [181, 154]);
  assert.deepEqual([other.fullDays, other.fullEnd], [151, '2027-06-10']);
  // Nothing differs when only full pay was used and some is left.
  const plain = { ...S, years: 5, usedFull: 21 };
  assert.deepEqual(nhsSickFullFirst(plain, 181), nhsSick(plain));
  // Full pay used beyond the entitlement goes on to half pay in the other reading.
  const over = { ...S, years: 0, usedFull: 41 };
  assert.deepEqual([nhsSick(over).halfDays, nhsSickFullFirst(over, 31).halfDays], [59, 49]);
});

test('NHS band 8a: every published 2026 to 2027 pay point, and 2025 to 2026 in Northern Ireland', () => {
  // [years in band, salary, hourly rate] from NHS Employers, PCS(AFC)2026/1, AfC(W) 02/2026 and HSC (AfC) 06/2025.
  const scales = {
    england: [[0, 57528, 29.42], [1, 57528, 29.42], [2, 60417, 30.9], [4, 60417, 30.9], [5, 64750, 33.11]],
    scotland: [[0, 65125], [2, 65125], [4, 65125], [5, 70303]],
    wales: [[0, 58379], [2, 61317], [5, 65723]],
    ni: [[0, 55690, 28.48], [2, 58487, 29.91], [5, 62682, 32.06]],
  };
  for (const [nation, rows] of Object.entries(scales)) for (const [years, salary, hourly] of rows) {
    const r = nhsPay({ nation, band: '8a', years });
    assert.equal(r.salary, salary, `${nation} ${years}`);
    if (hourly) assert.equal(r.hourly, hourly, `${nation} ${years}`);
  }
});
test('NHS band 8a: 40% is a marginal rate, worked by hand', () => {
  // Start: 57,528 less 10.7% pension = 51,372.50. Tax 37,700 x 20% + 1,102.50 x 40%. National Insurance 37,700 x 8% + 7,258 x 2%.
  const r = nhsPay({ band: '8a' });
  assert.deepEqual([r.pensionRate, r.pensionPaid, r.tax, r.ni, r.takeHome], [10.7, 6155.5, 7981, 3161.16, 40230.34]);
  // Top: 64,750 less 6,928.25 = 57,821.75, so 7,551.75 is taxed at 40%.
  const top = nhsPay({ band: '8a', years: 5 });
  assert.deepEqual([top.pensionPaid, top.tax, top.ni, top.takeHome], [6928.25, 10560.7, 3305.6, 43955.45]);
  // One more pound of taxable pay above 50,270 costs 40p, and below it 20p.
  assert.equal(Math.round((incomeTax(50271) - incomeTax(50270)) * 100), 40);
  assert.equal(Math.round((incomeTax(50270) - incomeTax(50269)) * 100), 20);
  // No pension: 7,258 is above the limit, not the whole salary.
  assert.equal(nhsPay({ band: '8a', pension: false }).tax, 10443.2);
});
test('NHS band 8a: the pension rate moves at 67,669, which Inner London pay crosses', () => {
  assert.deepEqual([0, 2, 5].map((years) => nhsPay({ band: '8a', years, zone: 'inner' }).pensionRate), [10.7, 12.5, 12.5]);
  assert.deepEqual([0, 2, 5].map((years) => nhsPay({ band: '8a', years, zone: 'outer' }).pensionRate), [10.7, 10.7, 12.5]);
  assert.deepEqual([nhsPensionRate('england', 67668), nhsPensionRate('england', 67669)], [10.7, 12.5]);
});
test('NHS band 8a in Scotland: two pay points and Scottish Income Tax, worked by hand', () => {
  assert.deepEqual(NHS_PAY.scotland['8a'], [[0, 65125], [5, 70303]]);
  // 65,125 less 11.6% = 57,570.50. Slices: 3,967 at 19%, 12,989 at 20%, 14,136 at 21% and 13,908.50 at 42%.
  const r = nhsPay({ nation: 'scotland', band: '8a' });
  assert.deepEqual([r.pensionRate, r.pensionPaid, r.tax, r.ni, r.takeHome], [11.6, 7554.5, 12161.66, 3313.1, 42095.74]);
  // 70,303 less 8,155.15 = 62,147.85, so 18,485.85 is taxed at 42%.
  const top = nhsPay({ nation: 'scotland', band: '8a', years: 5 });
  assert.deepEqual([top.tax, top.ni, top.takeHome], [14084.15, 3416.66, 44647.04]);
  for (const [edge, pence] of [[16537, 20], [29526, 21], [43662, 42], [75000, 45]]) assert.equal(Math.round((incomeTax(edge + 1, 'scotland') - incomeTax(edge, 'scotland')) * 100), pence);
});
test('NHS band 8a: the figures quoted for Inner London and for tax as a share of salary', () => {
  const [a, b] = [0, 2].map((years) => nhsPay({ band: '8a', years, zone: 'inner' }));
  assert.deepEqual([b.gross - a.gross, Math.round(b.takeHome - a.takeHome)], [2889, 743]);
  const r = nhsPay({ band: '8a' });
  assert.equal(((r.tax / r.gross) * 100).toFixed(1), '13.9');
});
