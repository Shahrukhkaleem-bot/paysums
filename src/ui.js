import {
  nhsCar, nhsSick, nhsSickFullFirst, nhsReckonable, nhsSickUsed, nhsSickWindow,
  RATES, NHS, toDate, validIso, addDays, redundancy, proRata, ssp, maternity,
  holiday, irregularHoliday, inLeaveYear, nhsLeave, nhsRedundancy, nhsMaternity, salarySacrifice,
  pensionContribution, employerCost, carSacrifice, nhsPay,
} from './calc.js';

export const gbp = (n) => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const gbp0 = (n) => '£' + n.toLocaleString('en-GB', { maximumFractionDigits: 2 }).replace(/(\.\d)$/, '$10');
export const day = (iso) => toDate(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// A row can carry an amount and a colour; those rows also make up the bar under the total.
function slip(label, total, rows, notes = [], home = 0) {
  const bar = home ? [[, , home, 'lime'], ...rows.filter((r) => r[2])] : [];
  return `<p class="slip-label">${label}</p><p class="slip-total">${total}</p>` +
    (home ? `<div class="split" aria-hidden="true">${bar.map(([, , n, c]) => `<i style="--n:${Math.round(n)};--c:var(--${c})"></i>`).join('')}</div>` : '') +
    `<dl>${rows.map(([k, v, n, c]) => `<div><dt>${n && home ? `<span class="dot" style="--c:var(--${c})"></span>` : ''}${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` +
    notes.map((n) => `<p class="note">${n}</p>`).join('');
}
const round2 = (n) => Math.round(n * 100) / 100;
const fail = (field, message) => ({ field, message });
const weekTable = (weeks) => `<details><summary>See all 39 weeks</summary><table><thead><tr><th scope="col">Week</th><th scope="col">Starts</th><th scope="col">Pay</th></tr></thead><tbody>${
  weeks.map((w, i) => `<tr><td>${i + 1}</td><td>${day(w.from)}</td><td>${gbp(w.amount)}</td></tr>`).join('')
}</tbody></table></details>`;
const maternityInput = (v) => {
  if (!validIso(v.due)) return fail('due', 'Enter the due date on your MATB1 certificate.');
  if (v.due < '2026-07-01' || v.due > '2028-06-30') return fail('due', 'Enter a due date from July 2026 to June 2028.');
  if (!validIso(v.start)) return fail('start', 'Enter the date your leave starts.');
  if (!(v.pay > 0)) return fail('pay', 'Enter average pay before tax, for example 520.');
  const r = maternity(v);
  if (r.tooEarly) return fail('start', `Leave can normally start from ${day(r.earliestLeave)} for this due date.`);
  if (r.tooLate) return fail('start', 'Leave starts by the day after the birth. Check this date.');
  return null;
};
const hrs = (n) => plural(n, 'hour');

export const calculators = {
  redundancy(v) {
    if (!(v.age >= 16 && v.age <= 100 && Number.isInteger(v.age))) return fail('age', 'Enter an age from 16 to 100, in whole years.');
    if (!(v.years >= 0 && Number.isInteger(v.years))) return fail('years', 'Enter complete years of service, for example 6.');
    if (v.age - v.years < 15) return fail('years', 'Years of service is too high for this age. Check both numbers.');
    if (!(v.pay > 0)) return fail('pay', 'Enter your pay before tax, for example 600.');
    const cap = RATES.redundancyCap[v.region][v.ended];
    const r = redundancy({ ...v, cap });
    const notice = [
      ['Legal minimum notice', plural(r.noticeWeeks, 'week')],
      ['Pay for that notice, before tax', gbp(r.noticePay)],
    ];
    if (!r.eligible) {
      return { html: slip('Statutory redundancy pay', gbp(0), notice, [
        'Statutory redundancy pay normally needs 2 full years with the same employer. Your contract may still give you something, so check it.',
      ]) };
    }
    const notes = [];
    if (r.capped) notes.push(`Your weekly pay is ${gbp(r.weekly)}, but the law only counts ${gbp(cap)} of it.`);
    if (v.years > 20) notes.push('Only your most recent 20 years of service count.');
    notes.push(r.pay <= 30000 ? 'Statutory redundancy pay under £30,000 is not taxed. Notice pay and holiday pay are.' : '');
    return { html: slip('Statutory redundancy pay', gbp(r.pay), [
      ['Years counted', r.countedYears],
      ['Weeks of pay due', r.weeks],
      ['Weekly pay used', gbp(r.used)],
      ...notice,
    ], notes.filter(Boolean)) };
  },

  proRata(v) {
    if (!(v.salary > 0)) return fail('salary', 'Enter the full-time yearly salary, for example 30000.');
    if (!(v.fullHours > 0 && v.fullHours <= 80)) return fail('fullHours', 'Enter full-time weekly hours from 1 to 80.');
    if (!(v.hours > 0 && v.hours <= 80)) return fail('hours', 'Enter your weekly hours from 1 to 80.');
    if (!(v.weeks > 0 && v.weeks <= 52)) return fail('weeks', 'Enter paid weeks from 1 to 52. Use 52 if you work all year.');
    if (!(v.days > 0 && v.days <= 7)) return fail('days', 'Enter the days you work each week, from 0.5 to 7.');
    const r = proRata(v);
    const notes = ['Take-home pay is after Income Tax and National Insurance, with the standard tax code. Pension and student loan payments are not taken off.'];
    if (r.hourly < RATES.minimumWage21.april2026) {
      notes.push(`This works out at ${gbp(r.hourly)} an hour. The minimum wage for people aged 21 and over is ${gbp(RATES.minimumWage21.april2026)}.`);
    } else if (r.hourly < RATES.minimumWage21.april2027) {
      notes.push(`From 1 April 2027 the minimum wage for people aged 21 and over is ${gbp(RATES.minimumWage21.april2027)} an hour. This salary is below that.`);
    }
    if (v.weeks < 52) notes.push('Holiday for part-year workers builds up as you work, so your employer works it out differently. No holiday figure is shown.');
    return { html: slip('Your pro rata salary, before tax', gbp(r.annual), [
      ['Per month', gbp(r.monthly)],
      ['Take-home pay a month', gbp(r.takeHome / 12)],
      ['Per paid week', gbp(r.weekly)],
      ['Per hour', gbp(r.hourly)],
      ['Share of the full-time salary', r.share + '%'],
      ...(v.weeks < 52 ? [] : [['Minimum paid holiday a year', plural(r.holidayDays, 'day')]]),
    ], notes) };
  },

  ssp(v) {
    if (!(v.pay > 0)) return fail('pay', 'Enter average pay before tax, for example 480.');
    if (!validIso(v.start)) return fail('start', 'Enter the first day off sick.');
    if (v.start < RATES.ssp[0].from) return fail('start', 'This page covers sickness starting on or after 6 April 2026. Older rules were different.');
    if (!validIso(v.end) || v.end < v.start) return fail('end', 'Enter a last day that is on or after the first day.');
    if (v.end > addDays(v.start, 1100)) return fail('end', 'Enter a period of 3 years or less.');
    if (!v.pattern.length) return fail('pattern', 'Tick at least one normal working day.');
    if (!(v.daysAlreadyPaid >= 0)) return fail('daysAlreadyPaid', 'Enter 0 or more days.');
    const r = ssp(v);
    const notes = [];
    if (!r.missed) notes.push('None of your normal working days fall in this period, so no sick pay is due.');
    if (r.usesEarnings) notes.push('Your rate is 80% of your average weekly pay, because that is lower than the flat rate.');
    if (r.reachedLimit) notes.push('You reach the 28-week limit. Your employer should give you form SSP1 so you can claim other support.');
    if (r.proposed) notes.push('Days from 6 April 2027 use the proposed rate of £127.55 a week.');
    return { html: slip('Statutory Sick Pay, before tax', gbp(r.total), [
      ['Working days missed', r.missed],
      ['Days paid', r.paid],
      ['Weekly rate', gbp(r.weeklyRate)],
      ['Daily rate', gbp(r.dailyRate)],
    ], notes) };
  },

  maternity(v) {
    const bad = maternityInput(v);
    if (bad) return bad;
    const r = maternity(v);
    const dates = [
      ['In this job since, at the latest', day(r.employedBy)],
      ['Tell your employer by', day(r.qualifyingEnd)],
      ['Earliest normal start of leave', day(r.earliestLeave)],
      ['Last day of 52 weeks of leave', day(r.leaveEnd)],
    ];
    if (!r.eligible) {
      return { html: slip('Statutory Maternity Pay', gbp(0), [['Your average weekly pay', gbp(r.awe)], ['Minimum needed', gbp(r.threshold)], ...dates], [
        'Your average pay is below the minimum for Statutory Maternity Pay. You can still take leave, and you may be able to claim Maternity Allowance.',
        ...(r.thresholdProposed ? ['The £133 minimum is the proposed figure for April 2027.'] : []),
      ]) };
    }
    const notes = [];
    if (r.proposed) notes.push('Weeks from April 2027 use the proposed rate of £201.11.');
    if (r.beyondKnownRates) notes.push('Rates after April 2028 are not known yet, so the last weeks may be higher.');
    return { html: slip('Statutory Maternity Pay, before tax', gbp(r.total), [
      ['First 6 weeks', `${gbp(r.weeks[0].amount)} a week`],
      ['Next 33 weeks', r.weeks[6].amount === r.weeks[38].amount ? `${gbp(r.weeks[6].amount)} a week` : `${gbp(r.weeks[6].amount)}, then ${gbp(r.weeks[38].amount)}`],
      ['Last day of pay', day(r.payEnd)],
      ...dates,
    ], notes) +
      weekTable(r.weeks) };
  },

  holiday(v) {
    if (v.type === 'irregular') {
      if (!(v.worked > 0)) return fail('worked', 'Enter the hours you worked, for example 30.');
      if (!(v.earned >= 0)) return fail('earned', 'Enter your pay before tax, or 0.');
      const r = irregularHoliday(v);
      return { html: slip('Holiday earned', hrs(r.hours), [
        ['Hours worked', v.worked],
        ['Holiday rate', '12.07%'],
        ...(v.earned ? [['Rolled-up holiday pay, before tax', gbp(r.rolledUp)]] : []),
      ], [
        'Hours are rounded to the nearest whole hour, as the law requires.',
        ...(v.earned ? ['You only get rolled-up holiday pay if your employer uses that method. If not, you are paid when you take the time off.'] : []),
      ]) };
    }
    if (!(v.days > 0 && v.days <= 7)) return fail('days', 'Enter the days you work each week, from 0.5 to 7.');
    if (!(v.hours > 0 && v.hours <= 100)) return fail('hours', 'Enter your weekly hours, for example 37.5.');
    if (v.year !== 'full') {
      if (!validIso(v.yearStart)) return fail('yearStart', 'Enter the date your leave year starts.');
      if (!validIso(v.date) || !inLeaveYear(v.yearStart, v.date)) return fail('date', 'Enter a date inside this leave year.');
    }
    const r = holiday(v);
    const notes = ['Your employer can count bank holidays as part of this. Your contract may give you more.'];
    if (v.days > 5) notes.unshift('The legal minimum stops at 28 days, even if you work more than 5 days a week.');
    if (v.year === 'start') notes.push('In your first year this is rounded up to the next half day.');
    if (v.year === 'leave') notes.push('Take away the days you have already used. Your employer must pay you for legal holiday you have left.');
    return { html: slip(v.year === 'full' ? 'Minimum paid holiday a year' : 'Minimum paid holiday for this part of the year', plural(r.days, 'day'), [
      ['The same in hours', hrs(r.hours)],
      ['Average working day', hrs(Math.round((v.hours / v.days) * 100) / 100)],
      ...(v.year === 'full' ? [['In weeks', v.days > 5 ? Math.round((28 / v.days) * 100) / 100 : 5.6]] : [['Share of the leave year', (r.fraction * 100).toFixed(1) + '%']]),
    ], notes) };
  },

  salarySacrifice(v) {
    if (!(v.salary > 0)) return fail('salary', 'Enter your yearly salary before tax, for example 35000.');
    if (!(v.amount > 0)) return fail('amount', 'Enter how much pay you will give up.');
    if (v.type === 'car' && !(v.listPrice > 0)) return fail('listPrice', 'Enter the car’s list price, for example 35000.');
    if (!(v.hours > 0 && v.hours <= 80)) return fail('hours', 'Enter your weekly hours from 1 to 80.');
    const r = salarySacrifice({ ...v, share: Number(v.share) });
    if (r.pay <= 0) return fail('amount', 'This is all of your salary or more. Enter a smaller amount.');
    const pension = v.type === 'pension';
    const notes = [];
    if (r.hourly < RATES.minimumWage21.april2026) notes.push(`<strong>This may not be allowed.</strong> It would leave you with ${gbp(r.hourly)} an hour. Your pay cannot go below the minimum wage, which is ${gbp(RATES.minimumWage21.april2026)} if you are 21 or over.`);
    if (r.saved <= 0) notes.push('You save no tax or National Insurance at this level of pay.');
    if (r.allowanceGain > 0) notes.push(`Your tax-free Personal Allowance goes up by ${gbp0(r.allowanceGain)}, because your income over £100,000 falls.`);
    if (r.ni2029) notes.push(`From 6 April 2029 you will pay National Insurance on the part above £2,000 a year. At today’s rates that is ${gbp(r.ni2029)} a year.`);
    if (pension && r.given + r.added > 60000) notes.push('This is above the usual £60,000 a year limit for tax relief on pension saving.');
    if (r.loanLess) notes.push('A smaller student loan repayment is not a saving. You still owe the money.');
    return { html: slip('Tax and National Insurance you save a year', gbp(Math.max(0, r.saved)), [
      ['Pay you give up', gbp(r.given)],
      ['Income Tax saved', gbp(r.taxSaved)],
      ['National Insurance saved', gbp(r.niSaved)],
      ...(r.carTax ? [['Tax to pay on the car', gbp(r.carTax)]] : []),
      ...(r.loanLess ? [['Less student loan repaid', gbp(r.loanLess)]] : []),
      ['Take-home pay falls by', `${gbp(r.drop / 12)} a month`],
      ['Take-home pay before', `${gbp(r.before / 12)} a month`],
      ['Take-home pay after', `${gbp(r.after / 12)} a month`],
      ...(pension ? [['Goes into your pension', `${gbp(r.given + r.added)} a year`], ['National Insurance your employer saves', gbp(r.employerSaved)]] : []),
    ], notes) };
  },

  carSacrifice(v) {
    if (!(v.salary > 0)) return fail('salary', 'Enter your yearly salary before tax, for example 40000.');
    if (!(v.monthly > 0)) return fail('monthly', 'Enter the monthly amount on your quote, for example 450.');
    if (!(v.listPrice > 0)) return fail('listPrice', 'Enter the car’s list price, for example 32000.');
    if (v.type === 'plugin' && !(v.range >= 1)) return fail('range', 'Enter how many miles it can go on electric power.');
    if (v.type === 'other' && !(v.co2 >= 51)) return fail('co2', 'Enter the car’s CO2 figure, 51 or higher.');
    if (!(v.hours > 0 && v.hours <= 80)) return fail('hours', 'Enter your weekly hours from 1 to 80.');
    if (v.own < 0) return fail('own', 'Enter what you would pay yourself, or leave this empty.');
    if (v.monthly * 12 >= v.salary) return fail('monthly', 'This is all of your salary or more. Enter a smaller amount.');
    const r = carSacrifice(v);
    const now = r.years[0];
    const notes = [];
    if (r.hourly < RATES.minimumWage21.april2026) notes.push(`<strong>This may not be allowed.</strong> It would leave you with ${gbp(r.hourly)} an hour. Your pay cannot go below the minimum wage, which is ${gbp(RATES.minimumWage21.april2026)} if you are 21 or over.`);
    if (r.payTaxed) notes.push('This car’s CO2 is over 75g/km, so you are taxed on the pay you give up instead of the car’s value. You save National Insurance only.');
    const gap = v.own > 0 ? round2(v.own - now.cost / 12) : 0;
    return { html: slip('The car costs you each month', gbp(now.cost / 12), [
      ['Pay you give up', gbp(r.given / 12)],
      ['Income Tax saved', gbp(r.taxSaved / 12)],
      ['National Insurance saved', gbp(r.niSaved / 12)],
      ['Tax to pay on the car', gbp(now.carTax / 12)],
      ['Take-home pay before', gbp(r.before / 12)],
      ['Take-home pay after', gbp(r.after / 12)],
      ...(v.own > 0 ? [[gap >= 0 ? 'Cheaper than paying yourself by' : 'Dearer than paying yourself by', gbp(Math.abs(gap))]] : []),
    ], notes) + `<div class="years"><table><caption>Monthly cost if your pay stays the same</caption><thead><tr><th scope="col">Tax year</th><th scope="col">Car tax rate</th><th scope="col">Cost to you</th></tr></thead><tbody>${
      r.years.map((y) => `<tr><td>${y.year}/${y.year - 1999}</td><td>${r.payTaxed && y.taxable === r.given ? 'On your pay' : `${y.rate}%`}</td><td>${gbp(y.cost / 12)}</td></tr>`).join('')}</tbody></table></div>` };
  },

  pension(v) {
    if (!(v.salary > 0)) return fail('salary', 'Enter your yearly salary before tax, for example 30000.');
    if (!(v.employee >= 0 && v.employee <= 100)) return fail('employee', 'Enter your percentage from 0 to 100.');
    if (!(v.employer >= 0 && v.employer <= 100)) return fail('employer', 'Enter your employer’s percentage from 0 to 100.');
    const r = pensionContribution(v);
    if (!r.base) return fail('salary', 'The first £6,240 a year does not count in this kind of scheme. Enter a higher salary, or choose “All of my pay”.');
    const notes = [];
    if (r.claim) notes.push(`You can claim another <strong>${gbp(r.claim)}</strong> a year in tax relief from HMRC. It is not added for you.`);
    if (v.method === 'net' && r.own && !r.taxSaved) notes.push('You do not pay Income Tax on this salary, so there is no tax to save. HMRC may send you a yearly top-up, called the low earner’s pension payment.');
    if (v.method === 'sacrifice') notes.push('Your pay cannot go below the minimum wage. Check this with the <a href="/salary-sacrifice-calculator/">salary sacrifice calculator</a>.');
    if (v.basis === 'band' && (v.employer < 3 || v.employee + v.employer < 8)) notes.push('This is below the legal minimum for most schemes: 8% in total, with at least 3% from your employer.');
    if (v.salary < 10000) notes.push('You earn less than £10,000 a year, so your employer does not have to enrol you automatically. You can ask to join.');
    if (r.total > 60000) notes.push('This is above the usual £60,000 a year limit for tax relief on pension saving.');
    return { html: slip('Going into your pension each month', gbp(r.total / 12), [
      [v.method === 'source' ? 'You pay' : 'Your contribution', `${gbp((r.own - r.added) / 12)} a month`],
      ...(r.added ? [['Tax relief added to your pension', `${gbp(r.added / 12)} a month`]] : []),
      ['Your employer pays', `${gbp(r.company / 12)} a month`],
      ...(v.method !== 'source' ? [['Income Tax you save', `${gbp(r.taxSaved / 12)} a month`]] : []),
      ...(r.niSaved ? [['National Insurance you save', `${gbp(r.niSaved / 12)} a month`]] : []),
      ['Take-home pay falls by', `${gbp(r.drop / 12)} a month`],
      ['Pay the percentages apply to', `${gbp(r.base)} a year`],
      ['Total into your pension', `${gbp(r.total)} a year`],
      ['Total as a share of your salary', `${round2((r.total / v.salary) * 100)}%`],
    ], notes) };
  },

  employerCost(v) {
    if (!(v.salary > 0)) return fail('salary', 'Enter the yearly salary before tax, for example 30000.');
    if (!(v.staff >= 1 && Number.isInteger(v.staff))) return fail('staff', 'Enter how many people, in whole numbers.');
    if (!(v.hours > 0 && v.hours <= 80)) return fail('hours', 'Enter weekly hours from 1 to 80.');
    if (!(v.pension >= 0 && v.pension <= 100)) return fail('pension', 'Enter your pension percentage from 0 to 100.');
    if (v.other < 0) return fail('other', 'Enter other costs, or leave this empty.');
    const r = employerCost({ ...v, other: v.other || 0, allowanceClaimed: v.claims === 'yes' });
    const notes = [];
    const wage = v.salary / 52 / v.hours;
    if (wage < RATES.minimumWage21.april2026) notes.push(`This salary works out at ${gbp(wage)} an hour. The minimum wage is ${gbp(RATES.minimumWage21.april2026)} if they are 21 or over.`);
    if (v.basis === 'band' && v.pension < 3 && v.salary >= 10000) notes.push('You must normally pay at least 3% into the pension of staff aged 22 or over who earn £10,000 or more, unless they opt out.');
    if (r.relief) notes.push(`Employment Allowance is one amount of up to £10,500 a year for your whole business, not for each person.${r.relief < 10500 ? ` You would have ${gbp(10500 - r.relief)} left for other staff.` : ''}`);
    return { html: slip(v.staff > 1 ? `Total yearly cost for ${v.staff} people` : 'Total yearly cost', gbp(r.total), [
      ['Salary', gbp(r.pay)],
      ['Employer National Insurance', gbp(r.ni)],
      ...(r.relief ? [['Employment Allowance', `−${gbp(r.relief)}`]] : []),
      ['Employer pension', gbp(r.pensionCost)],
      ...(r.extras ? [['Other costs', gbp(r.extras)]] : []),
      ...(v.staff > 1 ? [['Cost per person', gbp(r.perPerson)]] : []),
      ['Cost a month', gbp(r.total / 12)],
      ['Cost for each hour worked', gbp(r.hourly)],
      ['On top of salary', `${r.above}%`],
    ], notes) };
  },

  nhsCar(v) {
    const full = NHS.fullTimeHours[v.nation];
    const part = v.time === 'part';
    if (part && !(v.hours > 0 && v.hours <= full)) return fail('hours', `Enter your contracted hours, up to ${full} a week.`);
    if (!(v.monthly > 0)) return fail('monthly', 'Enter the monthly amount on your quote, for example 400.');
    if (!(v.listPrice > 0)) return fail('listPrice', 'Enter the car’s list price, for example 30000.');
    if (v.type === 'plugin' && !(v.range >= 1)) return fail('range', 'Enter how many miles it can go on electric power.');
    const r = nhsCar({ ...v, hours: part ? v.hours : full, years: Number(v.years), pension: v.pension === 'yes' });
    if (r.pay <= 0) return fail('monthly', 'This is all of your pay or more. Enter a smaller amount.');
    const now = r.years[0], each = (n) => gbp(n / 12), notes = [];
    if (r.hourly < RATES.minimumWage21.april2026) notes.push(`<strong>This would not be allowed.</strong> It leaves you with ${gbp(r.hourly)} an hour, and the minimum wage is ${gbp(RATES.minimumWage21.april2026)} if you are 21 or over. The most you could give up is about ${gbp0(r.roomNow)} a month.`);
    else if (r.hourly < RATES.minimumWage21.april2027) notes.push(`This may be refused. On today’s pay scale it leaves you with ${gbp(r.hourly)} an hour, and the minimum wage goes up to ${gbp(RATES.minimumWage21.april2027)} in April 2027.`);
    if (r.pensionLost) notes.push(`For each year you have the car, your NHS pension is about <strong>${gbp0(r.pensionLost)} a year</strong> lower for life, before yearly increases.`);
    if (r.pensionRate < r.rateBefore) notes.push(`Your pension rate drops from ${r.rateBefore}% to ${r.pensionRate}%, because your pay moves into a lower tier.`);
    return { html: slip('The car costs you each month', each(now.cost), [
      ['Pay you give up', each(r.given)],
      ['Income Tax saved', each(r.taxSaved)],
      ['National Insurance saved', each(r.niSaved)],
      ...(r.pensionLess ? [['Less paid into your pension', each(r.pensionLess)]] : []),
      ['Tax to pay on the car', each(now.carTax)],
      ['Take-home pay before', each(r.before)],
      ['Take-home pay after', each(r.after)],
    ], notes) + `<div class="years"><table><caption>Monthly cost if your pay stays the same</caption><thead><tr><th scope="col">Tax year</th><th scope="col">Car tax rate</th><th scope="col">Cost to you</th></tr></thead><tbody>${
      r.years.map((y) => `<tr><td>${y.year}/${y.year - 1999}</td><td>${y.rate}%</td><td>${each(y.cost)}</td></tr>`).join('')}</tbody></table></div>` };
  },
  nhsPay(v) {
    const full = NHS.fullTimeHours[v.nation];
    const part = v.time === 'part';
    if (part && !(v.hours > 0 && v.hours <= full)) return fail('hours', `Enter your contracted hours, up to ${full} a week.`);
    const hours = part ? v.hours : full;
    if (v.extra === 'yes') {
      if (!(v.nights >= 0)) return fail('nights', 'Enter hours a week, or 0.');
      if (!(v.sundays >= 0)) return fail('sundays', 'Enter hours a week, or 0.');
      if (v.nights + v.sundays > hours) return fail('nights', `These hours are more than the ${hours} you work a week. Check both numbers.`);
    }
    const extra = v.extra === 'yes' ? { nights: v.nights, sundays: v.sundays } : { nights: 0, sundays: 0 };
    const r = nhsPay({ ...v, ...extra, hours, years: Number(v.years), pension: v.pension === 'yes' });
    const each = (n) => `${gbp(n / 12)} a month`;
    const notes = [];
    if (v.nation === 'scotland') notes.push('This uses Scottish Income Tax, which you pay if you live in Scotland. If you live in another part of the UK, your tax will be different.');
    if (v.nation === 'ni') notes.push('Northern Ireland has not had its 2026 to 2027 pay rise yet. This uses the scale from 1 April 2025, which is still being paid.');
    if (r.toppedUp) notes.push(`The scale says ${gbp0(r.scaleSalary)}, which is below the minimum wage for people aged 21 and over. This uses the minimum wage of ${gbp(RATES.minimumWage21.april2026)} an hour.`);
    if (v.pension === 'no') notes.push('Without the pension you also lose the money your employer pays into it, which is worth far more than what you pay.');
    return { html: slip('Your take-home pay each month', gbp(r.takeHome / 12), [
      ['Basic pay', `${gbp(r.basic)} a year`],
      ...(r.london ? [['London supplement', `${gbp(r.london)} a year`]] : []),
      ...(r.unsocial ? [['Unsocial hours pay', `${gbp(r.unsocial)} a year`]] : []),
      ['Pay before deductions', each(r.gross)],
      ...(r.pensionRate ? [[`NHS pension, ${r.pensionRate}%`, each(r.pensionPaid), r.pensionPaid, 'sun']] : []),
      ['Income Tax', each(r.tax), r.tax, 'pink'],
      ['National Insurance', each(r.ni), r.ni, 'sky'],
      ...(v.loan === 'none' ? [] : [['Student loan', each(r.repay), r.repay, 'rose']]),
      ['Take-home pay a year', gbp(r.takeHome)],
      ['Basic hourly rate', gbp(r.hourly)],
    ], notes, r.takeHome) };
  },

  nhsSick(v) {
    if (!validIso(v.start)) return fail('start', 'Enter the first day you were off sick.');
    if (v.start < RATES.ssp[0].from || v.start > '2028-03-31') return fail('start', 'Enter a first day from 6 April 2026 to 31 March 2028.');
    if (!validIso(v.end) || v.end < v.start) return fail('end', 'Enter a last day that is on or after the first day.');
    if (v.end > addDays(v.start, 730)) return fail('end', 'Enter an absence of 2 years or less.');
    if (!v.pattern.length) return fail('pattern', 'Tick at least one normal working day.');
    const notes = [];

    let years = Number(v.service);
    if (v.serviceBy === 'dates') {
      if (!validIso(v.jobStart) || v.jobStart > v.start) return fail('jobStart', 'Enter the date this job started. It must be on or before your first sick day.');
      if (v.jobStart < '1948-07-05') return fail('jobStart', 'Check the year this job started.');
      const earlierJob = v.pastStart || v.pastEnd;
      if (earlierJob) {
        if (!validIso(v.pastStart)) return fail('pastStart', 'Enter when your earlier NHS service started, or leave both dates empty.');
        if (v.pastStart < '1948-07-05') return fail('pastStart', 'Check the year your earlier service started.');
        if (!validIso(v.pastEnd) || v.pastEnd < v.pastStart) return fail('pastEnd', 'Enter an end date that is on or after the start.');
        if (v.pastEnd >= v.jobStart) return fail('pastEnd', 'Your earlier service must end before this job started.');
      }
      const s = nhsReckonable({ jobStart: v.jobStart, earlierStart: earlierJob ? v.pastStart : '', earlierEnd: v.pastEnd, on: v.start });
      years = s.years;
      notes.push(`You had ${plural(years, 'full year')} of NHS service that counts on your first sick day.`);
      if (earlierJob) notes.push(s.earlierCounts
        ? 'Your earlier NHS service counts, because the break was 12 months or less. The break itself is not counted.'
        : 'Your earlier NHS service is not counted, because the break was more than 12 months.');
    }

    let used = { full: 0, half: 0, sspUsed: 0, ignored: 0, window: nhsSickWindow(v.start) };
    if (v.before === 'totals') {
      for (const k of ['usedFull', 'usedHalf']) if (!(v[k] >= 0 && v[k] <= 366 && Number.isInteger(v[k]))) return fail(k, 'Enter whole days from 0 to 366.');
      if (v.usedFull + v.usedHalf > 366) return fail('usedFull', 'These add up to more than 12 months. Check both numbers.');
      const most = 28 * v.pattern.length;
      if (!(v.sspDays >= 0 && v.sspDays <= most && Number.isInteger(v.sspDays))) return fail('sspDays', `Enter whole days from 0 to ${most}, which is 28 weeks of your working days.`);
      used = { ...used, full: v.usedFull, half: v.usedHalf, sspUsed: v.sspDays };
    }
    if (v.before === 'dates') {
      const list = [];
      for (const n of [1, 2, 3]) {
        const [from, to, paid] = [v['from' + n], v['to' + n], v['paid' + n]];
        if (!from && !to) continue;
        if (!validIso(from)) return fail('from' + n, `Enter the first day of period ${n}, or leave both dates empty.`);
        if (from < '2000-01-01') return fail('from' + n, 'Check the year.');
        if (!validIso(to) || to < from) return fail('to' + n, `Enter a last day for period ${n} that is on or after its first day.`);
        if (to >= addDays(v.start, -1)) return fail('to' + n, 'This runs straight into your current absence. If you did not go back to work, it is one absence, so use its first day above.');
        if (list.some((p) => from <= p.to && to >= p.from)) return fail('from' + n, `Period ${n} overlaps another period. Check the dates.`);
        list.push({ from, to, paid: paid === 'excluded2' ? 'excluded' : paid });
      }
      used = nhsSickUsed(v.start, list, v.pattern);
      if (used.linkedFrom && used.linkedFrom < RATES.ssp[0].from) notes.push('Some linked sickness began before 6 April 2026, when Statutory Sick Pay had different rules. Your employer may count those days differently.');
      if (used.ignored) notes.push(`${plural(used.ignored, 'earlier sick day')} ${used.ignored === 1 ? 'was' : 'were'} not taken off, because they were unpaid, excluded or before ${day(used.window.from)}.`);
    }

    const full = NHS.fullTimeHours[v.nation];
    let basic = v.salary;
    if (v.band === 'own') {
      if (!(v.salary > 0)) return fail('salary', 'Enter your yearly pay before tax, for example 33487.');
    } else {
      if (v.time === 'part' && !(v.hours > 0 && v.hours <= full)) return fail('hours', `Enter your contracted hours, up to ${full} a week.`);
      const p = nhsPay({ nation: v.nation, band: v.band, years: Number(v.years), hours: v.time === 'part' ? v.hours : full, zone: v.zone });
      basic = p.basic + p.london;
    }
    if (!(v.extras >= 0)) return fail('extras', 'Enter your average extra pay a month, or 0.');

    const input = { nation: v.nation, years, start: v.start, end: v.end, basic, extras: v.extras, workInjury: v.injury === 'yes', usedFull: used.full, usedHalf: used.half, sspUsed: used.sspUsed, pattern: v.pattern };
    const r = nhsSick(input);
    const other = nhsSickFullFirst(input, r.fullEntitled);
    if (v.extras > 0 && r.days.full + r.days.half) {
      if (!r.extrasFrom) notes.push('Your extra pay is not in the full pay or half pay. In England, sick pay normally leaves out unsocial hours pay.');
      else if (r.extrasFrom > v.start) notes.push(`Your extra pay is included from ${day(r.extrasFrom)}. In Wales it is not paid for the first week.`);
      else notes.push('Your extra pay is included in full pay and half pay.');
    }
    if (used.full > 0 && !r.fullDays) notes.push('You have already used all your full pay for this 12-month period.');
    if (r.capped) notes.push('Half pay plus Statutory Sick Pay came to more than full pay, so it is held at full pay.');
    if (r.days.none) notes.push('Your sick pay runs out during this absence. Ask about Universal Credit or Employment and Support Allowance, and whether your employer will extend your sick pay.');
    if (v.end >= '2027-04-01') notes.push('Your NHS pay is kept at today’s rate, because April 2027 pay is not known yet.');
    const first = ['<strong>This is an estimate, not a payroll decision.</strong> The handbook gives months and does not say how to turn them into days. We count calendar months and calendar days. Your payroll team may count another way.'];
    if (used.full + used.half) {
      const same = other.total === r.total && other.fullEnd === r.fullEnd && other.halfEnd === r.halfEnd;
      first.push('<strong>Our assumption about earlier sickness:</strong> days on full pay come off full pay, and days on half pay come off half pay. The handbook says to take paid sickness off your entitlement, but not which part it comes off.' + (same ? ' Taking it all off full pay first gives the same result here.'
        : ` If your employer takes it all off full pay first, ${other.fullDays ? `full pay lasts until ${day(other.fullEnd)}` : 'you have no full pay left'} and the total is ${gbp(other.total)}.`));
    }
    if (v.band !== 'own' && v.nation === 'ni') first.push('<strong>Older pay scale:</strong> Northern Ireland has not published its 2026 to 2027 scale. This uses the 2025 to 2026 scale, which is still being paid.');
    if (r.proposed) first.push('<strong>Proposed rate:</strong> Statutory Sick Pay from 6 April 2027 uses £127.55 a week. This is a government proposal and is not final.');
    const months = (n) => plural(n, 'month');
    return { html: slip('Estimated gross sick pay', gbp(r.total), [
      ['Your entitlement before earlier sickness', `${months(r.fullMonths)} full pay, ${months(r.halfMonths)} half pay`],
      ['12 months we looked back over', `${day(used.window.from)} to ${day(used.window.to)}`],
      ['Taken off for earlier sickness', `${plural(used.full, 'day')} full pay, ${plural(used.half, 'day')} half pay`],
      ...(r.fullDays ? [['Full pay lasts until', day(r.fullEnd)]] : []),
      ...(r.halfDays ? [['Half pay lasts until', day(r.halfEnd)]] : []),
      ...(r.sspEnd ? [['Statutory Sick Pay lasts until', day(r.sspEnd)]] : []),
      ...[['full', 'on full pay'], ['half', 'on half pay, with any SSP'], ['ssp', 'on SSP only']].filter(([k]) => r.days[k]).map(([k, t]) => [`${plural(r.days[k], 'day')} ${t}`, gbp(r.sum[k])]),
      ...(r.days.none ? [[`${plural(r.days.none, 'day')} with no sick pay`, gbp(0)]] : []),
      ['Part that is Statutory Sick Pay', gbp(r.statutory)],
      ['Part that is NHS sick pay', gbp(r.contractual)],
      ['Statutory Sick Pay rate used', r.sspFromEarnings ? `${gbp(r.sspWeekly)} a week, 80% of your average pay` : `${gbp(r.sspWeekly)} a week${r.proposed ? (v.start >= '2027-04-06' ? ' (proposed)' : ', then £127.55 (proposed)') : ''}`],
      ...(v.band === 'own' ? [] : [['NHS pay scale used', v.nation === 'ni' ? '2025 to 2026' : '2026 to 2027']]),
    ], [...first, ...notes, 'Official rules: <a href="https://www.nhsemployers.org/publications/tchandbook">NHS handbook, sections 12 and 14</a> and <a href="https://www.gov.uk/guidance/statutory-sick-pay-manually-calculate-your-employees-payments">HMRC’s Statutory Sick Pay guide</a>.']) };
  },

  nhsLeave(v) {
    const full = NHS.fullTimeHours[v.nation];
    if (!(v.hours > 0 && v.hours <= full)) return fail('hours', `Enter your contracted hours, up to ${full} a week.`);
    if (!(v.publicDays >= 0 && v.publicDays <= 14)) return fail('publicDays', 'Enter the number of bank holidays, from 0 to 14.');
    if (!(v.months > 0 && v.months <= 12)) return fail('months', 'Enter from 1 to 12 months.');
    if (!(v.shift > 0 && v.shift <= 24)) return fail('shift', 'Enter the paid hours in your usual shift, for example 7.5.');
    const r = nhsLeave({ ...v, service: Number(v.service) });
    const notes = [];
    if (v.hours < full) notes.push('Your employer may round part-time leave, so its figure can differ by up to half a day.');
    if (v.months < 12) notes.push('This shares your leave out by month. Some employers do it by day.');
    if (v.nation === 'ni' && v.publicDays === 8) notes.push('Northern Ireland has 10 public holidays in a normal year. Change the number if you need to.');
    return { html: slip('Leave and bank holidays', hrs(r.total), [
      ['Annual leave', hrs(r.leave)],
      ['Bank holidays', hrs(r.bank)],
      ['Full-time annual leave at your service', plural(r.days, 'day')],
      [`In shifts of ${hrs(v.shift)}`, r.shifts],
    ], notes) };
  },

  nhsRedundancy(v) {
    const full = NHS.fullTimeHours[v.nation];
    if (!(v.salary > 0)) return fail('salary', 'Enter your full-time yearly salary, for example 39043.');
    if (!(v.hours > 0 && v.hours <= full)) return fail('hours', `Enter your contracted hours, up to ${full} a week.`);
    if (!(v.years >= 0 && Number.isInteger(v.years))) return fail('years', 'Enter complete years of NHS service, for example 12.');
    const r = nhsRedundancy(v);
    if (!r.eligible) return { html: slip('NHS redundancy pay', gbp(0), [['Service needed', '2 years']], ['You need 2 years of continuous NHS service to get redundancy pay.']) };
    const notes = [];
    if (r.used < v.salary) notes.push('In England, full-time pay above £80,000 a year is not counted.');
    if (r.used > v.salary) notes.push('In England, full-time pay below £23,000 is treated as £23,000.');
    if (v.years > 24) notes.push('Only 24 years of service count.');
    notes.push(r.over ? 'The first £30,000 is tax free. The rest is taxed as income.' : 'This is under £30,000, so it is tax free.');
    notes.push('It already includes your statutory redundancy pay. Notice pay and unused leave are extra.');
    return { html: slip('NHS redundancy pay', gbp(r.pay), [
      ['Years counted', r.counted],
      ['One month’s pay', gbp(r.month)],
      ['Tax free part', gbp(r.pay - r.over)],
      ['Taxable part', gbp(r.over)],
    ], notes) };
  },

  nhsMaternity(v) {
    const bad = maternityInput(v);
    if (bad) return bad;
    const r = nhsMaternity(v);
    if (!r.eligible) return fail('pay', `Average pay below ${gbp(r.threshold)} a week does not qualify for Statutory Maternity Pay, so this calculator cannot give a total. Ask your employer about Maternity Allowance.`);
    const span = (a, b) => (r.weeks[a].amount === r.weeks[b].amount ? `${gbp(r.weeks[a].amount)} a week` : `${gbp(r.weeks[a].amount)}, then ${gbp(r.weeks[b].amount)}`);
    const notes = ['This is for people with 12 months of NHS service who plan to go back to the NHS for at least 3 months.'];
    if (r.proposed) notes.push('Weeks from April 2027 use the proposed statutory rate of £201.11.');
    if (r.beyondKnownRates) notes.push('Rates after April 2028 are not known yet, so the last weeks may be higher.');
    return { html: slip('NHS maternity pay, before tax', gbp(r.total), [
      ['Weeks 1 to 8, full pay', span(0, 7)],
      ['Weeks 9 to 26, half pay plus statutory', span(8, 25)],
      ['Weeks 27 to 39, statutory only', span(26, 38)],
      ['Weeks 40 to 52', 'Unpaid'],
      ['Spread evenly over 12 months', gbp(r.total / 12) + ' a month'],
      ['Statutory pay alone would be', gbp(r.statutoryOnly)],
      ['In NHS service since, at the latest', day(r.serviceBy)],
      ['Tell your employer by', day(r.qualifyingEnd)],
      ['Last day of 52 weeks of leave', day(r.leaveEnd)],
    ], notes) + weekTable(r.weeks) };
  },
};

export function readForm(form) {
  const v = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'checkbox') {
      v[el.name] ||= [];
      if (el.checked) v[el.name].push(Number(el.value));
    } else if (el.type === 'radio') {
      if (el.checked) v[el.name] = el.value;
    } else if (el.dataset.type === 'number') {
      const text = el.value.replace(/[£,\s]/g, '');
      v[el.name] = text === '' ? NaN : Number(text);
    } else v[el.name] = el.value;
  }
  return v;
}

export function start(doc) {
  const form = doc.querySelector('form[data-calc]');
  if (!form) return;
  const out = doc.getElementById('result');
  const error = doc.getElementById('error');
  const toggle = () => form.querySelectorAll('[data-when]').forEach((el) => {
    const [name, values] = el.dataset.when.split(':');
    el.hidden = !values.split(',').includes(form.elements[name].value);
  });
  toggle();
  // On small screens the result sits below the form, so a bar at the bottom shows the total until the result is in view.
  const peek = doc.querySelector('.peek');
  const showPeek = () => {
    const box = form.getBoundingClientRect();
    const total = out.querySelector('.slip-total');
    peek.hidden = out.hidden || !total || box.top > innerHeight - 160 || total.getBoundingClientRect().top < innerHeight - 20;
    if (peek.hidden) return;
    peek.firstChild.textContent = out.querySelector('.slip-label').textContent;
    peek.lastChild.textContent = total.textContent;
  };
  addEventListener('scroll', showPeek, { passive: true });
  addEventListener('resize', showPeek);
  const run = (focus) => {
    form.querySelectorAll('[aria-invalid]').forEach((el) => {
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    });
    const r = calculators[form.dataset.calc](readForm(form));
    error.hidden = !r.message;
    error.textContent = r.message || '';
    out.hidden = !!r.message;
    if (r.message) {
      peek.hidden = true;
      const el = form.elements[r.field];
      const target = el.length && !el.tagName ? el[0] : el;
      target.setAttribute('aria-invalid', 'true');
      target.setAttribute('aria-describedby', 'error');
      if (focus) target.focus();
      return;
    }
    out.innerHTML = r.html;
    doc.getElementById('example').hidden = true;
    showPeek();
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(true);
    if (!out.hidden && out.getBoundingClientRect().bottom > innerHeight) out.scrollIntoView({ block: 'nearest' });
  });
  form.addEventListener('change', () => { toggle(); run(false); });
  // Update while typing, but leave an unfinished number alone until the person moves on.
  let wait;
  form.addEventListener('input', () => {
    clearTimeout(wait);
    wait = setTimeout(() => { if (calculators[form.dataset.calc](readForm(form)).html) run(false); }, 350);
  });
  showPeek();
}
