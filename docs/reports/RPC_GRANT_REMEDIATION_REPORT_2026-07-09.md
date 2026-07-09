# RPC GRANT REMEDIATION REPORT — 2026-07-09

> Executes ONLY the scope approved in `RPC_PERMISSION_CONSOLIDATED_REPORT_2026-07-08.md`
> (single source of truth). No refactor, no SQL optimization, no rename, no trigger/RLS/
> policy/cron/billing/Stripe/RevenueCat/onboarding-logic/AI/scoring change.
> **Not committed, not pushed** — migration applied to prod DB + local migration file written.

---

## 0. Pre-flight — `refund_credits_atomic` anomaly (mandatory gate)

**Verdict: the function is MISSING in prod; the caller is STALE.**

| Check | Result |
|---|---|
| Exists in prod (`pg_proc`, any security mode, schema `public`, `refund%`) | **NO** — only `refund_credits_autopilot` / `_refinement` / `_sse_failure` exist |
| Exists as SECURITY INVOKER | NO (the existence query was not filtered on `prosecdef`) |
| Exists under another name | NO evidence — the 3 existing `refund_*` functions have different signatures/purposes |
| Defined in repo | YES — `supabase/migrations/20250104_atomic_credits.sql:80` (`p_user_id, p_amount, p_reason, p_operation_id`), never `DROP`ped by any later migration |
| Caller | `supabase/functions/refund-credits/index.ts:75` (admin-guarded edge function, service-role client) |

**Conclusion:** `20250104_atomic_credits.sql` was never applied to this prod project. Any invocation of the `refund-credits` edge function currently fails at the RPC step (function not found) — behind an admin guard, so **zero public exposure**. Per mission constraints, it was **not modified**. Follow-up decision (recreate the function vs retire the edge function) belongs to a separate mission.

---

## 1. Migration

- **Local file:** `supabase/migrations/20260709001_p0_rpc_grant_remediation.sql`
- **Applied to prod:** ✅ via MCP `apply_migration` (name `p0_rpc_grant_remediation`, project `edokwhbnurvgirjtzmyf`, result `success:true`)
- **Contents:** explicit REVOKE / explicit GRANT / the 3 approved guards. Nothing else.
- Every REVOKE names **PUBLIC, anon, authenticated** explicitly (default-privileges trap).
- Every service_role function received an explicit `GRANT EXECUTE ... TO service_role`.

## 2. Exact functions modified (25 of 29; 4 untouched by design)

**Grants → service_role only (20):**
`admin_find_user_by_email`, `consume_refinement_atomic`, `deduct_credit`, `distribute_yearly_bonuses`, `ensure_default_character`, `get_inactive_users`, `increment_daily_usage`, `is_admin`, `is_in_billing_grace_period`, `preview_expired_history`, `purge_expired_history`, `purge_expired_history_preview`, `purge_storage_candidates`, `refund_credits_autopilot`, `refund_credits_refinement`, `refund_credits_sse_failure`, `release_refinement_atomic`, `reward_referrer`, `run_scheduled_purge`, `sync_monthly_credits`

**Grants → authenticated + service_role (5):**
`award_onboarding_credits`, `complete_onboarding_step` (guard already existed), `get_or_create_referral_code`, `redeem_gift_card_v2`, `redeem_promo_code_atomic` (guards added)

**Untouched (by design):** `has_role` (19 RLS policies with `roles={public}` depend on it), `admin_set_blocked`, `admin_set_credits` (already correct), `deduct_credits_atomic` (already the reference model). Trigger functions untouched.

## 3. Grant diff (before → after, live-attested both sides)

| Grant set | Before | After |
|---|---|---|
| PUBLIC + anon + authenticated + service_role | 21 functions | **0** |
| anon + authenticated + service_role (no PUBLIC) | 5 functions | **0** |
| authenticated + service_role | 2 (`admin_set_*`) | **7** (2 admin_set + 5 flow functions) |
| service_role only | 1 (`deduct_credits_atomic`) | **21** |
| PUBLIC+anon+auth+svc (intentional) | `has_role` | `has_role` (unchanged) |

Anon-callable SECURITY DEFINER RPCs: **26 → 1** (`has_role`, RLS-required predicate).
Authenticated-callable: **28 → 8** (7 guarded/admin-guarded flows + `has_role`).

## 4. Code diff (3 functions, guard only)

Each function was re-created with its **byte-identical live prod body** (fetched via `pg_get_functiondef` on 2026-07-09, not from migrations — schema-drift rule) plus exactly one block inserted as the first statement after `BEGIN`:

```sql
  -- P0 RPC GRANT REMEDIATION (2026-07-09): caller must be the target user
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;
```

Pattern copied verbatim from `complete_onboarding_step` (`20260504_v40_onboarding_rpcs.sql:22`). Applied to: `redeem_gift_card_v2`, `redeem_promo_code_atomic`, `get_or_create_referral_code`. `redeem_promo_code_atomic` deliberately keeps **no** `SET search_path` (prod state; adding one would be an out-of-scope improvement).

## 5. Verification (all run post-apply, live prod)

