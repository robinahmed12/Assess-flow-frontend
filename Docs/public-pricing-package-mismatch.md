# Business issue · Public pricing differs from recruiter checkout

**Status** · Deferred pending a commercial decision on the advertised bundles.

The public pricing page and recruiter checkout present different USD offers.

| Package | Public pricing | Stripe checkout |
| --- | --- | --- |
| Starter | 20 credits for $49 | 10 credits for $10 |
| Growth | 50 credits for $99 | 50 credits for $40 |
| Scale | 150 credits for $249 | 150 credits for $100 |

Recruiter checkout also offers separate bKash packages in BDT. The public pricing page lists only USD amounts. Customers can see a different price or credit quantity when moving from the public offer to checkout.

Confirm the approved offers and which payment methods the public page should describe. Align the public pricing copy and checkout presentation with that decision, then verify the bundles through the full purchase flow.

- [Public credit tiers](../src/features/public-pages/components/pricing-page.tsx)
- [Recruiter checkout packages](../src/features/recruiter-billing/constants/payment.constants.ts)
