# Relay | Creative review workflow

**Axel Gaitan · Independent SaaS portfolio demonstration**

## Business problem
Creative studios need a clear way to associate feedback and approval with a specific version of an artwork. A generic approval status can become misleading when different revisions are being reviewed simultaneously.

## Solution
Relay extends the original portfolio landing-page prototype into an interactive review workspace. Three original vector poster versions represent successive revisions. The user can switch between them, request edits with a required note, approve a version, inspect its discussion and export a chronological JSON audit trail. The project status reflects the latest version rather than an older approval. A separate subscription calculator illustrates monthly and annual seat pricing.

## Implementation
The browser-only frontend uses HTML, CSS, JavaScript and SVG with no external dependencies. Review decisions are stored in memory and scoped by version; a completed decision locks that version until the sample is reset. User-entered comments are rendered as text rather than HTML. The original pricing formula is preserved, with strict validation of seat counts and billing rates.

## Reproduce the workflow
1. Choose V1 and request edits with a note about the footer.
2. Choose V2 and request another revision.
3. Approve V3. The project status becomes Approved; older versions retain their own decisions.
4. Export JSON and inspect version identifiers, decisions, notes and timestamps.
5. Select four seats with annual billing: USD 48 monthly equivalent, USD 576 upfront, USD 144 saved annually versus monthly billing.

These are simulated workflows and illustrative prices, not measured client outcomes.

## Verification
The real Chromium regression covers version switching, required revision notes, decision locking, project status, safe text rendering, actual JSON export, valid and invalid pricing, responsive widths, reset and reload. Screenshots are generated as CI artifacts. Consult the actual workflow status before treating tests as passed.

## Boundaries
This is not a multi-user collaboration service, subscription processor or live production system. Artwork and project names are fictional. There is no authentication, upload facility, server-side storage or payment integration. Session data disappears on reload; exported JSON contains notes in plaintext. Production adoption would require authenticated user roles, durable versioned storage, audit retention and a secure billing provider.

## Source and deployment
[Standalone web edition](../dist/relay) · [Browser regression](../test_relay.py). The application shares the existing portfolio Pages hosting without changing Branchline or Triage Desk. [Live demo](https://axelgaitan.github.io/business-analytics-dashboard/relay/) · [Successful validation and deployment](https://github.com/AxelGaitan/business-analytics-dashboard/actions/runs/50963792293).
