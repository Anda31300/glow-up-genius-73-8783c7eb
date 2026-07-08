# Record of processing activities — GlowRate

**GDPR Article 30 + Lei n.º 58/2019 — maintained by the data controller**
**Last updated: July 7, 2026 | Version 1.5 — Payment migration to Stripe Managed Payments (Stripe = Merchant of Record)**

---

## Identity of the data controller

- **Service**: GlowRate
- **Data controller**: Antoni D'Acampora (natural person)
- **Established in**: Portugal
- **Contact**: `privacy@glowrate.io`
- **DPO**: to be appointed if GDPR Art. 37 + Lei 58/2019 Art. 9 thresholds are reached. In the meantime, contact via `privacy@glowrate.io`.
- **EU representative**: not required (publisher established in the EU — Portugal)
- **Lead supervisory authority**: **CNPD** (Comissão Nacional de Proteção de Dados) — https://www.cnpd.pt/

---

## Processing #1 — User account management

| Field | Value |
|-------|-------|
| **Purpose** | Account creation, authentication, profile management |
| **Legal basis** | Performance of the contract (Art. 6.1.b GDPR) |
| **Data categories** | Email, password (hashed), username, language, birth date, country |
| **Person categories** | Registered users |
| **Recipients** | GlowRate publisher (internal); Supabase Inc. (hosting processor) |
| **Transfers outside the EU** | No (Supabase EU Frankfurt) |
| **Retention** | While the account is active; anonymisation after a prolonged period of inactivity (EDPB recommendation ≈ 24-36 months). |
| **Security measures** | TLS 1.3, bcrypt hashing, PostgreSQL RLS, signed JWT |

---

## Processing #2 — AI-driven photo enhancement

| Field | Value |
|-------|-------|
| **Purpose** | Generation of enhanced versions of uploaded photos |
| **Legal basis** | Performance of the contract (Art. 6.1.b GDPR) |
| **Data categories** | Uploaded photos, generated prompts, quantum scores |
| **Person categories** | Registered users |
| **Recipients** | Google LLC (Gemini); Replicate Inc. (Nano Banana, FLUX); FAL Inc. fal.ai (generation fallback); Supabase (Storage) |
| **Transfers outside the EU** | Yes — United States (Google US, Replicate US, FAL US) |
| **Transfer safeguards** | Standard Contractual Clauses (SCC 2021/914); EU-US Data Privacy Framework where applicable |
| **Retention** | Original photos: max 90 days; enhanced photos: max 365 days (purge enforced through technical retention controls, currently including manually controlled and audited cleanup operations, pending full automation); history: earlier automatic cleanups — sessions with no selected result after 30 days, free/inactive accounts after 180 days of inactivity, or user `auto_delete_days` preference (data-minimisation measure, Art. 5.1.c); cascade deletion on account removal. Deletion is triggered at application level; Supabase backups and lifecycle rules may extend retention at infrastructure level. |
| **Security measures** | TLS 1.3 in transit; Supabase at-rest encryption; RLS on `history` table; no reuse for training. **Retention enforced by**: daily automated history purge (pg_cron → `purge_expired_history`, with read-only preview function `purge_expired_history_preview`); Storage cleanup in dry-run mode by default, destructive execution manual-only under strong authorisation (service-role + secret) — **no automated Storage deletion**; deletion audit log (`data_purge_audit`) for accountability (kept 24 months). |

---

## Processing #3 — Multi-Character Lock (aggregated biometric markers + reference photo)

| Field | Value |
|-------|-------|
| **Purpose** | Preserve visual identity across enhancement sessions + generate new images from a character profile (Magic Transform B.2) |
| **Legal basis** | **Explicit consent per character** (Art. 6.1.a + Art. 9.2.a GDPR + Lei 58/2019 Art. 9 — special-category data) |
| **Data categories** | (1) Aggregated markers per character: skin tone, gender, age group, identity score, rolling window of last 5 detections; (2) **Reference photo** per character (1 photo, auto-designated / user override); (3) Style reference URL and text prompt (optional) |
| **Special-category data Art. 9** | **YES — double sensitivity**: skin tone may reveal ethnic origin AND the reference photo is biometric data in the strict sense |
| **Person categories** | Registered users who explicitly enabled Character Lock for at least one character (`gdpr_consent_given = true` in `characters`) |
| **Per-user limit** | 5 characters maximum |
| **Recipients** | GlowRate publisher (internal); Supabase (DB hosting + encrypted Storage); Google Gemini + Replicate (analysis + generation, reference photo transmitted via signed URL during inference) |
| **Transfers outside the EU** | Yes — the reference photo transits through Google US (Gemini) and Replicate US during "from character" and synergy generations. Covered by SCC 2021/914 + EU-US DPF |
| **Retention** | While the character exists AND Character Lock is enabled for that character; immediate deletion (Storage + DB cascade) on consent withdrawal, character deletion, or account deletion |
| **Security measures** | Strict RLS (`auth.uid() = user_id` on `characters` + Storage bucket private RLS); **no facial embeddings** stored; signed URL 1h for reference photo access; per-character timestamped consent (`gdpr_consent_date`); majority-vote window=5 (outlier resilience); universal Anti-Drift Guard (gender flip + radical age gap blocked) |
| **DPIA** | **Strengthened** — formal DPIA recommended before public production due to reference-photo storage (strict Art. 9). DPO mandatory if scale > 1000 active users with Character Lock + reference photo (Lei 58/2019 Art. 9) |

