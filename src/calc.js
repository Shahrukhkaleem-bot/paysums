// All official figures live here. Update once a year from GOV.UK, then run the tests.
export const RATES = {
  redundancyCap: {
    gb: { 2026: 751, 2025: 719 },
    ni: { 2026: 783, 2025: 749 },
  },
  // Flat weekly SSP by start date. The 2027 row is a published proposal.
  ssp: [
    { from: '2026-04-06', rate: 123.25 },
    { from: '2027-04-06', rate: 127.55, proposed: true },
  ],
  // SMP changes on the first Sunday in April (moved to the weekday the leave starts on).
  smp: [
    { from: '2025-04-06', rate: 187.18 },
    { from: '2026-04-05', rate: 194.32 },
    { from: '2027-04-04', rate: 201.11, proposed: true },
  ],
  smpThreshold: [
    { from: '2025-04-06', rate: 125 },
    { from: '2026-04-06', rate: 129 },
    { from: '2027-04-06', rate: 133, proposed: true },
  ],
  minimumWage21: { april2026: 12.71, april2027: 13.21 },
};
const LAST_KNOWN_DAY = '2028-04-01';

const DAY = 86400000;
export const toDate = (iso) => new Date(iso + 'T00:00:00Z');
export const toIso = (date) => date.toISOString().slice(0, 10);
export const addDays = (iso, n) => toIso(new Date(toDate(iso).getTime() + n * DAY));
const weekday = (iso) => toDate(iso).getUTCDay();
const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY);
const round = (n, places) => Number(Math.round(Number(n + 'e' + places)) + 'e-' + places);
const penceUp = (n) => Math.ceil(round(n, 7) * 100 - 1e-7) / 100;
const latest = (table, iso) => table.filter((r) => r.from <= iso).pop();

export function validIso(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return false;
  const d = toDate(iso);
  return !Number.isNaN(d.getTime()) && toIso(d) === iso;
}

export function weeklyPay(amount, period) {
  if (period === 'year') return amount / 52;
  if (period === 'month') return (amount * 12) / 52;
  return amount;
}

export function redundancyWeeks(age, years) {
  let weeks = 0;
  for (let i = 0, a = age; i < Math.min(20, years); i++, a--) weeks += a <= 22 ? 0.5 : a <= 41 ? 1 : 1.5;
  return weeks;
}

export function redundancy({ age, years, pay, period = 'week', cap = RATES.redundancyCap.gb[2026] }) {
  const weekly = weeklyPay(pay, period);
  const used = Math.min(weekly, cap);
  const eligible = years >= 2;
  const weeks = eligible ? redundancyWeeks(age, years) : 0;
  const noticeWeeks = years >= 2 ? Math.min(12, years) : 1;
  return {
    eligible, weeks, weekly, used, cap,
    capped: weekly > cap,
    countedYears: Math.min(20, years),
    pay: round(weeks * used, 2),
    noticeWeeks,
    noticePay: round(noticeWeeks * weekly, 2),
  };
}

export function proRata({ salary, fullHours, hours, weeks = 52, days = 0, nation = 'uk' }) {
  const annual = (salary * hours * weeks) / (fullHours * 52);
  return {
    annual: round(annual, 2),
    monthly: round(annual / 12, 2),
    weekly: round(annual / weeks, 2),
    hourly: round(salary / (52 * fullHours), 2),
    takeHome: round(annual - incomeTax(annual, nation) - employeeNi(annual), 2),
    share: round((annual / salary) * 100, 1),
    holidayDays: round(Math.min(28, days * 5.6), 1),
  };
}

