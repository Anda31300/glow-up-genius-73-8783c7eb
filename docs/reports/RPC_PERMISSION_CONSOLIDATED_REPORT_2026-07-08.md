# RPC PERMISSION CONSOLIDATED REPORT — FINAL PRE-REMEDIATION — 2026-07-08

> **Single source of truth for the Step 3 grant remediation.**
> READ-ONLY review. No SQL modified, no migration created, no grants revoked.
>
> **Evidence provenance:**
> - Live production ACLs re-attested 2026-07-09 via `pg_proc.proacl` (project `edokwhbnurvgirjtzmyf`) — matches Step 1 inventory (`RPC_PERMISSION_INVENTORY_STEP_1_2026-07-08.md`) exactly: 33 SECURITY DEFINER, 4 triggers, 29 RPC-callable.
> - Internal guards detected via `pg_proc.prosrc` scan (`auth.uid` presence) + targeted migration body reads.
> - Call sites: full `.rpc()` grep across `src/` + `supabase/functions/` (including multiline call forms).
> - RLS dependency scan: `pg_policies` qual/with_check contents.
> - Cron: live `cron.job` (jobs 3, 4, 5 active; run as `postgres` = job owner).
> - Steps 2A–2C narrative reports existed only in a lost session; every fact used here was **re-verified live** — nothing is carried over unverified.

**Vocabulary:** findings are classified as *grant mismatch* / *permission issue* / *launch risk* against the intended *caller model*. `svc` = `service_role`.

---

## Master matrix — all 29 SECURITY DEFINER RPCs

Current grants column: `P` = PUBLIC pseudo-role, `a` = anon, `u` = authenticated, `s` = service_role (postgres owner always retains EXECUTE).

