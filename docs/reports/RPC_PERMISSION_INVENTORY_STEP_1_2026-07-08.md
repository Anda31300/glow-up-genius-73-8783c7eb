# RPC PERMISSION INVENTORY REPORT — STEP 1 — 2026-07-08

> **Scope guard:** metadata + name-search only. No function bodies were read for this report;
> `pg_proc.prosrc` / `pg_get_functiondef` were **not** used as inputs to any classification here.
> No security verdict, no vulnerability call, no remediation — those are Step 2 / later.
> Source of truth: live production `pg_proc` / `pg_get_function_*` (authoritative COUNT query) + repo name-search.

---

## 1. Total SECURITY DEFINER functions
**33** functions in schema `public`, all owned by `postgres`. Authoritative counts (single aggregate query):

| Metric | Count |
|---|---|
| Total SECURITY DEFINER | **33** |
| Trigger-returning | 4 |
| Non-trigger (RPC-shaped) | 29 |
| `anon` EXECUTE = true | 30 |
| `authenticated` EXECUTE = true | 32 |
| `anon` EXECUTE **and** non-trigger | 26 |
| `authenticated` EXECUTE **and** non-trigger | 28 |

## 2. Count executable by `anon`
**30** have `anon` EXECUTE = true. Of these, **4 are trigger functions** (see §4), so **26** are anon-executable *and* directly RPC-callable. The 3 without anon EXECUTE: `admin_set_blocked`, `admin_set_credits`, `deduct_credits_atomic`.

## 3. Count executable by `authenticated`
**32** have `authenticated` EXECUTE = true (all 33 except `deduct_credits_atomic`). Of these, 4 are triggers → **28** authenticated-executable *and* directly callable. All 33 have `service_role` EXECUTE = true.

Exposure breakdown of the **29 non-trigger** functions:
- **26** exposed to anon (⇒ also authenticated)
- **2** authenticated-only, not anon: `admin_set_blocked`, `admin_set_credits`
- **1** exposed to neither public role (service_role + postgres only): `deduct_credits_atomic`
- 26 + 2 + 1 = 29 ✓

## 4. Trigger-only functions (Category A — not directly RPC-callable)
Return type `trigger`; PostgREST will not invoke these via `/rest/v1/rpc/…` even though the EXECUTE grant shows true. **4 functions:** `enforce_max_characters_per_user`, `handle_new_user`, `handle_new_user_consent`, `update_last_active_at` — all show anon ✓ / auth ✓, but that grant bit is inert for RPC.

## 5. Callable RPC functions (non-trigger) — **29**, full permission matrix

| # | Function | args | anon | auth | svc | volatility |
|---|---|---|---|---|---|---|
| 1 | `admin_find_user_by_email` | search_email text | ✓ | ✓ | ✓ | volatile |
| 2 | `admin_set_blocked` | p_user_id, p_blocked | — | ✓ | ✓ | volatile |
| 3 | `admin_set_credits` | p_user_id, p_credits | — | ✓ | ✓ | volatile |
| 4 | `award_onboarding_credits` | p_user_id | ✓ | ✓ | ✓ | volatile |
| 5 | `complete_onboarding_step` | p_user_id, p_step_id | ✓ | ✓ | ✓ | volatile |
| 6 | `consume_refinement_atomic` | p_user_id, p_history_id, p_variant_index, p_max_count | ✓ | ✓ | ✓ | volatile |
| 7 | `deduct_credit` | _user_id, _amount | ✓ | ✓ | ✓ | volatile |
| 8 | `deduct_credits_atomic` | p_user_id, p_amount, p_operation_id | — | — | ✓ | volatile |
| 9 | `distribute_yearly_bonuses` | (none) | ✓ | ✓ | ✓ | volatile |
| 10 | `ensure_default_character` | p_user_id | ✓ | ✓ | ✓ | volatile |
| 11 | `get_inactive_users` | p_inactive_days | ✓ | ✓ | ✓ | volatile |
| 12 | `get_or_create_referral_code` | p_user_id | ✓ | ✓ | ✓ | volatile |
| 13 | `has_role` | _user_id, _role | ✓ | ✓ | ✓ | stable |
| 14 | `increment_daily_usage` | p_cost_eur | ✓ | ✓ | ✓ | volatile |
| 15 | `is_admin` | user_id | ✓ | ✓ | ✓ | stable |
| 16 | `is_in_billing_grace_period` | p_user_id | ✓ | ✓ | ✓ | stable |
| 17 | `preview_expired_history` | (none) | ✓ | ✓ | ✓ | volatile |
| 18 | `purge_expired_history` | (none) | ✓ | ✓ | ✓ | volatile |
| 19 | `purge_expired_history_preview` | (none) | ✓ | ✓ | ✓ | stable |
| 20 | `purge_storage_candidates` | p_family, p_expired_days, p_grace_days, p_limit, p_offset | ✓ | ✓ | ✓ | volatile |
| 21 | `redeem_gift_card_v2` | p_user_id, p_code | ✓ | ✓ | ✓ | volatile |
| 22 | `redeem_promo_code_atomic` | p_code, p_user_id | ✓ | ✓ | ✓ | volatile |
| 23 | `refund_credits_autopilot` | p_user_id, p_amount, p_operation_id | ✓ | ✓ | ✓ | volatile |
| 24 | `refund_credits_refinement` | p_user_id, p_amount, p_operation_id | ✓ | ✓ | ✓ | volatile |
| 25 | `refund_credits_sse_failure` | p_user_id, p_amount, p_operation_id | ✓ | ✓ | ✓ | volatile |
| 26 | `release_refinement_atomic` | p_user_id, p_history_id, p_variant_index | ✓ | ✓ | ✓ | volatile |
| 27 | `reward_referrer` | p_new_user_id | ✓ | ✓ | ✓ | volatile |
| 28 | `run_scheduled_purge` | (none) | ✓ | ✓ | ✓ | volatile |
| 29 | `sync_monthly_credits` | (none) | ✓ | ✓ | ✓ | volatile |