export function ssp({ start, end, pattern, pay, period = 'week', daysAlreadyPaid = 0 }) {
  const awe = weeklyPay(pay, period);
  const n = pattern.length;
  let left = Math.max(0, 28 * n - daysAlreadyPaid);
  let missed = 0;
  let paid = 0;
  let total = 0;
  let week = 0;
  let proposed = false;
  for (let d = start; d <= end; d = addDays(d, 1)) {
    if (pattern.includes(weekday(d))) {
      missed++;
      if (left > 0) {
        const row = latest(RATES.ssp, d);
        const rate = Math.min(awe * 0.8, row.rate);
        if (row.proposed && awe * 0.8 > RATES.ssp[0].rate) proposed = true;
        // HMRC cuts the daily rate to four decimals, then rounds each week's total up to a penny.
        week += Math.floor(round((rate / n) * 10000, 6)) / 10000;
        left--;
        paid++;
      }
    }
    if (weekday(d) === 6 || d === end) {
      total += penceUp(week);
      week = 0;
    }
  }
  const firstRate = Math.min(awe * 0.8, latest(RATES.ssp, start).rate);
  return {
    awe, missed, paid, total: round(total, 2), proposed,
    weeklyRate: round(firstRate, 2),
    usesEarnings: awe * 0.8 < latest(RATES.ssp, start).rate,
    dailyRate: penceUp(Math.floor(round((firstRate / n) * 10000, 6)) / 10000),
    reachedLimit: paid < missed,
  };
}

export function maternityDates(due) {
  const weekOfBirth = addDays(due, -weekday(due));
  const qualifyingStart = addDays(weekOfBirth, -105);
  const qualifyingEnd = addDays(qualifyingStart, 6);
  return {
    qualifyingStart, qualifyingEnd,
    employedBy: addDays(qualifyingEnd, -175),
    earliestLeave: addDays(weekOfBirth, -77),
  };
}

export function maternity({ due, start, pay, period = 'week', rates = RATES.smp }) {
  const awe = Math.floor(weeklyPay(pay, period) * 1e7 + 1e-3) / 1e7;
  const ninety = Math.floor(awe * 0.9 * 1e7 + 1e-3) / 1e7;
  const dates = maternityDates(due);
  const thresholdRow = latest(RATES.smpThreshold, dates.qualifyingEnd) || RATES.smpThreshold[0];
  const weeks = [];
  let proposed = false;
  for (let i = 0; i < 39; i++) {
    const from = addDays(start, i * 7);
    const row = rates.filter((r) => addDays(r.from, weekday(start)) <= from).pop() || rates[0];
    const amount = penceUp(i < 6 ? ninety : Math.min(ninety, row.rate));
    if (i >= 6 && row.proposed && ninety > row.rate - 10) proposed = true;
    weeks.push({ from, to: addDays(from, 6), amount });
  }
  const sum = (list) => round(list.reduce((t, w) => t + w.amount, 0), 2);
  const payEnd = addDays(start, 39 * 7 - 1);
  return {
    ...dates, awe, weeks, proposed,
    threshold: thresholdRow.rate,
    thresholdProposed: !!thresholdRow.proposed,
    eligible: awe >= thresholdRow.rate,
    total: sum(weeks), first6: sum(weeks.slice(0, 6)), last33: sum(weeks.slice(6)),
    payEnd,
    leaveEnd: addDays(start, 52 * 7 - 1),
    payNotice: addDays(start, -28),
    beyondKnownRates: payEnd > LAST_KNOWN_DAY,
    tooEarly: start < dates.earliestLeave,
    tooLate: daysBetween(due, start) > 21,
  };
}

const ceil1 = (n) => Math.ceil(round(n * 10, 6)) / 10;
const yearLater = (iso) => {
  const d = toDate(iso);
  return toIso(new Date(Date.UTC(d.getUTCFullYear() + 1, d.getUTCMonth(), d.getUTCDate())));
};
export const inLeaveYear = (yearStart, iso) => iso >= yearStart && iso < yearLater(yearStart);

// Same method as the GOV.UK calculator. year: 'full', 'start' (joined part way) or 'leave' (left part way).
export function holiday({ days, hours, year = 'full', yearStart, date }) {
  let fraction = 1;
  if (year === 'start') {
    const end = toDate(addDays(yearLater(yearStart), -1));
    const s = toDate(date);
    const months = 12 * (end.getUTCFullYear() - s.getUTCFullYear()) + end.getUTCMonth() - s.getUTCMonth();
    fraction = (months + (end.getUTCDate() >= s.getUTCDate() ? 1 : 0)) / 12;
  } else if (year === 'leave') {
    fraction = (daysBetween(yearStart, date) + 1) / daysBetween(yearStart, yearLater(yearStart));
  }
  const exact = round(Math.min(28, 5.6 * days) * fraction, 10);
  const due = year === 'start' ? Math.ceil(round(exact * 2, 8)) / 2 : exact;
  return { fraction, days: ceil1(due), hours: ceil1((due * hours) / days) };
}
export function irregularHoliday({ worked, earned = 0 }) {
  return { hours: Math.round(round(worked * 0.1207, 8)), rolledUp: round(earned * 0.1207, 2) };
}