---

## Processing #4 — Payment, subscriptions and billing (Stripe)

| Field | Value |
|-------|-------|
| **Purpose** | Credit purchase and subscription management via Stripe Managed Payments (Stripe = Merchant of Record, sales "Sold through Link") |
| **Legal basis** | Performance of the contract (Art. 6.1.b); Legal obligation (Art. 6.1.c) for accounting retention |
| **Data categories** | Stripe order and subscription identifiers, plan/variant, billing cycle, status, amount, currency, date (no card number stored on GlowRate side) |
| **Person categories** | Users having made a purchase or subscribed |
| **Recipients** | Stripe (Stripe Payments Europe, Ltd — IE / Stripe, Inc. — US) — Merchant of Record via Link: handles cards, VAT (calculation, collection, remittance), refunds, chargebacks, acting as an independent data controller; Autoridade Tributária e Aduaneira on audit |
| **Transfers outside the EU** | Yes — Stripe, Inc. US (SCC 2021/914 + EU-US DPF) |
| **Retention** | **10 years** (Portuguese accounting obligation — Código IRC + Decreto Regulamentar). On account deletion, anonymisation (`user_id` link removed) and pseudonymised retention to comply with this legal obligation (GDPR Art. 17.3.b). |
| **Security measures** | PCI-DSS compliance at Stripe; no card data stored at GlowRate; Stripe-signed webhooks (signature verification) |

---

## Processing #5 — Security, anti-abuse, fingerprint

| Field | Value |
|-------|-------|
| **Purpose** | Limit free-tier fraud, abuse prevention |
| **Legal basis** | Legitimate interest (Art. 6.1.f); Consent (Art. 6.1.a) for browser fingerprint |
| **Data categories** | IP address (transient), user agent, hashed browser fingerprint (canvas + UA + screen + timezone) |
| **Person categories** | All visitors and users |
| **Recipients** | GlowRate publisher; Sentry (logs) |
| **Transfers outside the EU** | Sentry US (SCC) |
| **Retention** | IP: Supabase Edge Functions logs ~30 days; LocalStorage fingerprint: max 13 months |
| **Security measures** | Fingerprint djb2 hash (irreversible), Sentry PII scrubbing, server-only `X-Device-FP` header |

---

## Processing #6 — Audience measurement (Analytics)

| Field | Value |
|-------|-------|
| **Purpose** | Usage statistics, UX improvement |
| **Legal basis** | Consent (Art. 6.1.a — Lei n.º 41/2004 Art. 5 + EDPB Guidelines 03/2022) |
| **Data categories** | Anonymised events (`glow_up_start`, `variant_selected`, `refine_clicked`), UI journey, session duration |
| **Person categories** | Users having consented via the cookie banner |
| **Recipients** | Google Analytics 4 (Google LLC) |
| **Transfers outside the EU** | Yes — United States (SCC + DPF) |
| **Retention** | 14 months (default GA4 setting) |
| **Security measures** | IP anonymisation enabled; no direct identifiers sent; loading conditioned on consent |

---

## Processing #7 — Technical logs & debugging

| Field | Value |
|-------|-------|
| **Purpose** | Detection and remediation of technical incidents |
| **Legal basis** | Legitimate interest (Art. 6.1.f) |
| **Data categories** | Stack traces, request path, user agent, error code (no sensitive request body) |
| **Person categories** | All users in case of application error |
| **Recipients** | Sentry (Functional Software, Inc.) |
| **Transfers outside the EU** | Yes — United States (SCC) |
| **Retention** | 30 to 90 days (Sentry retention) |
| **Security measures** | PII scrubbing active (`beforeSend` hook filters emails, tokens, IPs in clear) |

---

## Processing #8 — Community moderation (opt-in)

| Field | Value |
|-------|-------|
| **Purpose** | Manual validation of user-submitted content |
| **Legal basis** | Consent (Art. 6.1.a) — voluntary submission to `moderation_queue` |
| **Data categories** | Submitted photos, category, rejection reason where applicable |
| **Recipients** | Moderators (GlowRate admins) |
| **Transfers outside the EU** | No |
| **Retention** | 30 days after `approved` status; immediate if `rejected`; cascade on account removal |
| **Security measures** | User/admin RLS; timestamped moderation logs |

