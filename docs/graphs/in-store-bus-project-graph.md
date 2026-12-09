# In-Store Bus Project Graph

This graph is the project-level map for the In-Store Bus pilot. It covers the operational flow, issuance paths, payment and settlement, order lifecycle, cancellation rules, role boundaries, raw data, Metabase fields, and reporting.

> This is the source graph for the Figma/FigJam project graph. The GitHub copy is kept in Markdown so the team can review it directly, diff changes, and use it as the documentation source.

## Core system graph

```mermaid
flowchart LR
  agent["Co-op Agent"]
  buyer["Passenger / Buyer"]
  supervisor["Supervisor"]
  finance["Finance Manager"]
  sales["Sales Manager"]
  manager["Manager"]

  subgraph acquisition["1. Customer & Order Capture"]
    search["Search trips"]
    select["Select route, date, seats"]
    passengerData["Capture passenger data"]
    orderDraft["Create order draft"]
  end

  subgraph issuance["2. Issuance Paths"]
    apiIssue["API issuance"]
    manualIssue["Manual issuance"]
    holdSeat["Hold seat before payment"]
    issueBeforePay["Issue before payment"]
  end

  subgraph payment["3. Payment & Settlement"]
    payPanel["Pay panel"]
    cash["Cash at booth"]
    link["Send payment link"]
    onlinePay["Online payment"]
    installment["SnappPay installment"]
    ledger["Transaction ledger"]
    settlement["Partner settlement"]
  end

  subgraph lifecycle["4. Order Lifecycle"]
    pending["Pending payment"]
    confirmed["Confirmed"]
    issued["Ticket issued"]
    cancelled["Cancelled"]
    refunded["Refunded"]
    failed["Payment failed"]
  end

  subgraph cancellation["5. Cancellation Rules"]
    policy["Co-op penalty policy"]
    requestCancel["Cancellation request"]
    approval["Role-based review"]
    closeOrder["Close order"]
  end

  subgraph data["6. Data, Reporting & Controls"]
    raw["Raw operational tables"]
    meta["Metabase-ready fields"]
    dashboard["Role-based dashboards"]
    audit["Audit trail"]
    export["Excel / PDF / JPG export"]
    permissions["Role permissions"]
  end

  agent --> search
  search --> select
  select --> passengerData
  passengerData --> orderDraft
  orderDraft --> apiIssue
  orderDraft --> manualIssue
  manualIssue --> holdSeat
  manualIssue --> issueBeforePay
  apiIssue --> payPanel
  holdSeat --> payPanel
  issueBeforePay --> payPanel
  payPanel --> link
  payPanel --> cash
  payPanel --> onlinePay
  payPanel --> installment
  link --> onlinePay
  onlinePay --> pending
  cash --> confirmed
  installment --> pending
  pending -->|"payment success"| confirmed
  pending -->|"timeout or failure"| failed
  confirmed --> issued
  issued --> requestCancel
  requestCancel --> policy
  policy --> approval
  approval --> closeOrder
  closeOrder --> cancelled
  cancelled --> refunded
  failed --> closeOrder
  confirmed --> ledger
  issued --> ledger
  cancelled --> ledger
  ledger --> settlement
  orderDraft --> raw
  ledger --> raw
  raw --> meta
  meta --> dashboard
  raw --> audit
  dashboard --> export
  permissions --> dashboard
  supervisor --> approval
  finance --> settlement
  finance --> ledger
  sales --> dashboard
  manager --> dashboard
```

## Visual style layers

The Figma graph should keep these layers visually distinct:

| Layer | Suggested style | Purpose |
|---|---|---|
| Actors and roles | Dark navy | Ownership and access boundaries |
| Capture and order creation | Blue | Customer and order intake |
| Issuance | Green | API and manual ticket issuance |
| Payment and settlement | Amber | Money movement and financial states |
| Lifecycle states | Purple | Order status transitions |
| Cancellation | Red | Risk, penalty, cancellation and refund |
| Data and reporting | Teal | Raw data, Metabase, dashboards and audit |

## Required detail panels

The graph should have dedicated detail panels for:

- API issuance and manual issuance
- Seat selection for one or more passengers
- Passenger data before payment-link creation
- Base fare, SnappPay markup, SnappTrip margin and final passenger payment
- Installment amount versus total payable amount
- Cash, payment-link and online payment paths
- Co-op-specific cancellation penalty rules
- Role permissions for Agent, Supervisor, Finance Manager, Sales Manager and Manager
- Raw tables and Metabase-ready fields for branch, co-op, agent, service, route, order, payment and settlement
- Audit trail and export requirements

## Scope boundary

The current graph represents the pilot flows. The manual “enter ticket amount only” path is intentionally not included as an issuance path; it remains an out-of-scope or decision item until the product and finance rules are confirmed.