// NHS terms and conditions handbook, version 63, sections 13, 15 and 16.
export const NHS = {
  leaveDays: { england: [27, 29, 33], wales: [28, 30, 34], scotland: [27, 29, 33], ni: [27, 29, 33] },
  fullTimeHours: { england: 37.5, wales: 37.5, scotland: 36, ni: 37.5 },
  redundancyFloor: 23000,
  redundancyCap: 80000,
};
export function nhsLeave({ nation = 'england', service = 0, hours, publicDays = 8, months = 12, shift = 7.5 }) {
  const tier = service >= 10 ? 2 : service >= 5 ? 1 : 0;
  const days = NHS.leaveDays[nation][tier];
  const leave = ((days * hours) / 5) * (months / 12);
  const bank = (publicDays * hours) / 5;
  return { days, leave: round(leave, 2), bank: round(bank, 2), total: round(leave + bank, 2), shifts: round((leave + bank) / shift, 1) };
}
export function nhsRedundancy({ nation = 'england', salary, hours, years }) {
  const limits = nation === 'england';
  const used = limits ? Math.min(NHS.redundancyCap, Math.max(NHS.redundancyFloor, salary)) : salary;
  const eligible = years >= 2;
  const counted = eligible ? Math.min(24, years) : 0;
  const month = (used / 12) * (hours / NHS.fullTimeHours[nation]);
  const pay = round(month * counted, 2);
  return { eligible, counted, used, month: round(month, 2), pay, over: Math.max(0, round(pay - 30000, 2)) };
}
export function nhsMaternity(input) {
  const base = maternity(input);
  const half = base.awe / 2;
  const weeks = base.weeks.map((w, i) => ({
    ...w,
    amount: round(i < 8 ? Math.max(base.awe, w.amount) : i < 26 ? Math.min(base.awe, half + w.amount) : w.amount, 2),
  }));
  const sum = (a, b) => round(weeks.slice(a, b).reduce((t, w) => t + w.amount, 0), 2);
  return {
    ...base, weeks, full: sum(0, 8), half: sum(8, 26), statutory: sum(26, 39), total: sum(0, 39),
    statutoryOnly: base.total, serviceBy: addDays(base.earliestLeave, -365),
  };
}

// 2026 to 2027 Income Tax, National Insurance and student loan figures, all yearly.
export const TAX = {
  allowance: 12570,
  taperFrom: 100000,
  // [top of band above the Personal Allowance, rate]
  bands: {
    uk: [[37700, 0.2], [125140, 0.4], [Infinity, 0.45]],
    scotland: [[3967, 0.19], [16956, 0.2], [31092, 0.21], [62430, 0.42], [125140, 0.45], [Infinity, 0.48]],
  },
  ni: { from: 12570, upper: 50270, main: 0.08, above: 0.02 },
  employerNi: { from: 5000, rate: 0.15 },
  loans: { 1: [26900, 0.09], 2: [29385, 0.09], 4: [33795, 0.09], 5: [25000, 0.09], pg: [21000, 0.06] },
  pensionNiLimit2029: 2000,
  pension: { from: 6240, to: 50270, trigger: 10000, employer: 3, total: 8 },
  employmentAllowance: 10500,
};
export const allowance = (income) => Math.max(0, TAX.allowance - Math.floor(Math.max(0, income - TAX.taperFrom) / 2));
export function incomeTax(income, nation = 'uk') {
  const taxable = Math.max(0, income - allowance(income));
  let tax = 0, low = 0;
  for (const [top, rate] of TAX.bands[nation]) {
    if (taxable > low) tax += (Math.min(taxable, top) - low) * rate;
    low = top;
  }
  return round(tax, 2);
}
export const employeeNi = (pay) => round(
  Math.max(0, Math.min(pay, TAX.ni.upper) - TAX.ni.from) * TAX.ni.main + Math.max(0, pay - TAX.ni.upper) * TAX.ni.above, 2);
