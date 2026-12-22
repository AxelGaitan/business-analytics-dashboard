# Triage Desk | Local support ticket routing and human review

**Axel Gaitan · Independent portfolio demonstration**

## Business problem
A small support team receives billing, delivery and sign-in requests in one inbox. Manual sorting can be repetitive, but sending an unreviewed classification or reply creates operational risk.

## Solution
A browser-based workspace suggests one of Billing, Shipping, Access or Manual, displays the recognized terms, loads an editable response template and requires human approval. The operator can override the suggestion. A session audit trail preserves the original recommendation, final queue, draft and review timestamp, with JSON export for further analysis.

## Method
The original portfolio prototype uses Multinomial Naive Bayes with equal priors and Laplace smoothing over three small synthetic English word sets. A conservative vocabulary guard routes unknown or mixed-category requests to Manual. This guard determines the visible queue when one category alone is recognized; the demonstration does not establish statistical accuracy or calibrated confidence. Replies are deterministic templates, not generated free-form text.

## Reproduce the workflow
1. Choose Duplicate payment and classify: Billing.
2. Change the final queue to Manual and edit the response. Approve locally.
3. Check that the history retains Billing as the suggestion and Manual as the final queue; Reviewed, Manual routing and Human overrides each show 1.
4. Classify a mixed request: Manual.
5. Export JSON and check the message, original suggestion, final queue, response and timestamp. Reloading clears the session.

## Verification
The real Chromium regression exercises the sample categories, extra routing cases, empty text, human override, response validation, safe rendering of untrusted text, actual JSON download, invalidation after editing, history clearing and responsive widths. Desktop and mobile screenshots are generated as workflow artifacts; actual pass/fail status is available from the repository's Actions runs.

## Scope and privacy
Use fictional tickets only. No account, server, external model API or email service is needed. The log is volatile and exported JSON is plaintext. The model is not validated for real ticket accuracy; multilingual input, negation and unseen phrasing remain limitations. Production deployment would require representative labeled evaluation, secure data retention, role-based access and integration controls.

## Source and deployment
The standalone web edition lives in [dist/triage](../dist/triage). It shares the existing Branchline Pages hosting, not its data or model. The publication workflow validates all three applications before deployment. [Live demo](https://axelgaitan.github.io/business-analytics-dashboard/triage/) · [Successful validation and deployment](https://github.com/AxelGaitan/business-analytics-dashboard/actions/runs/50963792293).
