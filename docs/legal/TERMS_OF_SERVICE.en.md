# Terms of Service — GlowRate

**Last updated: July 7, 2026**
**Version: 1.4 — Web payment migrated to Stripe Managed Payments (Stripe = Merchant of Record, sales "Sold through Link")**

---

## 1. Publisher identity (Decreto-Lei n.º 7/2004, art. 4)

In accordance with **Decreto-Lei n.º 7/2004** (Portuguese e-commerce law), the publisher of the Service is:

- **Service operator**: Antoni D'Acampora (natural person)
- **Established in**: Portugal
- **Contact email**: `support@glowrate.io`
- **Privacy email**: `privacy@glowrate.io`

---

## 2. Purpose

These Terms of Service (the "**Terms**") govern access to and use of the **GlowRate** service (the "**Service**"), published by Antoni D'Acampora. The Service performs aesthetic enhancement of photographs using artificial intelligence.

Use of the Service implies full acceptance of these Terms and of the [Privacy Policy](./PRIVACY_POLICY.en.md).

---

## 3. Access to the Service

### 3.1 Age requirement
The Service is restricted to users aged at least **16 years** (GDPR Art. 8 + Lei 58/2019 Art. 16). Younger users must obtain explicit consent from their legal guardian.

### 3.2 Account creation
Account creation requires a valid email and a password of at least 8 characters. The user warrants the accuracy of the information provided and undertakes to keep their password confidential.

### 3.3 Free-tier and abuse
GlowRate offers a limited number of free credits at sign-up. Any proven abuse (multi-accounts, fingerprint bypass, automated scripts) results in immediate account suspension without refund.

---

## 4. Credits system

### 4.1 Legal nature
GlowRate credits are **prepaid service units**, non-monetary, non-refundable except in legal cases (see article 7).

### 4.2 Acquisition
Credits may be obtained:
- **For free**: 12 starter credits at sign-up (one-time allocation)
- **Via gift cards**: codes valid until the indicated expiry
- **Via promo codes**: discount on credit purchases
- **Via Stripe** (secure web checkout — Stripe Managed Payments): subscription plans and boost credit purchases

For web purchases, Stripe acts as the **Merchant of Record**: purchases appear as "Sold through Link" on the receipt and on your bank statement (LINK.COM*). Stripe collects the payment, issues the receipt and invoice, calculates, collects and remits applicable VAT, and processes payment-related refunds and chargebacks. GlowRate remains the provider of the Service and your point of contact for its performance. You can manage your orders, subscriptions, and payment methods via the Service's customer portal or via link.com.

### 4.3 Consumption
Each operation consumes a credit amount displayed before validation. Confirmed operations are **final**, subject to the automatic refund cases listed below.

### 4.4 Credit restoration and refund policy
Credits are consumed when a generation request is successfully processed.

**Automatic credit restoration** (technical failures only):
| Case | Cap | Technical reference |
|------|-----|---------------------|
| Initial generation delivering zero usable variants (technical failure) | Up to 20 credits | `refund_credits_sse_failure` |
| Paid refinement with no delivered result | Exact debited amount, up to 80 credits | `refund_credits_refinement` |
| Auto-Pilot: credits saved by system optimisation | Up to 15 credits | `refund_credits_autopilot` |

Generated results are AI-based and may vary. Dissatisfaction with style, quality, resemblance, or subjective output does **not** automatically qualify for a credit restoration or cash refund.

Non-credit-consuming operations, as well as test or administration accounts, do not trigger any automatic credit restoration.

Cash refunds, subscription refunds, and exceptional billing issues are reviewed on a case-by-case basis. Contact support@glowrate.io to open a request.

### 4.5 Credit validity
Credits fall into three distinct categories with separate validity rules:

- **Starter credits**: the 12 credits granted to new free accounts at sign-up are a one-time allocation. They do not automatically renew on a weekly or monthly basis.
- **Subscription credits**: credits included with an active subscription plan are tied to the subscription entitlement. They may reset, expire, or become unavailable when the subscription ends, is cancelled, or expires.
- **Boost credits**: credits purchased separately (boost packs) are distinct from starter and subscription credits. They may remain available after a subscription ends, subject to the terms displayed at the time of purchase and any technical limits shown in the app.

The corresponding financial transaction records are kept for **10 years** (Portuguese accounting obligation — Código IRC) — see [Privacy Policy](./PRIVACY_POLICY.en.md) article 5.

