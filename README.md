# Snapptrip In-Store

Interactive Persian, right-to-left Bus In-Store panel prototype for cooperative counter sales.

## Run locally

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5173/ in Chrome. The Vite project serves the complete interactive demo in `index.html`.

## Project files

- `index.html`: complete agent, manager and finance prototype.
- `src/panel.fragment.html`: earlier payment-request panel source retained for reference.
- [PRD v0.4 demo gap analysis](docs/PRD-v0.4-demo-gap-analysis-fa.md): Persian mapping of demo flows and remaining acceptance work.

All tickets, passenger data, issuance, SMS, payments, installment eligibility, cancellations, refunds, role checks and settlement amounts in this prototype are simulated. It has no production backend, authentication, ticket-issuer connection, or payment integration. Do not treat sample fee rates or statuses as approved Finance policy.
