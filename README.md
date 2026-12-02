# RESP Grant Optimizer

Capture every dollar of the Canada Education Savings Grant, including catch-up years.

**Live demo: [essa-shakeel.github.io/resp-grant-optimizer/](https://essa-shakeel.github.io/resp-grant-optimizer/)**

[![RESP Grant Optimizer screenshot](assets/preview.png)](https://essa-shakeel.github.io/resp-grant-optimizer/)

[![tests](https://github.com/Essa-Shakeel/resp-grant-optimizer/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/resp-grant-optimizer/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #60 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Canadian Tax & Accounts.

## Features

- Grant for each year: 20% of contributions on up to 2,500 a year, plus catch-up up to 1,000 a year
- Carries unused room forward, so a late contribution can still earn grant
- Shows the optimal contribution plan that reaches the 7,200 lifetime grant
- Flags grant missed by age 17 and the balance at age 18
- Cumulative grant chart for your plan against the optimal plan

## How it works

Grant each year is `20% x min(contribution, unused room, 5,000)`, capped so the lifetime total stays at 7,200. Unused room adds 2,500 a year from birth and carries forward. Grant stops after the year the child turns 17. The balance at 18 is `sum of (contribution + grant) x (1 + r)^(18 - age at deposit)`.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/resp-grant-optimizer.git
cd resp-grant-optimizer
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions. Government rates and limits change. They are editable in the tool, so verify them for the current year.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
