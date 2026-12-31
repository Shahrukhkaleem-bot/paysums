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

export function proRata({ salary, fullHours, hours, weeks = 52, days = 0 }) {
  const annual = (salary * hours * weeks) / (fullHours * 52);
  return {
    annual: round(annual, 2),
    monthly: round(annual / 12, 2),
    weekly: round(annual / weeks, 2),
    hourly: round(salary / (52 * fullHours), 2),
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
