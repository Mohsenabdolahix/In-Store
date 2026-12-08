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

## Approved demo update — 8 December 2026

- New sales capture branch, agent, sales channel, acquisition source and optional campaign tag.
- Managers can open **ردیابی سفارش** to inspect current table records and the before/after fields for each recorded action. Older orders start with an explicitly labelled baseline.
- The Metabase viewer preserves the original 38-column CSV schema. Select your export locally; its contents stay in browser memory and clear on logout. The real reference dataset from the private review preview is intentionally excluded from this public repository.
- Amount-only requests are excluded from new sales; existing records remain available. The restricted teal/neutral palette retains the light/dark switch.

Use the visible **پر کردن حساب مدیر** button on the demo login screen, then sign in to review tracing and database views. Sample credentials are displayed in the demo itself.

```sh
npm run verify
npm run build
```

Source changes are managed through this GitHub repository. Do not upload or deploy this project to ParsPack. This update adds no deployment workflow.
