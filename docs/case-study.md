# Branchline | Retail sales and profitability

**Axel Gaitan · Independent portfolio project**

## Business problem
Retail managers need to understand whether revenue growth translates into gross profit growth. Comparing regions, channels and categories requires consistent periods, weighted margins and traceable reporting.

## Solution
Branchline is a static interactive dashboard. It compares 2025 with the equivalent period in 2024, calculates revenue, gross profit, weighted gross margin and orders, and exposes category-level contributions and monthly trends. Users can filter by time, region and channel, export the selected data as CSV and print a report.

## Dataset and methodology
The deterministic fictional dataset has 768 monthly aggregates: 24 months × four regions × two channels × four categories. Revenue and cost are whole USD. Gross profit is revenue less cost of goods; margin is aggregate profit divided by aggregate revenue. Margin changes are expressed in percentage points. Costs exclude overhead and tax. No real customer records, credentials or external API are required.

## Reproduce the analysis
1. Open the dashboard and select Full year 2025, All regions and All channels.
2. The revenue card should display USD 1,834,448, the expected value asserted by the repository's tests.
3. Select North, Online and Oct–Dec. Compare monthly revenue and gross profit.
4. Download the filtered CSV: it should contain 24 data rows across both years. Recompute the selected 2025 revenue and compare it to the KPI.
5. Reset the dashboard and compare Furniture with Lighting to distinguish sales volume from profitability.

These are synthetic demonstration values and reproducible checks, not measured outcomes for a client.

## Implementation and verification
HTML, CSS, JavaScript and SVG; no runtime dependencies or backend. The model tests cover 45 filter combinations and 90 simulated chart states. The Chromium regression exercises 90 real browser states, CSV contents, reset, chart keyboard focus, PDF generation and desktop/mobile overflow. Actual pass/fail status and generated screenshots are available from the workflow runs once executed.

## Portfolio evidence
![Branchline cover](../portfolio/Branchline_Cover.png)

[Illustrative annual PDF report](../portfolio/Branchline_Report.pdf)

[Validation and publication workflow](../.github/workflows/branchline.yml)

## Scope
This is a portfolio demonstration rather than a production BI platform. External data ingestion, authentication, access controls, source validation and refresh scheduling would require a separate implementation.

## Live demonstration

[Open Branchline](https://axelgaitan.github.io/business-analytics-dashboard/) · [Successful validation and deployment](https://github.com/AxelGaitan/business-analytics-dashboard/actions/runs/50963792293).