export const employerNi = (pay) => round(Math.max(0, pay - TAX.employerNi.from) * TAX.employerNi.rate, 2);
export const loanRepayment = (pay, plan) => (TAX.loans[plan] ? round(Math.max(0, pay - TAX.loans[plan][0]) * TAX.loans[plan][1], 2) : 0);

export function salarySacrifice({ salary, amount, unit = 'year', type = 'pension', nation = 'uk', loan = 'none', listPrice = 0, share = 0, hours = 37.5 }) {
  const given = round(unit === 'percent' ? (salary * amount) / 100 : unit === 'month' ? amount * 12 : amount, 2);
  const pay = round(salary - given, 2);
  const benefit = type === 'car' ? Math.floor((listPrice * carRate(2026, { type: 'electric' })) / 100) : 0;
  const taxSaved = round(incomeTax(salary, nation) - incomeTax(pay, nation), 2);
  const carTax = round(incomeTax(pay + benefit, nation) - incomeTax(pay, nation), 2);
  const niSaved = round(employeeNi(salary) - employeeNi(pay), 2);
  const loanLess = round(loanRepayment(salary, loan) - loanRepayment(pay, loan), 2);
  const before = round(salary - incomeTax(salary, nation) - employeeNi(salary) - loanRepayment(salary, loan), 2);
  const drop = round(given - taxSaved - niSaved - loanLess + carTax, 2);
  const employerSaved = round(employerNi(salary) - employerNi(pay), 2);
  const added = type === 'pension' ? round(employerSaved * share, 2) : 0;
  const limit = TAX.pensionNiLimit2029;
  return {
    given, pay, benefit, taxSaved, carTax, niSaved, loanLess, before, drop, employerSaved, added,
    after: round(before - drop, 2),
    saved: round(taxSaved + niSaved - carTax, 2),
    allowanceGain: allowance(pay + benefit) - allowance(salary),
    hourly: round(pay / 52 / hours, 2),
    ni2029: type === 'pension' && given > limit ? round(employeeNi(salary - limit) - employeeNi(pay), 2) : 0,
  };
}

export const pensionablePay = (salary, basis) => (basis === 'all' ? salary
  : Math.max(0, Math.min(salary, TAX.pension.to) - TAX.pension.from));
// Employee percentages include tax relief, as the legal 5% does.
export function pensionContribution({ salary, employee, employer, basis = 'band', method = 'net', nation = 'uk' }) {
  const base = pensionablePay(salary, basis);
  const own = round((base * employee) / 100, 2);
  const company = round((base * employer) / 100, 2);
  const taxSaved = round(incomeTax(salary, nation) - incomeTax(salary - own, nation), 2);
  const niSaved = method === 'sacrifice' ? round(employeeNi(salary) - employeeNi(salary - own), 2) : 0;
  const added = method === 'source' ? round(own * 0.2, 2) : 0;
  const drop = method === 'source' ? round(own - added, 2) : round(own - taxSaved - niSaved, 2);
  return {
    base, own, company, taxSaved, niSaved, added, drop,
    total: round(own + company, 2),
    claim: method === 'source' ? Math.max(0, round(taxSaved - added, 2)) : 0,
  };
}

export function employerCost({ salary, staff = 1, pension = 3, basis = 'band', category = 'standard', allowanceClaimed = false, other = 0, hours = 37.5 }) {
  const each = category === 'reduced' ? round(Math.max(0, salary - TAX.ni.upper) * TAX.employerNi.rate, 2) : employerNi(salary);
  const ni = round(each * staff, 2);
  const relief = allowanceClaimed ? Math.min(ni, TAX.employmentAllowance) : 0;
  const pay = round(salary * staff, 2);
  const pensionCost = round(round((pensionablePay(salary, basis) * pension) / 100, 2) * staff, 2);
  const extras = round(other * staff, 2);
  const total = round(pay + ni - relief + pensionCost + extras, 2);
  return {
    pay, ni, relief, pensionCost, extras, total,
    perPerson: round(total / staff, 2),
    above: round(((total - pay) / pay) * 100, 1),
    hourly: round(total / staff / ((52 - 5.6) * hours), 2),
  };
}