Of these 29: rows 2 & 3 are authenticated-only, row 8 is service_role-only, the other **26 are anon-exposed**.

## 6. Admin-like exposed functions (Category E)
Functions whose **name** signals admin/privileged intent, and their exposure:

| Function | Exposure | Note |
|---|---|---|
| `admin_find_user_by_email` | **anon + authenticated** | "admin_" prefix, anon-exposed |
| `admin_set_blocked` | authenticated only | "admin_" prefix |
| `admin_set_credits` | authenticated only | "admin_" prefix |
| `is_admin` | anon + authenticated | predicate (role check), not a mutation |
| `has_role` | anon + authenticated | predicate (role check), not a mutation |

## 7. Payment / credit / refund / promo / purge / user-data functions exposed to anon or authenticated (Category F)
Grouped by domain (exposure = anon+auth unless noted):

- **Credit grant/adjust:** `award_onboarding_credits`, `deduct_credit`, `distribute_yearly_bonuses`, `sync_monthly_credits`, `reward_referrer`
- **Refund (credit-adding):** `refund_credits_autopilot`, `refund_credits_refinement`, `refund_credits_sse_failure`
- **Gift/promo:** `redeem_gift_card_v2`, `redeem_promo_code_atomic`
- **Usage/quota counters:** `consume_refinement_atomic`, `release_refinement_atomic`, `increment_daily_usage`
- **User data (read):** `get_inactive_users`, `admin_find_user_by_email`, `preview_expired_history`, `purge_expired_history_preview`
- **User data (destructive/purge):** `purge_expired_history`, `run_scheduled_purge`, `purge_storage_candidates`
- **User data (create/mutate):** `get_or_create_referral_code`, `ensure_default_character`, `complete_onboarding_step`
- **Not exposed (svc-only, listed for contrast):** `deduct_credits_atomic`

Count of Category-F functions exposed to anon or authenticated: **23**.

## 8. Active app references found (name search — `.rpc('name')` / comment mentions)

**Frontend `src/` (user-scoped `supabase` client):**
- `has_role` — 5 call sites (useEnhancementGeneration ×2, AdminDiagnostics, Admin, AdminDiagnosticsAnalyzer, AdminOracle)
- `complete_onboarding_step`, `award_onboarding_credits` — useOnboardingChecklist
- `get_or_create_referral_code` — ReferralShare
- `redeem_gift_card_v2`, `redeem_promo_code_atomic` — RedeemCodeCard
- `admin_set_credits`, `admin_set_blocked` — admin components (CreditsManagement, UsersManagement) via `untypedRpc`
- `is_admin` — appears in generated `integrations/supabase/types.ts` only (type def, not a call site)

**Backend `supabase/functions/`:**
- `admin_find_user_by_email` — admin-simulate-purchase
- `deduct_credit` — analyze-image (`supabase.rpc`)
- `purge_storage_candidates` — purge-storage
- `get_inactive_users` — send-reengagement
- `consume_refinement_atomic`, `release_refinement_atomic`, `increment_daily_usage`, `deduct_credits_atomic`, `refund_credits_sse_failure`, `refund_credits_refinement`, `refund_credits_autopilot`, `reward_referrer` — enhance-image (mostly via `supabaseAdmin`/`adminClient`/`supabaseRef` = service_role)
- `ensure_default_character` — referenced in `_shared/characterLockEngine.ts` **comments only** (no `.rpc()` call matched)

**No active `.rpc()` call site found by name search** (candidates for cron-only / internal-only — confirm via pg_cron separately, NOT this step):
`distribute_yearly_bonuses`, `sync_monthly_credits`, `run_scheduled_purge`, `purge_expired_history`, `preview_expired_history`, `purge_expired_history_preview`, `is_in_billing_grace_period`.
*(Name search only; a dynamic-string call or a pg_cron schedule would not appear here.)*

