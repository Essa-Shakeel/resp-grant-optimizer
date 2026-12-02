// Canada Education Savings Grant (CESG) for one RESP beneficiary. Pure math, no DOM: unit-tested in Node.
import { clamp } from './fin.js';

// Government figures. Figures as of 2026. Verify for the current year.
export const RATES = {
  asOf: 2026,
  grantRate: 0.2, // 20% of contributions
  basic: 2500, // contribution room added each year, from birth
  maxContribution: 5000, // most one year can earn grant on (2500 plus carry-forward)
  lifetimeGrant: 7200,
  lifetimeContribution: 50000,
  maxAge: 17, // grant eligible through the calendar year the child turns 17
};

// One pass of the grant rules. planFn(year, avail, grantSoFar) returns the contribution wanted that year.
function simulate(birth, planFn, rates) {
  const end = birth + rates.maxAge;
  const rows = [];
  let room = 0, grant = 0, paid = 0;
  for (let y = birth; y <= end; y++) {
    room += rates.basic; // unused room carries forward without limit
    const avail = Math.min(rates.maxContribution, room);
    const c = Math.min(Math.max(0, planFn(y, avail, grant)), rates.lifetimeContribution - paid);
    const eligible = Math.min(c, avail);
    const g = Math.min(rates.grantRate * eligible, rates.lifetimeGrant - grant);
    room -= eligible;
    paid += c;
    grant += g;
    rows.push({ year: y, contributed: c, grant: g, cumGrant: grant });
  }
  return { rows, room };
}

/**
 * Grant outcome for one beneficiary.
 * past: [{year, amount}] contributions before currentYear. From currentYear on, `planned` is paid each year.
 * The optimal plan pays only what is needed to reach the lifetime grant, starting in currentYear.
 * returnPct is a percent. balance is the plan's value at age 18, with growth on each deposit and grant.
 */
export function grantPlan({ birthYear, currentYear, past = [], planned = 0, returnPct = 0 }, rates = RATES) {
  const birth = Math.round(Number(birthYear)) || rates.asOf;
  const current = Math.round(Number(currentYear)) || birth;
  const pastMap = new Map(past.map((p) => [Math.round(Number(p.year)), Math.max(0, Number(p.amount) || 0)]));
  const want = Math.max(0, Number(planned) || 0);
  const r = clamp(Number(returnPct) || 0, -99, 100) / 100;
  const fromPast = (y) => pastMap.get(y) || 0;

  const { rows, room } = simulate(birth, (y) => (y < current ? fromPast(y) : want), rates);
  const best = simulate(birth, (y, avail, grant) => (y < current
    ? fromPast(y)
    : Math.min(avail, Math.max(0, (rates.lifetimeGrant - grant) / rates.grantRate))), rates);

  const grant = rows.length ? rows[rows.length - 1].cumGrant : 0;
  const reached = best.rows.find((x) => x.cumGrant >= rates.lifetimeGrant);
  return {
    rows,
    grant,
    contributed: rows.reduce((t, x) => t + x.contributed, 0),
    balance: rows.reduce((t, x) => t + (x.contributed + x.grant) * (1 + r) ** (birth + 18 - x.year), 0),
    // Grant lost at age 17: unused room that can no longer earn grant, capped by the grant left.
    missed: Math.max(0, Math.min(rates.lifetimeGrant - grant, rates.grantRate * room)),
    endYear: birth + rates.maxAge,
    optimal: {
      rows: best.rows,
      contributed: best.rows.reduce((t, x) => t + x.contributed, 0),
      grant: best.rows[best.rows.length - 1].cumGrant,
      reachedYear: reached ? reached.year : null,
    },
  };
}