// Company car tax percentages by the year each tax year starts, from Budget 2026 Annex A.
export const CAR_YEARS = [2026, 2027, 2028, 2029, 2030];
const ELECTRIC = [4, 5, 7, 9, 10];
const PLUG_IN = [[130, 4, 5], [70, 7, 8], [40, 10, 11], [30, 14, 15], [0, 16, 17]]; // [electric miles, 2026, 2027]
const CAR_CAP = [37, 37, 38, 39, 40];
export function carRate(year, { type, range = 0, co2 = 0 }) {
  const i = CAR_YEARS.indexOf(year);
  if (type === 'electric') return ELECTRIC[i];
  if (type === 'plugin') return i < 2 ? PLUG_IN.find(([miles]) => range >= miles)[i + 1] : 16 + i;
  const base = co2 >= 70 ? 21 + Math.floor((Math.max(co2, 75) - 75) / 5) : 18 + Math.floor((co2 - 50) / 5);
  return Math.min(CAR_CAP[i], i === 0 ? (co2 >= 70 ? base : base - 1) : base + i - 1);
}
export function carSacrifice({ salary, monthly, listPrice, type = 'electric', range = 0, co2 = 0, nation = 'uk', hours = 37.5 }) {
  const given = round(monthly * 12, 2);
  const pay = round(salary - given, 2);
  const taxSaved = round(incomeTax(salary, nation) - incomeTax(pay, nation), 2);
  const niSaved = round(employeeNi(salary) - employeeNi(pay), 2);
  // Above 75g/km the pay given up is taxed instead, if it is higher (HMRC manual EIM44070).
  const payTaxed = type === 'other' && co2 > 75;
  const years = CAR_YEARS.slice(0, 4).map((year) => {
    const rate = carRate(year, { type, range, co2 });
    const value = Math.floor((listPrice * rate) / 100);
    const taxable = payTaxed ? Math.max(value, given) : value;
    const carTax = round(incomeTax(pay + taxable, nation) - incomeTax(pay, nation), 2);
    return { year, rate, taxable, carTax, cost: round(given - taxSaved - niSaved + carTax, 2) };
  });
  const before = round(salary - incomeTax(salary, nation) - employeeNi(salary), 2);
  return {
    given, pay, taxSaved, niSaved, years, before, payTaxed: payTaxed && years[0].taxable === given,
    after: round(before - years[0].cost, 2), hourly: round(pay / 52 / hours, 2),
  };
}