**5.1 Grants — full ACL re-attestation (29/29 rows match target matrix):**
- 20 target functions: `anon=false, authenticated=false, PUBLIC=false, service_role=true` ✅
- 5 flow functions: `authenticated=true, service_role=true, anon=false, PUBLIC=false` ✅
- `has_role`: PUBLIC+anon+authenticated+service_role — untouched ✅
- `admin_set_blocked`/`admin_set_credits`: authenticated+service_role — untouched ✅
- `deduct_credits_atomic`: service_role only — untouched ✅

**5.2 Guards:** `prosrc` scan shows the guard in all 5 flow functions (3 new + 2 pre-existing) ✅. **Functional proof:** `SELECT get_or_create_referral_code(gen_random_uuid())` with non-matching `auth.uid()` → `ERROR P0001: unauthorized` at line 7 (guard fires before any read/write) ✅

**5.3 Callers — every active call site re-checked against the new grants:**

| Caller | Client | Function(s) | Status |
|---|---|---|---|
| `enhance-image` (l.470/527/811/847 svc clients) | service_role | consume/release_refinement_atomic, deduct_credits_atomic, increment_daily_usage, refund_credits_×3, reward_referrer | ✅ service_role retained |
| `analyze-image:2076` (svc client l.1319) | service_role | deduct_credit | ✅ |
| `purge-storage:193` (svc client l.190) | service_role | purge_storage_candidates | ✅ |
| `send-reengagement:82` | service_role | get_inactive_users | ✅ |
| `admin-simulate-purchase:88` | service_role | admin_find_user_by_email | ✅ |
| `refund-credits:75` | service_role | refund_credits_atomic | ⚠️ pre-existing stale caller (§0) — unchanged by this migration |
| 6 edge fns + 5 frontend pages | both | has_role | ✅ untouched |

**5.4 UI flows — authenticated grant + guard compatibility:**

| Flow | Call site | Passes own `user.id`? | Status |
|---|---|---|---|
| Gift card redeem | `RedeemCodeCard.tsx:65-68` (`liveUser.id`) | ✅ | grant kept + guard transparent |
| Promo redeem | `RedeemCodeCard.tsx:122-125` (`user.id`) | ✅ | idem |
| Referral share | `ReferralShare.tsx:35` (`user.id`) | ✅ | idem |
| Onboarding step | `useOnboardingChecklist.ts:125` | ✅ (guard pre-existing) | grant kept |
| Onboarding credits | `useOnboardingChecklist.ts:139` | ✅ (guard pre-existing) | grant kept |
| Admin credits/block | `UsersManagement.tsx:88`, `CreditsManagement.tsx:89/104` | internal admin-role guard | untouched |

**5.5 Cron dependencies:** jobs 3 (`sync_monthly_credits`), 4 (`distribute_yearly_bonuses`), 5 (`purge_expired_history`) — all present, `active=true`, schedules unchanged. Cron executes as `postgres` (job owner), which always retains EXECUTE → revokes cannot affect them. ✅

**5.6 `is_admin` internal dependency:** still called inside `deduct_credits_atomic`; SECURITY DEFINER bodies execute as owner `postgres` → unaffected by the revoke. ✅

## 6. Regression analysis

- **Zero frontend changes, zero edge-function changes.** No TypeScript touched (tsc gate not applicable).
- All revoked roles had **no legitimate call path** (verified caller inventory, Steps 1–2E + re-check above).
- Anon/authenticated callers of the 20 service_role-only functions now get SQL `42501 permission denied` via PostgREST — intended outcome; no app flow produced such calls.
- Guard blocks service_role on the 3 guarded functions (`auth.uid()` is NULL for service_role): acceptable — no edge function calls them today; documented as a known constraint if one ever needs to.
- `CREATE OR REPLACE` preserved ACLs mid-migration; Section 5 then set the final grants — no window where a flow function lost authenticated inside the single migration transaction.
- **Prod ↔ repo:** migration recorded in prod `supabase_migrations` (MCP) and mirrored at `20260709001_p0_rpc_grant_remediation.sql`. ⚠️ Until this file is committed and pushed, remember the CI auto-deploy trap: next push to `main` redeploys edge functions from whatever the tree contains — reconcile the working tree at commit time.
- Residual risk: future `CREATE FUNCTION` migrations re-inherit anon/authenticated via Supabase default privileges. Root-cause fix (`ALTER DEFAULT PRIVILEGES`) was deliberately **not** included (out of approved scope).

## 7. Launch impact

- **All 10 P0 findings closed:** credit-mutation RPCs (`deduct_credit`, 3× refunds, `reward_referrer`) and unguarded redeem flows are no longer callable by anon; cross-user PII reads (`admin_find_user_by_email`, `get_inactive_users`, `preview_expired_history`) are service_role-only.
- **All 9 P1 and 6 P2 findings closed** in the same migration.
- The anon-exposed SECURITY DEFINER surface went from 26 functions to 1 intentional predicate.
- Remaining open item for launch tracking (pre-existing, unchanged): stale `refund-credits` edge caller (§0) — admin-only, fails closed.

---

RPC GRANT REMEDIATION COMPLETE — READY FOR POST-COMPLIANCE VERIFICATION
