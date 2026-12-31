import test from 'node:test';
import assert from 'node:assert/strict';
import { redundancy, redundancyWeeks, proRata, ssp, maternity, maternityDates, validIso, holiday, irregularHoliday, nhsLeave, nhsRedundancy, nhsMaternity, incomeTax, employeeNi, employerNi, loanRepayment, salarySacrifice, pensionContribution, employerCost, carSacrifice, carRate, CAR_YEARS } from '../src/calc.js';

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