// Agenda for Change basic pay a year. Each step is [full years in the band, salary].
const steps = (two, three) => ([lo, mid, hi]) => (hi ? [[0, lo], [2, mid], [two, hi]] : [[0, lo], [three, mid]]);
const scale = (rows) => ({
  2: [[0, rows[2][0]], [2, rows[2][1]]], 3: steps(0, 2)(rows[3]), 4: steps(0, 3)(rows[4]), 5: steps(4, 5)(rows[5]),
  ...Object.fromEntries(['6', '7', '8a', '8b', '8c', '8d', '9'].map((b) => [b, steps(5, 5)(rows[b])])),
});
export const NHS_PAY = {
  england: scale({ 2: [25272, 25272], 3: [25760, 27476], 4: [28392, 31157], 5: [32073, 34592, 39043], 6: [39959, 42170, 48117], 7: [49387, 51932, 56515], '8a': [57528, 60417, 64750], '8b': [66582, 70896, 77368], '8c': [79504, 84346, 91609], '8d': [94356, 100140, 108814], 9: [112782, 119583, 129783] }),
  scotland: scale({ 2: [26696, 28988], 3: [29103, 31409], 4: [31537, 34303], 5: [34544, 36911, 43039], 6: [43231, 45135, 52679], 7: [52845, 54863, 61466], '8a': [65125, 70303], '8b': [76888, 82251], '8c': [90808, 97338], '8d': [107810, 112426], 9: [127521, 133044] }),
  wales: scale({ 2: [26300, 26300], 3: [26813, 27890], 4: [28819, 31626], 5: [32557, 35114, 39631], 6: [40559, 42805, 48841], 7: [50129, 52712, 57365], '8a': [58379, 61317, 65723], '8b': [67583, 71952, 78530], '8c': [80698, 85611, 92984], '8d': [95773, 101643, 110448], 9: [114475, 121377, 131732] }),
  // Still the 2025 to 2026 scale: no 2026 to 2027 award had been made when this was checked.
  ni: scale({ 2: [24465, 24465], 3: [24937, 26598], 4: [27485, 30162], 5: [31049, 33487, 37796], 6: [38682, 40823, 46580], 7: [47810, 50273, 54710], '8a': [55690, 58487, 62682], '8b': [64455, 68631, 74896], '8c': [76965, 81652, 88682], '8d': [91342, 96941, 105337], 9: [109179, 115763, 125637] }),
};
// [pensionable pay from, percentage of all pensionable pay]
const TIERS = [13260, 28855, 35156, 52779, 67669];
const tiers = (rates) => rates.map((r, i) => [i ? TIERS[i - 1] : 0, r]);
export const NHS_PENSION = {
  england: tiers([5.2, 6.5, 8.3, 9.8, 10.7, 12.5]),
  wales: tiers([5.2, 6.5, 8.3, 9.8, 10.7, 12.5]),
  ni: tiers([5.2, 6.7, 8.5, 10, 10.9, 12.7]),
  scotland: [[0, 5.7], [13331, 6.4], [28988, 7], [34303, 8.7], [43039, 9.8], [45135, 10.5], [54863, 11.2], [59370, 11.6], [83027, 12.7]],
};
export const HCAS = { inner: [0.2, 5794, 8746], outer: [0.15, 4870, 6137], fringe: [0.05, 1346, 2270] };
// Extra on top of the hourly rate: [nights and Saturdays, Sundays and public holidays]
export const unsocialRate = (nation, band) => (nation === 'scotland' ? { 2: [44, 88], 3: [37, 74] } : { 2: [41, 83], 3: [35, 69] })[band] || [30, 60];
const YEAR_WEEKS = 365 / 7;
export const nhsHourly = (salary, nation = 'england') => round(salary / YEAR_WEEKS / NHS.fullTimeHours[nation], 2);
export const nhsPensionRate = (nation, pay) => NHS_PENSION[nation].filter(([from]) => Math.floor(pay) >= from).pop()[1];

export function nhsPay({ nation = 'england', band = '5', years = 0, hours, zone = 'none', nights = 0, sundays = 0, pension = true, loan = 'none' }) {
  const fullHours = NHS.fullTimeHours[nation];
  const share = (hours || fullHours) / fullHours;
  const scaleSalary = NHS_PAY[nation][band].filter(([from]) => years >= from).pop()[1];
  // Pay cannot be below the minimum wage, even where the scale is.
  const salary = Math.max(scaleSalary, Math.ceil(RATES.minimumWage21.april2026 * YEAR_WEEKS * fullHours));
  const basic = round(salary * share, 2);
  const [rate, low, high] = nation === 'england' && HCAS[zone] ? HCAS[zone] : [0, 0, 0];
  const london = round(Math.min(high, Math.max(low, salary * rate)) * share, 2);
  const [night, sunday] = unsocialRate(nation, band);
  const unsocial = round((salary / fullHours) * ((nights * night + sundays * sunday) / 100), 2);
  const gross = round(basic + london + unsocial, 2);
  const pensionRate = pension ? nhsPensionRate(nation, gross) : 0;
  const pensionPaid = round((gross * pensionRate) / 100, 2);
  const tax = incomeTax(gross - pensionPaid, nation === 'scotland' ? 'scotland' : 'uk');
  const ni = employeeNi(gross);
  const repay = loanRepayment(gross, loan);
  return {
    salary, basic, london, unsocial, gross, pensionRate, pensionPaid, tax, ni, repay,
    toppedUp: salary > scaleSalary, scaleSalary,
    hourly: nhsHourly(salary, nation),
    takeHome: round(gross - pensionPaid - tax - ni - repay, 2),
  };
}