### 4.6 Subscription cancellation and refunds

Subscriptions may be cancelled through the cancellation flow made available in the Service or by the payment provider (checkout / customer portal). Cancellation stops future renewals but does not automatically refund the current billing period already started, unless required by applicable law or expressly stated at checkout.

Where technically supported, subscription benefits remain available until the end of the paid billing period after cancellation, unless the account is suspended for breach of these Terms. Subscription credits are tied to the active subscription entitlement and may reset, expire, or become unavailable when the subscription ends, is cancelled, expires, is refunded, or is terminated (see article 4.5).

Unused subscription time, unused subscription credits, lack of use of the Service, or dissatisfaction with AI-generated results do not automatically entitle the user to a prorated cash refund.

Duplicate charges, incorrect charges, failed payments wrongly captured, or other billing errors may be corrected or refunded after support review. Exceptional subscription refund requests — including prolonged service unavailability materially affecting a paid subscription (see article 9) — are reviewed on a case-by-case basis.

If an account is suspended or terminated for breach of these Terms, prohibited content, abuse, fraud, chargeback abuse, or circumvention of technical limits, no refund is due except where mandatory law requires otherwise.

Refunds, when approved, are processed through the original payment method / payment provider where technically possible.

Nothing in this article limits the consumer's mandatory rights, including the withdrawal rights described in article 7.

---

## 5. Intellectual property

### 5.1 Original photos
The user **retains all rights** to uploaded photos. By uploading, the user warrants holding all required rights (author, photographed subjects, visible trademarks).

### 5.2 Enhanced photos
**Images generated by the Service belong entirely to the user.** GlowRate grants the user a worldwide, perpetual, transferable, exclusive licence over the enhancement result for any personal or commercial use.

### 5.3 Reuse by GlowRate
GlowRate **never** reuses photos to train its models. No photo is made public unless the user explicitly submits content to the community moderation queue (`moderation_queue`).

### 5.4 GlowRate trademark
The "GlowRate" name, logo, visual identity and associated graphic elements remain the exclusive property of the publisher. Any unauthorised reproduction is prohibited.

---

## 6. User obligations

The user undertakes not to:
- Upload illegal, defamatory, pornographic, child-pornographic content, or content infringing third-party rights
- Use the Service to create harmful deepfakes or impersonate others (see article 12)
- Attempt to bypass the Service's technical limits (rate limits, fingerprint, RLS)
- Resell or redistribute credits or Service features
- Reverse-engineer or perform mass data extraction

Any breach results in **immediate suspension** without notice.

---

## 7. Right of withdrawal (EU consumers — Decreto-Lei n.º 24/2014)

### 7.1 Principle (Right of Free Resolution / Direito de Livre Resolução)
In accordance with **article 10 of Decreto-Lei n.º 24/2014, of 14 February** (Portuguese transposition of Directive 2011/83/EU), the consumer has a **14 consecutive-day period** to exercise their right of free resolution (withdrawal) from the date of contract conclusion (purchase of credits, boost packs, or subscription to an eligible plan), without justification.

### 7.2 Exception (article 17 DL 24/2014)
However, this right **does not apply, or may be reduced proportionally**, to the extent that credits, boost credits, subscription benefits, or digital services have already been **provided, accessed, or consumed** within the withdrawal period, where the user has given **express prior consent** on a durable medium for immediate execution of the Service and acknowledged that they would lose their right of withdrawal to the extent of the service actually provided.

At purchase, a separate checkbox will be offered:
> ☐ I request immediate execution of the Service and acknowledge that I lose my right of withdrawal for credits effectively consumed (article 17 DL 24/2014).

### 7.3 Exercise
To exercise this right, the consumer may email `support@glowrate.io` or use the dedicated form in `Settings > Help`. Refund occurs within 14 days of receipt of the request, via the original means of payment (article 12 DL 24/2014).

---

## 8. Liability — AI & Hallucinations

### 8.1 Non-deterministic nature
GlowRate relies on generative AI models (Google Gemini, models via Replicate). These models produce **non-deterministic** results: the same source image may yield different results on each run.

### 8.2 AI limitations
Despite our efforts (Quantum Scoring, Biometric Locks, Identity Pass), AI may:
- Produce unexpected visual artifacts ("hallucinations")
- Fail to grasp some complex instructions
- Fail on heavily degraded photos (noise, extreme blur, overexposure)
- Marginally affect identity fidelity ("stylistic tolerance" in Creative mode)

