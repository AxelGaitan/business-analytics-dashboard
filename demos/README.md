# Relay and Triage Desk
Independent portfolio demonstrations by Axel Gaitan. Download the branch ZIP, extract it and open either HTML file in a modern browser. No dependencies, network requests, sign-up or credentials. Use synthetic data only.

## Relay
Review the sample poster, request changes or approve it, then reset. Change seats and billing frequency. For four seats yearly, expect $576 upfront and $144 saved. Prices are fictional. A landing page prototype without billing or a collaboration backend.

## Triage Desk
Select a sample or enter an English request. Classify, review the suggested queue, edit the template and approve locally. Changing queue resets the reply. Download reviewed tickets as JSON before closing the tab. The log is volatile. Exports include the message and draft in plaintext. No email is sent.

Multinomial Naive Bayes with equal priors, add-one smoothing and a small synthetic corpus for billing, shipping and account access. A rule routes unknown or mixed vocabulary to Manual. Vocabulary is deliberately small. Negation and context are unreliable. This is an illustrative model with no validated production accuracy. Replies are templates. Before a real deployment, evaluate representative labeled tickets, enforce retention and access controls and review failures with support staff.

## Tests
Run `node verify.cjs` in this folder. The checks exercise price boundaries, review transitions, sample and unknown messages, queue overrides, empty input and log state in a simulated DOM. Test layout, keyboard use and actual file downloads separately in a browser.
