// UI wiring for RESP Grant Optimizer.
import { $, money, kpis, table, rowEditor, readForm, onInput, ready } from './ui.js';
import { lineChart } from './chart.js';
import { grantPlan } from './calc.js';

const DEFAULTS = [
  { year: 2018, amount: 2500 },
  { year: 2019, amount: 2500 },
  { year: 2020, amount: 1500 },
  { year: 2021, amount: 2500 },
  { year: 2022, amount: 2500 },
  { year: 2023, amount: 2500 },
  { year: 2024, amount: 2500 },
  { year: 2025, amount: 2500 },
];

const editor = rowEditor($('#past'), {
  columns: [
    { key: 'year', label: 'Year', type: 'number', step: '1', min: 1990 },
    { key: 'amount', label: 'Contributed ($)', type: 'number', min: 0 },
  ],
  rows: DEFAULTS,
  blank: { year: 2025, amount: 0 },
  addLabel: '+ Add year',
  onChange: () => render(),
});

function render() {
  const f = readForm($('#inputs'));
  const p = grantPlan({
    birthYear: f.birthYear,
    currentYear: f.currentYear,
    past: editor.get(),
    planned: f.planned,
    returnPct: f.returnPct,
  });

  kpis($('#kpis'), [
    { label: 'Grant by age 17 under your plan', value: money(p.grant, 0), tone: 'good' },
    { label: 'Grant missed by age 17', value: money(p.missed, 0), tone: p.missed > 0 ? 'bad' : '' },
    { label: 'Balance at age 18', value: money(p.balance, 0), tone: 'main' },
    { label: 'Optimal plan contributes', value: money(p.optimal.contributed, 0) },
  ]);

  $('#verdict').textContent = p.missed > 0
    ? `Your plan misses ${money(p.missed, 0)} of grant. Unused room is lost after the year the child turns 17.`
    : p.optimal.reachedYear
      ? `The full grant of ${money(p.optimal.grant, 0)} is reached in ${p.optimal.reachedYear} with ${money(p.optimal.contributed, 0)} contributed.`
      : `Your plan earns ${money(p.grant, 0)} of grant by age 17.`;

  table($('#table'), ['Year', 'Your contribution', 'Your grant', 'Optimal contribution', 'Optimal grant'],
    p.rows.map((x, i) => [String(x.year), money(x.contributed, 0), money(x.grant), money(p.optimal.rows[i].contributed, 0), money(p.optimal.rows[i].grant)]),
    { num: [1, 2, 3, 4], tall: true });

  lineChart($('#chart'), {
    labels: p.rows.map((x) => String(x.year)),
    series: [
      { name: 'Your plan', data: p.rows.map((x) => x.cumGrant) },
      { name: 'Optimal plan', data: p.optimal.rows.map((x) => x.cumGrant) },
    ],
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