### 8.3 Limitation of liability
GlowRate **cannot be held liable** for an AI result deemed unsatisfactory. Automatic refunds (see article 4.4) cover **technical failures** (outage, API error). Mere aesthetic dissatisfaction does not entitle a refund, save discretionary support assessment.

### 8.4 User responsibility
The user remains **solely responsible** for:
- The use made of generated images
- Compliance with third-party rights (models, visible trademarks, etc.)
- Compliance of the content with applicable laws (notably regarding deepfakes)

---

## 9. Service availability

GlowRate strives for 24/7 availability but does not guarantee zero interruption (maintenance, third-party outage Gemini/Replicate, DDoS attack). In case of prolonged unavailability (> 24h), credits consumed during that period are refunded on request.

---

## 10. Personal data

Personal-data processing is governed by the [Privacy Policy](./PRIVACY_POLICY.en.md), itself compliant with the **GDPR** and **Lei n.º 58/2019**. In particular:
- The user may **delete their account at any time** via `Profile > Delete my account` (immediate effect on account, profile, Storage photos — including images associated with the history, where technically possible — and biometric markers).
- For free or inactive accounts, the enhancement history may be automatically removed after **180 days of inactivity**, and sessions with no selected result after **30 days** — see [Privacy Policy](./PRIVACY_POLICY.en.md) article 5.
- **Financial transaction records** are **anonymised** (user-ID link removed) and kept for 10 years to comply with the Portuguese accounting obligation (Código IRC).
- Biometric markers processing ("Character Lock") is **strictly opt-in** and revocable at any time.

---

## 11. Changes to the Terms

GlowRate reserves the right to amend these Terms. Any material change is notified by email with **30 days notice**. The user may then terminate the account free of charge if refusing the new conditions.

---

## 12. AI content & deepfakes (EU AI Act 2024 Art. 50)

In accordance with Regulation (EU) 2024/1689 ("AI Act"):
- Images generated by GlowRate constitute **AI-generated content**
- Where the source model applies marking (watermark, Google SynthID), GlowRate preserves it
- The user undertakes not to use the Service to create misleading images depicting real persons without their consent

---

## 12.1 Content Moderation Policy

### Strictly Prohibited Content

GlowRate categorically prohibits:

**Minors (persons under 18 years of age)**
- Uploading or generating images of minors for aesthetic enhancement or modification
- Using the Service to process any content involving a person whose estimated age is under 18
- If a minor's face is detected, generation is automatically refused
- This check relies on automated image analysis before processing (estimation of an apparent age category — no biometric identification, no unique identification of the person); when an image is blocked before processing in the normal flow, no credit is deducted

**Public figures and celebrities**
- Creating non-consensual images of public figures, politicians, artists or celebrities
- Generating deepfakes for identity fraud, defamation or political manipulation
- Using images of third parties without their explicit consent

**Non-consensual intimate imagery (NCII)**
- Creating non-consensual intimate or sexualised images of real people
- Modifying photos to depict people in sexual situations without their consent

### Reporting

To report inappropriate content:
- **In-app**: 🚩 button available from generation results
- **Email**: `support@glowrate.io` — response within 48 business hours
- **Emergency** (CSAM): immediate reporting to competent authorities (INHOPE international network)

GlowRate reserves the right to immediately suspend any account in violation, without notice or refund.

---

## 13. Governing law & jurisdiction

These Terms are governed by **Portuguese law** (Direito português). Any dispute is subject to the **Tribunal Judicial da Comarca de Lisboa** (Portugal), subject to mandatory consumer-protection rules (consumers may also seise the courts of their domicile, in accordance with Brussels I bis Regulation 1215/2012).

### 13.1 Consumer mediation and arbitration
Before any litigation, the parties undertake to seek an amicable solution. The consumer may also use an alternative dispute-resolution mechanism (article 18 DL 24/2014 + Lei n.º 144/2015):

- **CIAB** — Centro de Informação, Mediação e Arbitragem de Conflitos de Consumo: https://www.ciab.pt/
- **CNIACC** — Centro Nacional de Informação e Arbitragem de Conflitos de Consumo: https://www.cniacc.pt/
- **EU Online Dispute Resolution platform** (ODR): https://ec.europa.eu/consumers/odr/

---

## 14. Contact

- **Support**: `support@glowrate.io`
- **Privacy / GDPR**: `privacy@glowrate.io`
- **Legal notice & publisher identity**: application footer + section 1 above
