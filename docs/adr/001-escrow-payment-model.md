# ADR-001: Escrow payment model via Stripe Connect

## Status
Accepted

## Context
PawSource is a cross-border marketplace where US buyers pay for goods that ship from China. The delivery window is 2-3 weeks for direct shipping. Buyers need confidence their money is protected, and suppliers need assurance they will be paid. We need a payment model that protects both sides.

## Decision
Use Stripe Connect in platform mode with manual capture (escrow pattern):

1. At checkout, create a PaymentIntent with `capture_method: 'manual'`
2. Card is authorized (funds held on buyer's card) but not captured
3. Funds remain in escrow until delivery is confirmed via carrier tracking
4. After delivery + 72-hour buyer confirmation window, capture the PaymentIntent
5. Platform deducts commission via `application_fee_amount`
6. Remaining balance is settled to supplier via PingPong/Payoneer (USD → CNY)

## Alternatives considered

**Direct capture at checkout:** Simpler but exposes buyers to risk if supplier doesn't ship or customs rejects the goods. Refunds are slow and erode trust.

**PayPal marketplace:** Good buyer protection but high fees for cross-border transactions (4.4% + fixed fee) and limited CNY settlement options.

**Wise (TransferWise) for payouts:** Lower FX fees but no integrated payment capture. Would need Stripe for card processing + Wise for payouts, adding complexity.

**Crypto/stablecoin escrow:** Novel but regulatory nightmare for a marketplace handling food products. Consumer trust too low.

## Consequences

**Easier:** Buyer confidence (money is protected), dispute resolution (funds not yet captured), platform revenue model (commission on capture).

**Harder:** Authorization holds expire after 7 days (Stripe default, extendable to 31 days). Must monitor and re-auth if shipping takes longer. Supplier cash flow is delayed until delivery confirmation. Need to handle edge cases: auth expiry, partial delivery, customs rejection with auth still held.

## Phase
Phase 1 (MVP)