// The 2015 NHS Pension Scheme adds 1/54 of each year's pensionable pay, in all four nations.
export function nhsCar({ nation = 'england', band = '5', years = 0, hours, type = 'electric', range = 0, monthly, listPrice, pension = true }) {
  const weekly = hours || NHS.fullTimeHours[nation];
  const base = nhsPay({ nation, band, years, hours: weekly, pension });
  const given = round(monthly * 12, 2);
  const pay = round(base.gross - given, 2);
  const area = nation === 'scotland' ? 'scotland' : 'uk';
  const pensionRate = pension ? nhsPensionRate(nation, pay) : 0;
  const pensionPaid = round((pay * pensionRate) / 100, 2);
  const tax = incomeTax(pay - pensionPaid, area);
  const ni = employeeNi(pay);
  const before = base.takeHome;
  const costs = CAR_YEARS.slice(0, 4).map((year) => {
    const rate = carRate(year, { type, range });
    const carTax = round(incomeTax(pay - pensionPaid + Math.floor((listPrice * rate) / 100), area) - tax, 2);
    return { year, rate, carTax, cost: round(before - (pay - pensionPaid - tax - carTax - ni), 2) };
  });
  const room = (wage) => Math.max(0, Math.floor((base.gross - wage * YEAR_WEEKS * weekly) / 12));
  return {
    gross: base.gross, given, pay, before, pensionRate, rateBefore: base.pensionRate, years: costs,
    taxSaved: round(base.tax - tax, 2), niSaved: round(base.ni - ni, 2), pensionLess: round(base.pensionPaid - pensionPaid, 2),
    after: round(before - costs[0].cost, 2),
    pensionLost: pension ? round(given / 54, 2) : 0,
    hourly: round(pay / YEAR_WEEKS / weekly, 2),
    roomNow: room(RATES.minimumWage21.april2026), roomNext: room(RATES.minimumWage21.april2027),
  };
}

// --- NHS contractual sick pay: handbook sections 12 and 14 ---
// [completed years of reckonable service, months on full pay, months on half pay]
export const NHS_SICK_SCALE = [[0, 1, 2], [1, 2, 2], [2, 4, 4], [3, 5, 5], [5, 6, 6]];
const MON_FRI = [1, 2, 3, 4, 5];

export function addMonths(iso, n) {
  const d = toDate(iso);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0)).getUTCDate();
  return toIso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, Math.min(d.getUTCDate(), last))));
}
const fullYears = (from, to) => {
  let n = 0;
  while (addMonths(from, 12 * (n + 1)) <= to) n++;
  return n;
};

// An earlier NHS job counts for sick pay if the break after it was 12 months or less (12.5). The break itself does not.
export function nhsReckonable({ jobStart, earlierStart, earlierEnd, on }) {
  const counts = !!earlierStart && addDays(jobStart, -1) < addMonths(addDays(earlierEnd, 1), 12);
  const from = counts ? addDays(jobStart, -(daysBetween(earlierStart, earlierEnd) + 1)) : jobStart;
  return { years: fullYears(from, on), from, earlierCounts: counts };
}

// The 12 months immediately before the first day of sickness (14.7, or 14.6 in Scotland and Northern Ireland).
export function nhsSickWindow(start) {
  const back = addMonths(start, -12);
  return { from: back.slice(8) === start.slice(8) ? back : addDays(back, 1), to: addDays(start, -1) };
}

// earlier: [{ from, to, paid: 'full' | 'half' | 'none' | 'excluded' }]. Only paid sickness that is not excluded is deducted.
export function nhsSickUsed(start, earlier, pattern = MON_FRI) {
  const w = nhsSickWindow(start);
  const used = { full: 0, half: 0 };
  let ignored = 0;
  for (const p of earlier) {
    const from = p.from > w.from ? p.from : w.from;
    const days = p.to < from ? 0 : daysBetween(from, p.to) + 1;
    if (p.paid in used) used[p.paid] += days;
    ignored += daysBetween(p.from, p.to) + 1 - (p.paid in used ? days : 0);
  }
  // Statutory Sick Pay links spells that are 8 weeks or less apart, whatever the NHS scheme does with them.
  let sspUsed = 0;
  let linkedFrom = null;
  let next = start;
  for (const p of [...earlier].sort((a, b) => (a.from < b.from ? 1 : -1))) {
    if (daysBetween(p.to, next) - 1 > 56) break;
    for (let d = p.from; d <= p.to; d = addDays(d, 1)) if (pattern.includes(weekday(d))) sspUsed++;
    linkedFrom = p.from;
    next = p.from;
  }
  return { ...used, ignored, sspUsed: Math.min(28 * pattern.length, sspUsed), linkedFrom, window: w };
}

