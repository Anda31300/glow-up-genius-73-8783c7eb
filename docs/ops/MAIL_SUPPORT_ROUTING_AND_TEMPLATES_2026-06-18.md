# Mail Support Routing & Templates — GlowRate
> Version: 2026-06-18 | Domain: glowrate.io | Review: founder before any outgoing reply

---

## 1. Mailbox Registry

| Mailbox | Purpose | Who sends |
|---------|---------|-----------|
| `hello@glowrate.io` | Marketing, newsletter, product updates, welcome/onboarding | Founder / scheduled campaigns |
| `support@glowrate.io` | User support, billing, credits, refunds, bugs, subscriptions | Founder |
| `privacy@glowrate.io` | GDPR Art. 17 erasure, data access, CCPA, data breach, DPO interim | Founder |
| `admin@glowrate.io` | Provider alerts, internal operations, DMARC reports | Founder / automated infra only |

**Rule:** never expose `admin@glowrate.io` to users. Never use `noreply@`, `no-reply@`, `billing@`, `data@`, or `newsletter@` — simplify to these 4.

---

## 2. Routing Matrix

| Inbound topic | Route to | Response time target |
|---------------|---------|---------------------|
| Account issue, login, bug | support@ | 48h business |
| Subscription / credits / refund | support@ | 48h business |
| GDPR Art. 17 erasure | privacy@ | 30 days (GDPR legal) |
| Data access / portability | privacy@ | 30 days (GDPR legal) |
| Data breach report | privacy@ | 72h (GDPR Art. 33) |
| CCPA request | privacy@ | 45 days (CCPA) |
| Newsletter opt-out / unsubscribe | hello@ | Immediate (CAN-SPAM/GDPR) |
| Press / partnership | hello@ | 72h |
| Provider invoice / alert | admin@ | Internal only |

---

## 3. What NOT to Automate (non-negotiable)

- Do NOT send legal replies automatically
- Do NOT implement automatic email to GDPR requests without founder review
- Do NOT build a CRM or marketing automation system
- Do NOT let the Telegram bot send emails automatically
- Founder reviews ALL outgoing support@, privacy@, and hello@ replies before sending

---

## 4. Templates

### T1 — Welcome (hello@glowrate.io, sent by Supabase Auth / Resend)

```
Subject: Welcome to GlowRate ✨
From: GlowRate <support@glowrate.io>

Hi {name},

Your account is ready. You have {12} starter credits to explore AI photo enhancement.

→ [Start enhancing](https://glowrate.io/upload)

Questions? Reply to this email or write to support@glowrate.io.

The GlowRate team
```

---

### T2 — Support acknowledgement (support@glowrate.io)

```
Subject: Re: Your request — GlowRate Support
From: GlowRate <support@glowrate.io>

Hi {name},

Thanks for reaching out. We've received your message and will reply within 48 business hours.

Your request: {summary_of_issue}
Reference: {ticket_id}

GlowRate Support — support@glowrate.io
```

---

### T3 — Credit refund confirmation (support@glowrate.io)

```
Subject: Credit restoration — GlowRate
From: GlowRate <support@glowrate.io>

Hi {name},

Following your report, we've reviewed your account and restored {N} credits.

Your current balance: {balance} credits.

If you have further questions, reply to this email.

GlowRate Support — support@glowrate.io
```

---

### T4 — GDPR erasure confirmation (privacy@glowrate.io)

```
Subject: Your data erasure request — GlowRate
From: GlowRate <privacy@glowrate.io>

Hi {name},

We've received your request under GDPR Art. 17 (right to erasure).

We will complete the erasure within 30 days of this notice and confirm when done.

Note: we retain financial transaction records for 10 years (Portuguese accounting law — Código IRC).

GlowRate Privacy — privacy@glowrate.io
```

---

### T5 — GDPR data access response (privacy@glowrate.io)

```
Subject: Your data access request — GlowRate
From: GlowRate <privacy@glowrate.io>

Hi {name},

We've received your data access request under GDPR Art. 15.

We will compile and send your data within 30 days.

GlowRate Privacy — privacy@glowrate.io
```

