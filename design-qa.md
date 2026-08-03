# On / Off Ramp Design QA

## Evidence

- Source visual truth:
  - `/private/tmp/onramp-capture/desktop-buy.png`
  - `/private/tmp/onramp-capture/mobile-buy.png`
  - `/private/tmp/onramp-capture/states/buy-fee-details.png`
  - `/private/tmp/onramp-capture/states/buy-payment-selector.png`
  - `/private/tmp/onramp-capture/states/buy-proceed.png`
  - `/private/tmp/onramp-capture/states/sell-start.png`
  - `/private/tmp/onramp-capture/states/sell-proceed.png`
- Implementation evidence:
  - `/private/tmp/treflo-ramp-qa/desktop-buy-quote.png`
  - `/private/tmp/treflo-ramp-qa/desktop-buy-payment.png`
  - `/private/tmp/treflo-ramp-qa/desktop-buy-success.png`
  - `/private/tmp/treflo-ramp-qa/desktop-sell-deposit.png`
  - `/private/tmp/treflo-ramp-qa/desktop-sell-success.png`
  - `/private/tmp/treflo-ramp-qa/mobile-buy-quote.png`
  - `/private/tmp/treflo-ramp-qa/mobile-sell-quote.png`
- Combined comparison: `/private/tmp/treflo-ramp-qa/source-implementation-comparison.png`
- Source desktop: 1440 × 900 pixels at device scale factor 1.
- Implementation desktop: 1440 × 1000 pixels at device scale factor 1.
- Source and implementation mobile: 390 × 844 pixels at device scale factor 1.
- Comparison target: interaction hierarchy and workflow fidelity. The user explicitly requested Treflo's theme rather than Onramp's visual UI.

## Full-view comparison

The implementation preserves the source workflow hierarchy: fiat/crypto amount pair, asset and network selection, rate disclosure, payment or payout method, expandable fee details, primary continuation, wallet or identity/destination gate, and progressive transaction status. The implementation intentionally expands the widget into Treflo's product-page shell with persistent navigation, an order summary, compliance context, quote expiry, and activity.

## Focused-region comparison

- Quote card: source and implementation expose the same essential amount, asset, rate, network, payment method, fee disclosure, and continue controls.
- Payment selector: source UPI/IMPS choices are represented through a compact native selector with the same descriptions.
- Wallet gate: source wallet-address gate is preserved and extended with validated saved wallets and network warnings.
- Sell flow: source crypto-to-INR quote and bank payout intent are preserved, while official Onramp transaction states ground deposit detection, crypto sale, fiat transfer, and completion.
- Focused image-asset comparison was not required because the user explicitly requested Treflo's current theme and the implementation uses the existing product logo plus the established Lucide icon system.

## Required fidelity surfaces

- Fonts and typography: passed. Geist, current Treflo weights, tabular numbers, and established heading/body hierarchy are used consistently.
- Spacing and layout rhythm: passed. Quote sections, workflow steps, summary cards, and responsive stacking follow the current product's 8-point spacing rhythm and card radii.
- Colors and visual tokens: passed. Existing neutral surfaces, border tokens, semantic green/amber/red states, and the unified Treflo indigo interaction color are used throughout.
- Image quality and asset fidelity: passed. No source brand assets were copied because the requested target is workflow-only. Existing Treflo assets and the product's icon library are used.
- Copy and content: passed. Labels cover quote, wallet, payout, review, payment/deposit, processing, completion, expiry, fees, taxes, network risk, and compliance.

## Interaction verification

- Buy: quote → wallet selection and validation → review confirmation → UPI payment → processing → success.
- Sell: quote → verified bank selection → review confirmation → crypto deposit → processing → payout success.
- Tested fee expansion, quote refresh, buy/sell switching, copy controls, activity control, validation, responsive mobile navigation, and mobile quote layouts.
- No page errors were recorded. Chrome emitted one generic 404 console resource message without a corresponding failed HTTP response; it did not affect the flow or UI.

## Comparison history

### Iteration 1

- [P1] Saved wallet fixture failed EVM validation.
  - Fix: replaced it with a correctly formed 42-character EVM address.
  - Post-fix evidence: both complete browser-driven buy and sell journeys passed.
- [P2] The existing desktop shell caused horizontal mobile overflow and obscured the flow.
  - Fix: added a mobile navigation drawer, hid the desktop sidebar below the medium breakpoint, made the top bar responsive, and hid desktop floating utilities on small screens.
  - Post-fix evidence: `/private/tmp/treflo-ramp-qa/mobile-buy-quote.png` and `/private/tmp/treflo-ramp-qa/mobile-sell-quote.png`.
- [P2] The unrelated global KYC toast overlapped the ramp order summary.
  - Fix: suppressed the global toast only on the On / Off Ramp page because this flow already includes its own compliance state.
  - Post-fix evidence: final desktop implementation captures listed above.

## Findings

No actionable P0, P1, or P2 findings remain.

## Follow-up polish

- [P3] Replace the demo timing and mock transaction identifiers with backend-provided quote expiry, payment status, hashes, and UTR values when APIs are connected.
- [P3] Investigate the generic console 404 if it remains after production asset hosting is configured.

## Implementation checklist

- [x] Add left navigation and global search entry.
- [x] Implement complete buy and sell journeys.
- [x] Validate wallet, bank, amount, quote-expiry, and confirmation states.
- [x] Add processing, success, activity, fees, tax, and compliance states.
- [x] Verify desktop and mobile layouts and primary interactions.

final result: passed
