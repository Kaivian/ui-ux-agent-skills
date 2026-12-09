# Product decisions and behavioral evidence

Choose the row that matches what the person came to do. These are example tasks for an audit or usability session. Adapt the starting state and wording to the product.

| User intent | Task to try | Evidence to record |
| --- | --- | --- |
| Try a product for the first time | Starting with an empty project, create one usable result. Identify which setup questions the person can answer only after trying the product. | First saved or usable result, requests for help, required steps that could move until their answer is needed. |
| Resume work | Leave partway through a draft to look up a detail, then return by the supported route. Ask what was saved and what remains. | Retained values, visible step or item, first action on return, repeated work. In a lab task, cues present before interruption helped people resume. Test which cue carries over in this product. [Altmann & Trafton, 2004](https://escholarship.org/uc/item/18b4r661) |
| Browse or compare | Find two offers meeting the same constraint, inspect one, then return to compare. | Preserved filters and shortlist, comparable units, missing information, whether saving for later achieves the stated goal. |
| Buy or renew | Given a budget and billing period, choose an eligible plan. Before committing, ask for the amount due today, the next charge and any optional extras. | The displayed values and where they appear, the person's prediction if observed, selected extras, and whether edits preserve previous choices. |
| Decline or leave | Decline an add-on or stop the next renewal in a test account. Trace the effective date, remaining access and confirmation. | Wording and steps on each path, consequences disclosed before commitment, and persisted final status. A decision to leave can be a successful task. |

For a first-use flow, Wroblewski's form-design talk illustrates gradual engagement. In a chart builder that supports previews, try plotting sample data before asking for a workspace name. If an account is needed to save, keep the preview through sign-in. Compare how many first-time users create and retrieve their chart, with the same task and starting data in each version. [UI12 talk and slides](https://origin.lukew.com/ff/602/ui12-web-form-design-best-practices)

## Changing your mind at checkout

Give the shopper two constraints, such as a maximum initial charge and a desired term. Pick a qualifying **non-default** offer so a reset will be visible. Start a short record of the selected plan, currency, first charge and period covered, then the renewal amount and interval. Use the figures displayed in this session.

| Decision | What to do | What to compare |
| --- | --- | --- |
| Consider a longer term | Before activating the offer, read its label and the current summary. Switch once, wait for the price to settle, then switch back. | Could the shopper predict the extra amount due today? Subtract the original first charge from the revised first charge. A lower monthly equivalent can exceed the initial budget. Check that reversing restores both the first and renewal terms. |
| Go back to compare | From checkout, use browser Back. Record which term is visibly selected. Open the same plan again without touching the term selector. | Compare both checkout summaries. A highlighted pricing tab alone cannot establish what will be ordered. Record whether the browser restored the prior page from memory or loaded it again when this affects reproduction. |
| Decide whether to commit | At the payment form, read the action label together with the adjacent amount and any text explaining what a click does. | Do those words describe the same next step (review, open a payment provider, or pay)? Verify against the actual flow in a test checkout if available. In a live pre-payment review, identify the last observed step and keep submission and charge outcome unverified. |

For a failed round trip, report the starting term, intervening action, resulting term and difference in the first charge. A usability session can then ask the shopper to state the payable total after returning, before pointing out the changed selection.

## Interpret choices and defaults

Across 50 experiments on assortment size, Scheibehenne and colleagues found a near-zero average choice-overload effect with substantial variation. A later synthesis identified factors including the difficulty of the decision and how well people knew their preferences. When two plans show different units or omit renewal terms, align those attributes and repeat a realistic selection task before proposing to remove plans. [Scheibehenne et al., 2010](https://doi.org/10.1086/651235) · [Chernev et al., 2015](https://doi.org/10.1016/j.jcps.2014.08.002)

A synthesis of 58 studies found that preselection often changed the option people chose, with effects varying across settings. Treat an accepted default as an ambiguous expression of preference. Keep the decision visible, let people change it, and seek an explicit choice for a paid extra. Ask what they believe they selected before showing the receipt. [Jachimowicz et al., 2019](https://doi.org/10.1017/bpp.2018.43)

Mathur and colleagues documented 1,818 instances of dark patterns in a crawl of about 11,000 shopping sites. Their public dataset records the displayed text, category, location and a separate judgment about deception. Use it to recognize a pattern worth investigating. For example, revisit a countdown offer after expiry and check whether the price or availability actually changed. Record reproducible behavior before attributing deception or estimating its effect on buyers. [Study and method](https://economics.princeton.edu/working-papers/dark-patterns-at-scale-findings-from-a-crawl-of-11k-shopping-websites/) · [Authors' labeled data](https://github.com/aruneshmathur/dark-patterns/blob/master/data/final-dark-patterns/dark-patterns.csv)

## Diagnose a drop in completion

1. Define the event, denominator and window. For example, count unique checkouts that reached payment and completed within 24 hours, divided by unique checkouts that reached payment in the same cohort. Allow the full follow-up window. Count retries against their original checkout.
2. Compare plausible explanations. In Baymard's US survey, shoppers reported leaving carts while still browsing as well as leaving because checkout was difficult. Its survey describes recalled reasons. A store's exit event records where a visit ended. Check intent, quoted price, availability or a reproducible input error before attributing that exit to the interface. [Baymard checkout research](https://baymard.com/research-articles/ecommerce-checkout-usability-report-and-benchmark)
3. Choose the measure from the person's goal. For a plan picker, use correct selection for a stated need and correct recall of the renewal charge. Pair checkout completion with unintended add-ons, reversals or support contacts when those data exist. For a repeat-use tool, define return around its natural usage cycle and count completion of the useful task. [Rodden et al., HEART and goal-based metrics](https://research.google/pubs/measuring-the-user-experience-on-a-large-scale-user-centered-metrics-for-web-applications/)
4. Choose evidence for the claim. A walkthrough can reproduce a fee first disclosed after account creation. A neutral task with representative participants can reveal how they interpreted it. A randomized comparison can test whether earlier disclosure changed outcomes. Record the audience, input method and scope of each result. With only a screenshot or funnel, report the open question and the smallest check that could distinguish the explanations.
