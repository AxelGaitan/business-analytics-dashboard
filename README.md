# Branchline | Retail sales and profitability

An independent portfolio demonstration by Axel Gaitan. All figures are synthetic. Open dist/index.html in a modern browser. No installation, account, server or external API is required.

Choose a 2025 period, sales region and channel. The comparison uses the same months of 2024. Focus or select a bar group for exact USD amounts. Change the monthly metric to compare gross profit. Reset restores all defaults. Download CSV includes both years and the active filter selection. Print / Save PDF opens the system print dialog. Use landscape mode.

## Business definitions

The 768 deterministic records represent 24 months × 4 regions × 2 channels × 4 categories. Orders belong to one category. Dollar amounts are whole USD. Gross profit = revenue minus cost of goods sold. Gross margin = total gross profit divided by total revenue. The margin comparison uses percentage points, while revenue, orders and profit use relative change. Costs exclude tax and overhead. This demo does not ingest external data.

For 2025, sales grew faster than gross profit. Compare Furniture with Lighting in the category table to see why revenue rank and profitability can differ. The illustrative portfolio report shows the default annual selection.

## Verification

Run node verify.cjs with Node.js 20+ from this folder. Tests exercise all 45 filter combinations, both years, row counts, export contents and weighted margin arithmetic. Manual checks: switch the chart metric, use keyboard navigation, inspect exported rows and preview the landscape report. A production rollout would require a validated source schema, data freshness rules and access controls.