| # | Function | Intended caller | Actual callers (verified) | Current | Recommended | auth req | svc req | anon req | Guard | Code chg | Grant chg | Priority |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `admin_find_user_by_email` | edge (svc) | `admin-simulate-purchase:88` | a·u·s | **s only** | no | yes | no | none | no | yes | **P0** |
| 2 | `admin_set_blocked` | admin UI (auth) | `CreditsManagement.tsx:104` | u·s | u·s (unchanged) | yes | yes | no | auth.uid+role | no | no | — |
| 3 | `admin_set_credits` | admin UI (auth) | `UsersManagement.tsx:88`, `CreditsManagement.tsx:89` | u·s | u·s (unchanged) | yes | yes | no | auth.uid+role | no | no | — |
| 4 | `award_onboarding_credits` | browser (auth) | `useOnboardingChecklist.ts:139` | P·a·u·s | u·s | yes | yes | no | **auth.uid ✓** | no | yes (hygiene) | P2 |
| 5 | `complete_onboarding_step` | browser (auth) | `useOnboardingChecklist.ts:125` | P·a·u·s | u·s | yes | yes | no | **auth.uid ✓** | no | yes (hygiene) | P2 |
| 6 | `consume_refinement_atomic` | edge (svc) | `enhance-image:851` (supabaseAdmin) | P·a·u·s | **s only** | no | yes | no | none | no | yes | P1 |
| 7 | `deduct_credit` | edge (svc) | `analyze-image:2076` (svc client l.1319) | P·a·u·s | **s only** | no | yes | no | none | no | yes | **P0** |
| 8 | `deduct_credits_atomic` | edge (svc) | `enhance-image:882/925` | s only | s only ✓ | no | yes | no | is_admin internal | no | **no — reference model** | — |
| 9 | `distribute_yearly_bonuses` | cron (postgres) | cron job 4 (daily 09:00) | a·u·s | **s only** | no | yes* | no | none | no | yes | P1 |
| 10 | `ensure_default_character` | edge (svc, future) | **none** (comments only, `characterLockEngine.ts:456`) | P·a·u·s | **s only** | no | yes | no | none | no | yes | P2 |
| 11 | `get_inactive_users` | edge (svc) | `send-reengagement:82` | a·u·s | **s only** | no | yes | no | none | no | yes | **P0** |
| 12 | `get_or_create_referral_code` | browser (auth) | `ReferralShare.tsx:35` | a·u·s | u·s **+ guard** | yes | yes | no | **none — missing** | **yes** | yes | P1 |
| 13 | `has_role` | RLS + UI + edge | 19 RLS policies; 5 frontend + 6 edge call sites | P·a·u·s | **unchanged** | yes | yes | **yes (RLS)** | n/a (predicate) | no | no | — |
| 14 | `increment_daily_usage` | edge (svc) | `enhance-image:916/977` | a·u·s | **s only** | no | yes | no | none | no | yes | P1 |
| 15 | `is_admin` | internal SQL | none as RPC; called inside `deduct_credits_atomic` (runs as owner → unaffected) | P·a·u·s | **s only** | no | yes | no | n/a (predicate) | no | yes | P2 |
| 16 | `is_in_billing_grace_period` | edge (svc, legacy) | **none** (edge fns read `profiles` directly) | P·a·u·s | **s only** | no | yes | no | none | no | yes | P2 |
| 17 | `preview_expired_history` | operator (manual) | none | P·a·u·s | **s only** | no | yes | no | none | no | yes | **P0** |
| 18 | `purge_expired_history` | cron (postgres) | cron job 5 (daily 04:10) | P·a·u·s | **s only** | no | yes* | no | retention guards, no caller guard | no | yes | P1 |
| 19 | `purge_expired_history_preview` | operator (manual) | none | P·a·u·s | **s only** | no | yes | no | STABLE, read-only | no | yes | P2 |
| 20 | `purge_storage_candidates` | edge (svc) | `purge-storage:193` (svc client, Bearer==svc key) | a·u·s | **s only** (explicit anon+auth revoke) | no | yes | no | read-only by design | no | yes | P1 |
| 21 | `redeem_gift_card_v2` | browser (auth) | `RedeemCodeCard.tsx:65` | P·a·u·s | u·s **+ guard** | yes | yes | no | **none — missing** | **yes** | yes | **P0** |
| 22 | `redeem_promo_code_atomic` | browser (auth) | `RedeemCodeCard.tsx:122` | P·a·u·s | u·s **+ guard** | yes | yes | no | **none — missing** | **yes** | yes | **P0** |
| 23 | `refund_credits_autopilot` | edge (svc) | `enhance-image:4904` | P·a·u·s | **s only** | no | yes | no | none (caps only) | no | yes | **P0** |
| 24 | `refund_credits_refinement` | edge (svc) | `enhance-image:4819/5141` (dynamic name) | P·a·u·s | **s only** | no | yes | no | none (caps only) | no | yes | **P0** |
| 25 | `refund_credits_sse_failure` | edge (svc) | `enhance-image:4845/4941` | P·a·u·s | **s only** | no | yes | no | none (caps only) | no | yes | **P0** |
| 26 | `release_refinement_atomic` | edge (svc) | `enhance-image:891` | P·a·u·s | **s only** | no | yes | no | none | no | yes | P1 |
| 27 | `reward_referrer` | edge (svc) | `enhance-image:5122` | a·u·s | **s only** (explicit revoke — migration intent already svc-only) | no | yes | no | none | no | yes | **P0** |
| 28 | `run_scheduled_purge` | cron (legacy) | **none** (orphaned; cron calls #18 directly) | P·a·u·s | **s only** | no | yes | no | delegates to #18 | no | yes | P1 |
| 29 | `sync_monthly_credits` | cron (postgres) | cron job 3 (monthly) | a·u·s | **s only** | no | yes* | no | none | no | yes | P1 |

\* cron jobs execute as `postgres` (job owner) — they do not need the `service_role` grant, but `service_role` is kept for manual/edge invocation. Revokes never affect cron.

**Trigger functions** (`enforce_max_characters_per_user`, `handle_new_user`, `handle_new_user_consent`, `update_last_active_at`): confirmed inert for RPC exposure (return type `trigger`, PostgREST cannot invoke). No launch concern. Excluded from remediation.

---

## A. Functions already correct (4)

| Function | Why |
|---|---|
| `deduct_credits_atomic` | service_role-only ACL — **the reference permission model** for this codebase |
| `admin_set_blocked` | authenticated+svc, internal `auth.uid()` admin-role guard, active admin-UI caller |
| `admin_set_credits` | same model as above |
| `has_role` | broad EXECUTE is **required**: 19 RLS policies with `roles={public}` evaluate it for whichever role queries the table (incl. anon). Revoking = RLS runtime errors. |

## B. Functions requiring grant changes only (22)

**→ service_role only (20):**
`admin_find_user_by_email`, `consume_refinement_atomic`, `deduct_credit`, `distribute_yearly_bonuses`, `ensure_default_character`, `get_inactive_users`, `increment_daily_usage`, `is_admin`, `is_in_billing_grace_period`, `preview_expired_history`, `purge_expired_history`, `purge_expired_history_preview`, `purge_storage_candidates`, `refund_credits_autopilot`, `refund_credits_refinement`, `refund_credits_sse_failure`, `release_refinement_atomic`, `reward_referrer`, `run_scheduled_purge`, `sync_monthly_credits`

**→ keep authenticated, revoke PUBLIC/anon (hygiene, 2):**
`award_onboarding_credits`, `complete_onboarding_step` (both already carry the correct `auth.uid()` guard)

## C. Functions requiring code changes only (0)

None.

## D. Functions requiring both grant + code changes (3)

| Function | Grant change | Code change |
|---|---|---|
| `redeem_gift_card_v2` | revoke PUBLIC/anon, keep auth+svc | add `auth.uid() IS DISTINCT FROM p_user_id → RAISE 'unauthorized'` guard |
| `redeem_promo_code_atomic` | revoke PUBLIC/anon, keep auth+svc | same guard |
| `get_or_create_referral_code` | revoke anon, keep auth+svc | same guard |

Guard template = the exact pattern already proven in `complete_onboarding_step` (`20260504_v40_onboarding_rpcs.sql:22`). All three functions' only active callers pass the caller's own `user.id`, so the guard is transparent to production flows.

## E. Functions where authenticated access must remain (8)

`has_role`, `admin_set_blocked`, `admin_set_credits`, `award_onboarding_credits`, `complete_onboarding_step`, `get_or_create_referral_code`, `redeem_gift_card_v2`, `redeem_promo_code_atomic`
(all have active browser-client call sites, or are RLS-required)

## F. Functions that must become service_role only (20)

The 20 listed in section B — plus `deduct_credits_atomic` which already is.

## G. Functions intentionally callable by anon (1)

`has_role` only — RLS evaluation necessity (19 policies with `roles={public}`). Note: it is a boolean predicate accepting arbitrary `_user_id`; the disclosure surface (role membership yes/no) is accepted as the cost of the RLS pattern. Trigger functions' anon bit is inert (not a grant to preserve intentionally, just harmless).

## H. Regression risks

1. **`has_role` must NOT be revoked** — 19 RLS policies break for anon/authenticated queries. Highest-blast-radius mistake possible in this remediation.
2. **Supabase default-privileges trap (proven 3× in this review):** `REVOKE ... FROM PUBLIC` does NOT remove the explicit `anon`/`authenticated` grants applied at function creation. Every revoke must name `PUBLIC, anon, authenticated` explicitly. (Evidence: `purge_storage_candidates`, `reward_referrer`, `get_or_create_referral_code` all had migration-time revokes that left anon/authenticated intact in prod.)
3. **Future functions re-inherit the defaults** — every new `CREATE FUNCTION` gets anon+authenticated EXECUTE again. Optional root-cause fix (`ALTER DEFAULT PRIVILEGES ... REVOKE EXECUTE ON FUNCTIONS FROM anon, authenticated`) is a separate decision: it silently changes the contract for every future migration and requires explicit GRANTs for each new frontend RPC. Recommend deciding it in Step 3 but shipping it as its own migration if accepted.
4. **`is_admin` internal dependency is safe:** `deduct_credits_atomic` calls it, but SECURITY DEFINER bodies execute as owner `postgres`, which always retains EXECUTE. Verified — revoke is safe.
5. **Cron unaffected:** jobs 3/4/5 run as `postgres`. No cron re-schedule needed.
6. **Edge functions unaffected:** all verified callers use `SUPABASE_SERVICE_ROLE_KEY` clients (`enhance-image:470/527/811/847`, `analyze-image:1319`, `refund-credits:36`, `purge-storage:190`, `send-reengagement`, `admin-simulate-purchase`).
7. **⚠️ Adjacent anomaly found (out of scope, must be checked in Step 3):** `refund-credits/index.ts:75` calls `.rpc('refund_credits_atomic')` — **no such SECURITY DEFINER function exists in prod** (not in Step 1's 33, not in today's re-attestation). Either it is SECURITY INVOKER (then outside this review's scope but grants still worth checking) or the edge function is calling a missing RPC. Verify before shipping the migration.
8. **Guard pattern vs service_role:** `auth.uid()` is NULL for service_role callers. The `complete_onboarding_step` pattern (`auth.uid() IS DISTINCT FROM p_user_id`) therefore also blocks service_role. Acceptable today (the 3 D-functions are browser-only), but if an edge function ever needs them, the guard needs a documented service_role bypass. Do not invent one now.
9. **CI auto-deploy trap (project memory):** pushing the migration to `main` auto-redeploys all edge functions. The working tree currently holds uncommitted backend state — reconcile before the remediation push, or the deploy will ship whatever is on disk.
10. **After revoke, anon/authenticated calls return 42501 (permission denied) via PostgREST** — expected; no anon RPC flow exists in the app, and all authenticated flows are preserved by section E.

## I. Recommended migration ordering

**One migration file, one transaction** (`p0_rpc_grant_remediation`), internally ordered:

1. **Section 1 — P0 revokes (credit mutation + PII reads):** `deduct_credit`, `refund_credits_autopilot`, `refund_credits_refinement`, `refund_credits_sse_failure`, `reward_referrer`, `admin_find_user_by_email`, `get_inactive_users`, `preview_expired_history` → service_role only.
2. **Section 2 — P0 guard additions (CREATE OR REPLACE, body-identical + guard):** `redeem_gift_card_v2`, `redeem_promo_code_atomic`, then their PUBLIC/anon revokes. (`get_or_create_referral_code` same treatment, P1.)
3. **Section 3 — P1 revokes:** `purge_expired_history`, `run_scheduled_purge`, `purge_storage_candidates`, `consume_refinement_atomic`, `release_refinement_atomic`, `increment_daily_usage`, `distribute_yearly_bonuses`, `sync_monthly_credits` → service_role only.
4. **Section 4 — P2 hygiene:** `purge_expired_history_preview`, `ensure_default_character`, `is_in_billing_grace_period`, `is_admin` → service_role only; `complete_onboarding_step`, `award_onboarding_credits` → revoke PUBLIC/anon.
5. **Section 5 — verification DO block:** assert final ACLs match the target matrix (fail the migration loudly on mismatch).

Every REVOKE must be `REVOKE ALL ON FUNCTION ... FROM PUBLIC, anon, authenticated` (risk H2), followed by explicit `GRANT EXECUTE ... TO service_role` (+ `authenticated` only for section E functions).

**Pre-flight (before writing the migration):** resolve H7 (`refund_credits_atomic`) and confirm H9 (clean backend tree).

**Post-verification:** re-run the ACL attestation query; exercise the 4 preserved UI flows (referral share, gift-card redeem, promo redeem, onboarding checklist) + one admin credit edit; confirm `purge-storage` edge run; check cron job 5 executes cleanly at next 04:10.

## J. Estimated implementation size

| Item | Size |
|---|---|
| Migration SQL | 1 file, ~150–220 lines (25 revoke/grant pairs + 3 CREATE OR REPLACE + verification block) |
| Function body changes | 3 functions, ~5 lines added each (guard) |
| Frontend changes | **0** |
| Edge function changes | **0** (unless H7 reveals a missing RPC) |
| Verification | 1 ACL query + 5 UI/edge flow checks + 1 cron observation |
| Total effort | ~2–4 h including post-verification |

---

## Launch priority summary

- **P0 (before launch, blocking):** 10 functions — credit-mutation RPCs callable without caller guard (`deduct_credit`, 3× `refund_credits_*`, `reward_referrer`, `redeem_gift_card_v2`, `redeem_promo_code_atomic`) and cross-user data reads (`admin_find_user_by_email`, `get_inactive_users`, `preview_expired_history`).
- **P1 (launch window):** 9 functions — purge/counter/cron surfaces + `get_or_create_referral_code`.
- **P2 (hygiene):** 6 functions — orphaned predicates/previews + PUBLIC/anon cleanup on guarded functions.
- **No action:** 4 correct functions + 4 inert triggers.

---

RPC PERMISSION CONSOLIDATION COMPLETE — READY FOR FINAL GRANT REMEDIATION