---

## Processing No. 9 — Content safety screening (detection of images of minors)

| Field | Value |
|-------|-------|
| **Purpose** | Automated analysis of every uploaded photo, before processing, to enforce the prohibition of images depicting minors (under 18), protect minors, and enforce the Terms |
| **Legal basis** | Legitimate interest (Art. 6.1.f — protection of minors, abuse prevention); performance of the contract (Art. 6.1.b — enforcement of the Terms) |
| **Data categories** | Uploaded photo; safety analysis result (categorical estimate of apparent age category). **No biometric template, no unique identification of the person — this is not biometric identification** |
| **Person categories** | Users uploading photos |
| **Recipients** | Google LLC (Gemini — vision analysis); Supabase (infrastructure) |
| **Transfers outside the EU** | Yes — Google US (SCC 2021/914 + EU-US DPF where applicable) |
| **Retention** | The screening result is tied to the analysis concerned; no dedicated safety profile is built. In the normal flow, images blocked before processing are not kept in the history and no credit is deducted |
| **Security measures** | Blocking before processing and before credit deduction in the normal flow; defensive server-side guard at generation time; neutral messaging shown to the user |

---

## Summary — Outside-EU transfer matrix

| Sub-processor | Country | Data | Safeguard |
|---------------|---------|------|-----------|
| Google LLC (Gemini) | US (+EU Vertex) | Photos + metadata | Google DPA + SCC 2021/914 + DPF |
| Replicate Inc. | US | Photos + prompts | Replicate DPA + SCC |
| FAL Inc. (fal.ai) | US | Photos (temporary signed URL) + prompts | Applicable SCC |
| Stripe, Inc. (via Stripe Payments Europe, Ltd — IE) | US | Subscription/order identifiers + amount | Stripe privacy policy + SCC + EU-US DPF + PCI-DSS compliance |
| Sentry | US (EU optional) | Technical logs | Sentry DPA + SCC |
| Microsoft (GitHub) | US | Admin webhooks (no user PII) | Microsoft DPA + SCC |
| Supabase | EU (Frankfurt) | All data | Supabase DPA + EU hosting |

---

## Data breach procedure (GDPR Art. 33-34 + Lei 58/2019 Art. 26)

1. **Detection**: Sentry alerts + Supabase monitoring + user reports
2. **Assessment**: technical team within 12h to qualify the risk (low / medium / high)
3. **CNPD notification**: within 72h if risk to rights and freedoms — online form https://www.cnpd.pt/comunicar-violacao/
4. **User notification**: without undue delay if high risk
5. **Documentation**: addition to the internal incident log

---

## Revisions

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-04-26 | Initial creation (French legal framing) — covers the 8 processing activities identified to date. |
| 1.1 | 2026-04-26 | **Portugal jurisdiction migration**: CNIL → CNPD; French Code of Commerce L123-22 → Código IRC; accounting retention 6 → 10 years with anonymisation on account deletion; "EU representative based in France" removed (publisher established in PT); cookies framework aligned with Lei 41/2004 + CNPD Orientações; Portuguese publisher identity (legal entity, NIPC, registered office). |
| 1.2 | 2026-04-27 | **Multi-character B.2**: Processing #3 extended to support up to 5 characters per user, each with separate consent. Added storage of a **reference photo per character** (private Storage, signed URL 1h) for "generation from character" (Magic Transform without upload). Outside-EU transfers extended to Google + Replicate for this photo during inference. Strengthened DPIA recommended. Strict cross-character RLS (cross-user leak prevention). |
| 1.3 | 2026-06-13 | **FAL Inc. (fal.ai)** added as image-generation sub-processor (fallback). Supabase data lifecycle clarified in Processing No. 2: deletion triggered at application level, Supabase backups and infrastructure rules independent. (Catch-up: this revision existed in the French reference version and is now reflected in this translation.) |
| 1.4 | 2026-07-04 | **B2/B2B3 legal alignment**: added Processing No. 9 (automated content safety screening / detection of images of minors — no biometric identification, no unique identification). Processing No. 2 enriched: documented retention measures (daily automated history purge via pg_cron + read-only preview function; `data_purge_audit` deletion audit log; controlled manual Storage cleanup, dry-run by default — **no automated Storage deletion**); earlier history cleanups (abandoned sessions 30 d, freemium inactivity 180 d, user preference). Header version inconsistency corrected. |
| 1.5 | 2026-07-07 | **Payment migration LemonSqueezy → Stripe Managed Payments**: Processing #4 updated — Stripe (Stripe Payments Europe, Ltd / Stripe, Inc.) becomes the payment provider and **Merchant of Record** (sales "Sold through Link"); Stripe acts as an independent data controller for payment data; VAT calculated, collected and remitted by Stripe; US transfers governed by SCC + EU-US DPF; Stripe-signed webhooks. Outside-EU transfer matrix updated accordingly. |