const daysInMonth = (iso) => Number(addDays(addMonths(iso.slice(0, 8) + '01', 1), -1).slice(8));

// basic is pay a year for the contracted hours, with any London supplement. extras is regular extra pay a month.
// pattern holds the normal working days, which Statutory Sick Pay is paid for. sspUsed counts days already paid in linked sickness.
export function nhsSick({ nation = 'england', years, start, end, basic, extras = 0, workInjury = false, usedFull = 0, usedHalf = 0, sspUsed = 0, pattern = MON_FRI }) {
  const [, fullMonths, halfMonths] = NHS_SICK_SCALE.filter(([from]) => years >= from).pop();
  // Months become calendar days by date, then days already used come off each part.
  const fullEntitled = daysBetween(start, addMonths(start, fullMonths));
  const fullDays = Math.max(0, fullEntitled - usedFull);
  const halfStart = addDays(start, fullDays);
  const halfDays = Math.max(0, daysBetween(halfStart, addMonths(halfStart, halfMonths)) - usedHalf);
  const nilStart = addDays(halfStart, halfDays);
  const extrasFrom = workInjury || nation === 'scotland' || nation === 'ni' ? start : nation === 'wales' ? addDays(start, 7) : null;

  // The day the 28 weeks of Statutory Sick Pay run out if the sickness goes on.
  let sspEnd = null;
  for (let d = start, left = 28 * pattern.length - sspUsed; left > 0; d = addDays(d, 1)) if (pattern.includes(weekday(d))) { left--; sspEnd = d; }
  const sspTo = (to) => ssp({ start, end: to, pattern, pay: basic + extras * 12, period: 'year', daysAlreadyPaid: sspUsed });

  // Split the absence into runs of days in the same calendar month and the same part of the scheme.
  const runs = [];
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const part = d < halfStart ? 'full' : d < nilStart ? 'half' : sspEnd && d <= sspEnd ? 'ssp' : 'none';
    const pay = (basic / 12 + (extrasFrom && d >= extrasFrom ? extras : 0)) / daysInMonth(d);
    const last = runs.at(-1);
    if (last && last.part === part && last.to.slice(0, 7) === d.slice(0, 7)) Object.assign(last, { to: d, pay: last.pay + pay, days: last.days + 1 });
    else runs.push({ part, to: d, pay, days: 1 });
  }
  const sum = { full: 0, half: 0, ssp: 0, none: 0 };
  const days = { full: 0, half: 0, ssp: 0, none: 0 };
  let paidSsp = 0;
  let capped = false;
  for (const r of runs) {
    const total = sspTo(r.to).total;
    const statutory = total - paidSsp;
    paidSsp = total;
    days[r.part] += r.days;
    // Half pay and Statutory Sick Pay together can never be more than full pay (14.6, or 14.5). Nobody gets less than the statutory amount.
    if (r.part === 'half' && r.pay / 2 + statutory > r.pay) capped = true;
    const nhs = r.part === 'full' ? r.pay : r.part === 'half' ? Math.min(r.pay, r.pay / 2 + statutory) : 0;
    sum[r.part] += Math.max(nhs, statutory);
  }
  for (const k in sum) sum[k] = round(sum[k], 2);
  const total = round(sum.full + sum.half + sum.ssp, 2);
  const all = sspTo(end);
  return {
    fullMonths, halfMonths, fullEntitled, fullDays, halfDays, halfStart, nilStart, days, sum, total,
    statutory: all.total, contractual: round(total - all.total, 2), proposed: all.proposed, capped, extrasFrom, sspEnd,
    sspWeekly: all.weeklyRate, sspFromEarnings: all.usesEarnings,
    fullEnd: addDays(halfStart, -1), halfEnd: addDays(nilStart, -1),
  };
}

// The handbook deducts past paid sickness as one total and does not say which part it comes off.
// This is the other reading: take every day off full pay first, then off half pay.
export const nhsSickFullFirst = (input, fullEntitled) => {
  const used = (input.usedFull || 0) + (input.usedHalf || 0);
  const usedFull = Math.min(used, fullEntitled);
  return nhsSick({ ...input, usedFull, usedHalf: used - usedFull });
};
