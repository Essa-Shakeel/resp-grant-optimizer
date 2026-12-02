import { test } from 'node:test';
import assert from 'node:assert/strict';
import { grantPlan, RATES } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Spec: 2500 a year from birth. Grant 20% x 2500 = 500 a year for 14 years = 7000.
// Year 15 needs only 200 more to reach the 7200 lifetime grant.
test('2500 a year from birth reaches the 7200 grant in year 15 (14 x 500 + 200)', () => {
  const r = grantPlan({ birthYear: 2010, currentYear: 2010, planned: 2500, returnPct: 0 });
  assert.equal(r.rows[13].cumGrant, 7000);
  assert.equal(r.rows[14].grant, 200);
  assert.equal(r.rows[14].year, 2024);
  assert.equal(r.grant, 7200);
});

// Room builds 2500 a year. Years 2010-2012 unused: room 7500 in 2012, 10000 in 2013.
// 2013 can take at most 5000 (grant 1000). 2014 has 5000 + 2500 = 7500 room, so grant 1000 again.
test('catch-up: 5000 in 2013 after three empty years earns 1000 grant, capped at 5000 a year', () => {
  const r = grantPlan({ birthYear: 2010, currentYear: 2013, past: [], planned: 5000, returnPct: 0 });
  assert.equal(r.rows[3].grant, 1000);
  assert.equal(r.rows[4].cumGrant, 2000);
});

// 18 deposits of 2500 (2010-2027) = 45000, plus the 7200 grant, with 0% return = 52200.
test('balance at age 18 is contributions plus grant, 52200 with no return', () => {
  const r = grantPlan({ birthYear: 2010, currentYear: 2010, planned: 2500, returnPct: 0 });
  near(r.contributed, 45000);
  near(r.balance, 52200);
  assert.equal(r.endYear, 2027);
});

// No contributions at all: unused room 2500 x 18 = 45000. 20% = 9000, capped by the 7200 grant left.
test('no contributions leaves the full 7200 grant missed', () => {
  const r = grantPlan({ birthYear: 2010, currentYear: 2010, planned: 0, returnPct: 0 });
  assert.equal(r.grant, 0);
  near(r.missed, 7200);
});

// Optimal plan: 2500 a year for 14 years (grant 500 each) then 1000 in year 15 (grant 200).
// Total 14 x 2500 + 1000 = 36000 = 7200 / 0.2, reached in 2024.
test('optimal plan contributes exactly 36000 and reaches the grant in 2024', () => {
  const r = grantPlan({ birthYear: 2010, currentYear: 2010, planned: 0, returnPct: 0 });
  near(r.optimal.contributed, 36000);
  near(r.optimal.grant, 7200);
  assert.equal(r.optimal.reachedYear, 2024);
});

test('zero inputs give zero outputs with no NaN', () => {
  const r = grantPlan({ birthYear: 2010, currentYear: 2010, planned: 'x', returnPct: 0 });
  assert.equal(r.contributed, 0);
  assert.equal(r.balance, 0);
  assert.ok(Number.isFinite(r.optimal.grant));
  assert.equal(RATES.lifetimeGrant, 7200);
});
