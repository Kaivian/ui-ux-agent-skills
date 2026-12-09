# Reconsidering a VPN subscription at checkout

On 9 December 2026, an expert walkthrough followed a signed-out shopper choosing VPN Plus with an initial budget of USD 60. The public pricing and payment screens used English, USD and the displayed billing country Vietnam. Chromium ran at 1440 × 960 with keyboard input and at 390 × 844 with touch emulation. The walkthrough ended at the payment form with the fields empty. It establishes interface behavior for these sessions. Customer frequency, purchase completion and actual charges remain unmeasured. [Public pricing page](https://protonvpn.com/pricing)

## Reproduce the decision

1. On the pricing page, switch from the default two years to one year and open VPN Plus. On desktop, Tab entered the period selector, Left Arrow selected one year and the next Tab reached the plan link.
2. At checkout, record USD 53.88 for the first 12 months. Select the two-year discount and wait for the summary to update. It shows USD 83.76 for the first 24 months. Both offers show renewal at USD 83.88 every 12 months.
3. Reverse the change and wait for the one-year amount to return. Read the action and terms. Use browser Back and reopen VPN Plus without changing the period. In both viewport runs, the pricing page loaded again (`pageshow.persisted === false`) with two years selected. The second checkout showed USD 83.76.

## Findings

| Priority | Observation and consequence | Change and verification |
| --- | --- | --- |
| P1 | After Back, the shopper's one-year choice became the two-year default. The next checkout exceeded the budget by USD 23.76. The form still allowed the shopper to leave before paying. | Preserve the explicit period in pricing history. Repeat steps 1–3 and verify that the second checkout matches the first in amount, period and renewal terms. |
| P2 | The term switch advertised a 65% discount. The monthly equivalent fell from USD 4.49 to USD 3.49, while the initial charge rose by USD 29.88. The higher total appeared after the switch. | Include the proposed term and initial charge in the offer label. Ask a shopper to predict the amount before selecting it, then compare the answer with the summary. |
| P2 | The payment form's action read “Get Deal”. Its agreement text referred to clicking “Pay”. These give different cues about what happens next. | Align the action and agreement with the implemented payment sequence. Verify the next step in a payment test environment and ask a participant what they expect before activation. |

[Annual checkout and payment wording](./annual-checkout.png) · [Two-year checkout after switching](./two-year-checkout.png) · [Mobile pricing after Back](./back-to-pricing.png)
