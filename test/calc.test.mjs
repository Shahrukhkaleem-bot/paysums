import test from 'node:test';
import assert from 'node:assert/strict';
import { redundancy, redundancyWeeks, proRata, ssp, maternity, maternityDates, validIso, holiday, irregularHoliday, nhsLeave, nhsRedundancy, nhsMaternity } from '../src/calc.js';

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