## 9. Migration / file references found (name search)
**All 33 functions have at least one defining migration** (35 migration files matched). Key definers:
- Onboarding: `20260504_v40_onboarding_rpcs.sql`, `20260621005/006_*onboarding*`
- Admin: `20260605001_admin_credit_block_rpcs.sql`, `20260503_admin_find_user.sql`
- Credits/atomic: `20260621001_create_deduct_credits_atomic.sql`, `20260225001_v14_6c_atomic_credits.sql`, `20260414_v16_4_blindage_credits.sql`, `20250104_atomic_credits.sql`
- Refund: `20260226_autopilot_refund.sql`
- Purge/retention: `20260505004_rgpd_data_retention_cron.sql`, `20260505005_fix_purge_subscription_guard.sql`, `20260704002-007_*purge_storage*`
- Billing/usage: `20260502002_p1_billing_grace_period.sql`, `20260502004_p1_monthly_credit_sync.sql`, `20260503002_p0_daily_usage_counters.sql`, `20260503003_p0_yearly_bonus_system.sql`, `20260620001_plan_a_yearly_bonus_split.sql`
- Referral: `20260503006_p2_referral.sql`
- Characters: `20260427001/002_characters_*.sql`
- Consent/legal: `20260618001_sprint1_legal_auth_consent.sql`
- Refinement usage: `20260612000001_refinement_usage.sql`

> Caveat (project schema-drift rule): a migration defining a function does **not** guarantee the prod body matches the latest migration. Prod `pg_proc` is authoritative for *existence/grants* (used above); body reconciliation is Step 2.

## 10. Functions requiring Step 2 source-body review
**Target set = every non-trigger function exposed to anon or authenticated = 28** (29 non-trigger − 1 service-role-only `deduct_credits_atomic`). Each needs a body review to confirm presence/absence of internal `auth.uid()` / role guards before any exposure verdict. Suggested Step 2 ordering by domain sensitivity (NOT a risk verdict):

1. **Credit-adding:** `refund_credits_autopilot`, `refund_credits_refinement`, `refund_credits_sse_failure`, `award_onboarding_credits`, `reward_referrer`, `redeem_gift_card_v2`, `redeem_promo_code_atomic`, `distribute_yearly_bonuses`, `sync_monthly_credits`, `deduct_credit`
2. **Financial/availability counters:** `increment_daily_usage`, `consume_refinement_atomic`, `release_refinement_atomic`
3. **PII / user-data read:** `admin_find_user_by_email`, `get_inactive_users`
4. **Destructive user-data:** `purge_expired_history`, `run_scheduled_purge`, `purge_storage_candidates`, `preview_expired_history`, `purge_expired_history_preview`
5. **User-data mutate/create:** `get_or_create_referral_code`, `ensure_default_character`, `complete_onboarding_step`
6. **Admin mutations (authenticated-exposed):** `admin_set_blocked`, `admin_set_credits`
7. **Predicates (lowest, confirm no leak):** `has_role`, `is_admin`, `is_in_billing_grace_period`

## 11. Functions likely safe to skip in Step 2 (with reason)
- **`enforce_max_characters_per_user`, `handle_new_user`, `handle_new_user_consent`, `update_last_active_at`** (4 triggers) — trigger-returning; not invokable via PostgREST RPC regardless of the EXECUTE grant. The anon/auth EXECUTE bit is inert. Skip for exposure purposes; any body review is optional defense-in-depth, not launch-blocking.
- **`deduct_credits_atomic`** — granted to `service_role` + `postgres` only; not exposed to anon or authenticated, so outside the advisor's public-exposure concern. Skip in the exposure-remediation pass.

## 12. Exact recommended Step 2 target list (28)
```
admin_find_user_by_email, admin_set_blocked, admin_set_credits,
award_onboarding_credits, complete_onboarding_step, consume_refinement_atomic,
deduct_credit, distribute_yearly_bonuses, ensure_default_character,
get_inactive_users, get_or_create_referral_code, has_role,
increment_daily_usage, is_admin, is_in_billing_grace_period,
preview_expired_history, purge_expired_history, purge_expired_history_preview,
purge_storage_candidates, redeem_gift_card_v2, redeem_promo_code_atomic,
refund_credits_autopilot, refund_credits_refinement, refund_credits_sse_failure,
release_refinement_atomic, reward_referrer, run_scheduled_purge,
sync_monthly_credits
```
**28 names** = 26 anon-exposed + 2 authenticated-only (`admin_set_blocked`, `admin_set_credits`). `deduct_credits_atomic` intentionally excluded per §11. *(If scoping strictly to anon-exposed, drop the two `admin_set_*` → 26 targets.)*

## Cross-check vs Security Advisor (metadata level only)
- Advisor reported ~30 anon-executable + ~32 authenticated-executable SECURITY DEFINER functions.
- Metadata confirms exactly: **anon EXECUTE = 30, authenticated EXECUTE = 32, total = 33** — the advisor's raw grant reading is **accurate**.
- Nuance the advisor does not encode: **4 of those are trigger functions** (inert for RPC) and it correctly omits `deduct_credits_atomic` from anon/auth. Whether any remaining grant is an *actual* exposure risk vs an intentionally-guarded function is **deferred to Step 2** (body review) and is NOT asserted here.

---

RPC PERMISSION INVENTORY STEP 1 COMPLETE — READY FOR TARGETED BODY REVIEW