---

### T6 — Subscription billing question (support@glowrate.io)

```
Subject: Re: Billing — GlowRate
From: GlowRate <support@glowrate.io>

Hi {name},

Thanks for contacting us about your billing.

{billing_explanation}

For all subscription changes (upgrades, cancellations, refund requests), reply to this email.

GlowRate Support — support@glowrate.io
```

---

### T7 — Unsubscribe / marketing opt-out (hello@glowrate.io)

```
Subject: Re: Unsubscribe request
From: GlowRate <hello@glowrate.io>

Hi {name},

You've been removed from our marketing list. You will no longer receive promotional emails.

You'll still receive transactional emails (security, billing confirmations, account updates).

GlowRate — hello@glowrate.io
```

---

### T8 — Re-engagement (7 days, automated via send-reengagement)

Automated via `supabase/functions/send-reengagement/index.ts`.
From: `hello@glowrate.io`.
Sent only to active subscription holders who haven't used the app in 7 or 30 days.

---

### T9 — Subscription confirmation (automated via Supabase / LemonSqueezy webhook)

Automated via LemonSqueezy webhook `subscription_created` event.
From: `support@glowrate.io`.
Content: subscription tier, credits included, next renewal date.

---

### T10 — Subscription cancellation notice (automated)

Automated via LemonSqueezy webhook `subscription_cancelled` event.
From: `support@glowrate.io`.
Content: plan end date, credits expiry, boost credits status.

---

### T11 — Failed payment notice (automated)

Automated via LemonSqueezy webhook `subscription_payment_failed`.
From: `support@glowrate.io`.
Content: action required, link to update payment method.

---

### T12 — CCPA request acknowledgement (privacy@glowrate.io)

```
Subject: Your CCPA request — GlowRate
From: GlowRate <privacy@glowrate.io>

Hi,

We've received your CCPA request (subject line: "CCPA Request").

We will respond within 45 days as required by California law.

GlowRate Privacy — privacy@glowrate.io
```

---

### T13 — Data breach notification (privacy@glowrate.io → users + CNPD)

Manual. Prepared by founder. Sent within 72 hours of confirmed breach (GDPR Art. 33/34).

```
Subject: Important security notice — GlowRate
From: GlowRate <privacy@glowrate.io>

Hi {name},

We're writing to inform you of a security incident affecting your GlowRate account.

{breach_description}
{data_affected}
{actions_taken}
{recommended_user_actions}

For questions: privacy@glowrate.io

GlowRate Privacy
```

---

## 5. SPF / DKIM / DMARC Setup (Spacemail + Resend)

**IMPORTANT — ONE SPF RECORD PER DOMAIN (DNS rule)**
DNS allows only a single SPF TXT record per domain. If Spacemail and Resend both need SPF authorization, their includes MUST be merged into a single TXT record. Creating two separate `v=spf1` TXT records breaks SPF validation.

Example merged record:
```
v=spf1 include:spf.resend.com include:[spacemail-spf-include] -all
```
Replace `[spacemail-spf-include]` with the exact `include:` value from Spacemail's SPF setup docs.

- SPF: **merge** `include:spf.resend.com` + Spacemail's include into ONE `v=spf1 ... -all` TXT record at `glowrate.io`
- DKIM: add Resend DKIM keys to glowrate.io DNS (separate CNAME records — no conflict with Spacemail DKIM)
- DMARC: `v=DMARC1; p=quarantine; rua=mailto:admin@glowrate.io`
- DMARC reports: forwarded to `admin@glowrate.io` (internal only)

---

## 6. Future Cost-Tracking Reminder (not launch-blocking)

Daily credit-liability tracking should eventually distinguish:

1. Freemium starter credits (one-time, 12 at sign-up)
2. Subscription-included credits (expire on subscription end)
3. Separately purchased boost credits (survive subscription expiry, finite liability)
4. Provider/API costs already incurred
5. Future liability for unused boost credits

This is a follow-up finance/ops task, not required for the current web launch.
