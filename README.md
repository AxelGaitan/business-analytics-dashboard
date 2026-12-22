# Branchline | Retail sales and profitability

An independent portfolio demonstration by Axel Gaitan. All figures are synthetic. The browser-ready dashboard is in [dist/index.html](dist/index.html). [Open the live dashboard](https://axelgaitan.github.io/business-analytics-dashboard/). GitHub Actions reports a successful deployment; no visitor installation is required. For local development, open that file in a modern browser. No installation, account, server or external API is required.

Choose a 2025 period, sales region and channel. The comparison uses the same months of 2024. Focus or select a bar group for exact USD amounts. Change the monthly metric to compare gross profit. Reset restores all defaults. Download CSV includes both years and the active filter selection. Print / Save PDF opens the system print dialog. Use landscape mode.

## Business definitions

The 768 deterministic records represent 24 months × 4 regions × 2 channels × 4 categories. Orders belong to one category. Dollar amounts are whole USD. Gross profit = revenue minus cost of goods sold. Gross margin = total gross profit divided by total revenue. The margin comparison uses percentage points, while revenue, orders and profit use relative change. Costs exclude tax and overhead. This demo does not ingest external data.

For 2025, sales grew faster than gross profit. Compare Furniture with Lighting in the category table to see why revenue rank and profitability can differ. The illustrative portfolio report shows the default annual selection.

## Verification

Run node verify.cjs with Node.js 20+ from this folder. Tests exercise all 45 filter combinations, both years, row counts, export contents and weighted margin arithmetic. Manual checks: switch the chart metric, use keyboard navigation, inspect exported rows and preview the landscape report. A production rollout would require a validated source schema, data freshness rules and access controls.

## Portfolio evidence and deployment

- [Case study](docs/case-study.md): business problem, implementation, synthetic dataset and reproducible results.
- [Dashboard preview](portfolio/Branchline_Cover.png) and [illustrative PDF report](portfolio/Branchline_Report.pdf).
- [GitHub Actions](https://github.com/AxelGaitan/business-analytics-dashboard/actions): model validation, real Chromium tests and publication evidence. Screenshots and a generated PDF are uploaded as workflow artifacts after successful validation.

[Live dashboard](https://axelgaitan.github.io/business-analytics-dashboard/) · [Successful deployment and three browser regressions](https://github.com/AxelGaitan/business-analytics-dashboard/actions/runs/50963792293). To publish, select GitHub Actions as the Pages source and manually run the Branchline validation and publication workflow on `main`. The deploy job runs only after successful tests. Only `dist/` is published.

## Browser regression

```sh
python -m pip install playwright==1.51.0
python -m playwright install chromium
python test_browser.py
```

The regression covers all filter/metric combinations, CSV contents, chart focus, reset, print generation and responsive widths. Test results must be confirmed from actual workflow executions.

## Related portfolio application: Triage Desk

[Source code](dist/triage/) · [Case study](docs/triage-desk-case-study.md)

Triage Desk is an independent, browser-only support ticket routing and human review demonstration, using a small synthetic English classifier and editable templates. [Open Triage Desk](https://axelgaitan.github.io/business-analytics-dashboard/triage/). It shares the existing Pages workflow, which runs all three browser regressions before deployment. No real customer data or email sending is involved.

## Related portfolio application: Relay

[Source code](dist/relay/) · [Case study](docs/relay-case-study.md)

Relay is a standalone creative review workspace with version-specific approvals, revision notes, a JSON audit trail and illustrative seat pricing. [Open Relay](https://axelgaitan.github.io/business-analytics-dashboard/relay/). All three applications are validated before the shared Pages deployment. No real collaboration service, accounts or billing are involved.

## Complete software portfolio

[Explore all five public projects — live demos, source code, case studies and verified release evidence](docs/portfolio.md).
