# RPC GRANT REMEDIATION — POST-COMPLIANCE REPORT — 2026-07-09

> Verification-first protocol: every check below ran and PASSED **before** staging.
> This report is intentionally **uncommitted** (it contains the final commit hash);
> a separate docs-only commit can be requested if desired.

---

## 1. Final commit

- **Hash:** `841a5e41afefa57eb5c58a3f5f1858233830f1db`
- **Message:** `fix(security): tighten RPC execute grants before launch`
- **local == origin/main:** ✅ both at `841a5e41`

## 2. Exact files committed (4 — explicit paths, no `git add .`)

1. `supabase/migrations/20260709001_p0_rpc_grant_remediation.sql`
2. `docs/reports/RPC_GRANT_REMEDIATION_REPORT_2026-07-09.md`
3. `docs/reports/RPC_PERMISSION_CONSOLIDATED_REPORT_2026-07-08.md`
4. `docs/reports/RPC_PERMISSION_INVENTORY_STEP_1_2026-07-08.md`

No other Step 2 report files existed on disk (Steps 2A–2E lived in chat; their findings are consolidated in the committed consolidated report).

## 3. `is_admin` RLS reconciliation (critical extra verification)

**Query:** `pg_policies` scanned for `is_admin` in `qual` AND `with_check`, all schemas.
**Result: ZERO policies reference `is_admin`.** (Empty result set — no schema/table/policy rows to list.)

- All 19 admin-gated policies use `has_role(auth.uid(), 'admin'::user_role)` — `has_role` was left untouched (PUBLIC+anon+authenticated+service_role).
- The only live dependency on `is_admin` is **inside `deduct_credits_atomic`**, a SECURITY DEFINER function that executes as its owner `postgres`; `postgres` always retains EXECUTE, so the revoke cannot break it.
- **Proof-backed conclusion: `is_admin` service_role-only is SAFE. No anon/authenticated path depends on it. No STOP condition.**

## 4. Final ACL matrix summary (live, post-push)

Aggregate: **29 non-trigger SECURITY DEFINER RPCs · anon-exposed = 1 · authenticated-exposed = 8.**

- **Anon-exposed (exactly 1):** `has_role` — intentional (19 RLS policies with `roles={public}`).
- **Authenticated-exposed (exactly 8, all intended):** `has_role`, `admin_set_blocked`, `admin_set_credits` (internal admin-role guards), `award_onboarding_credits`, `complete_onboarding_step` (pre-existing guards), `get_or_create_referral_code`, `redeem_gift_card_v2`, `redeem_promo_code_atomic` (new guards).
- **service_role-only (21):** the 20 remediated + `deduct_credits_atomic` (already correct).
- **Guards verified in `prosrc`:** 3 new (`redeem_gift_card_v2`, `redeem_promo_code_atomic`, `get_or_create_referral_code`) + 2 pre-existing (`complete_onboarding_step`, `award_onboarding_credits`) = 5/5 ✅. Functional proof (remediation phase): mismatched `auth.uid()` → `ERROR P0001: unauthorized` at the guard line.

## 5. Supabase Security Advisor reconciliation (run post-remediation)

| Finding | Items | Reconciliation |
|---|---|---|
| `anon_security_definer_function_executable` (WARN) | `has_role` + 4 trigger functions (`enforce_max_characters_per_user`, `handle_new_user`, `handle_new_user_consent`, `update_last_active_at`) | **Exactly the expected residual set.** `has_role` = intentional (RLS). The 4 triggers are `RETURNS trigger` → PostgREST cannot invoke them; the grant bit is inert (Step 1 §4). No RPC-shaped function remains anon-exposed. |
| `authenticated_security_definer_function_executable` (WARN) | the 7 intended flow/admin functions + `has_role` + the 4 triggers | All intentional (section 4) — every one carries an internal guard or is a trigger/RLS predicate. |
| `function_search_path_mutable` (WARN, ~20 fns) | pre-existing; includes some remediated functions | **Pre-existing, out of approved scope** (adding `SET search_path` = code improvement explicitly forbidden by the mission). Candidate for a separate hygiene migration. |
| `rls_enabled_no_policy` (INFO, 6 tables) | `analysis_queue`, `stripe_events`, `stripe_subscriptions`, `telegram_test_*`, `user_enhancement_preferences` | Pre-existing, unrelated to RPC grants. RLS-on with no policy = deny-all for anon/authenticated = safe posture; service_role bypasses RLS. |
| `rls_policy_always_true` (WARN, 3 INSERT policies) | `audit_generations`, `regression_corpus`, `waitlist_emails` | Pre-existing, unrelated (policy design, not function grants). |
| `auth_leaked_password_protection` (WARN) | Auth setting | Pre-existing, dashboard toggle — follow-up item. |

**Nothing unexplained. The two advisor lints that motivated this mission (anon/authenticated SECURITY DEFINER exposure) are now reduced to intentional/inert residuals only.**

## 6. Cron verification

Jobs re-attested live: **3** `glowrate-monthly-credit-sync` (`5 0 1 * *`) · **4** `glowrate-yearly-bonus-distribute` (`0 9 * * *`) · **5** `glowrate-daily-history-purge` (`10 4 * * *`) — all `active=true`, commands unchanged (`sync_monthly_credits()`, `distribute_yearly_bonuses()`, `purge_expired_history()`). pg_cron executes as the **job owner (`postgres`)**, which always retains EXECUTE on owned functions → cron is provably independent of the anon/authenticated revokes.

## 7. UI flow permission verification

| Flow | Call site | Grant | Guard compatibility |
|---|---|---|---|
| Gift card redeem | `RedeemCodeCard.tsx:65` | authenticated ✅ | passes `liveUser.id` → guard transparent |
| Promo redeem | `RedeemCodeCard.tsx:122` | authenticated ✅ | passes `user.id` → transparent |
| Referral code | `ReferralShare.tsx:35` | authenticated ✅ | passes `user.id` → transparent |
| Onboarding step | `useOnboardingChecklist.ts:125` | authenticated ✅ | pre-existing guard |
| Onboarding credits | `useOnboardingChecklist.ts:139` | authenticated ✅ | pre-existing guard |
| Admin set credits | `UsersManagement.tsx:88`, `CreditsManagement.tsx:89` | authenticated ✅ (untouched) | internal admin-role check |
| Admin set blocked | `CreditsManagement.tsx:104` | authenticated ✅ (untouched) | internal admin-role check |

## 8. Service-role Edge Function caller verification

All callers use `SUPABASE_SERVICE_ROLE_KEY` clients; `service_role` EXECUTE confirmed present on every called function: `enhance-image` (consume/release_refinement_atomic, deduct_credits_atomic, increment_daily_usage, refund_credits_autopilot/refinement/sse_failure, reward_referrer), `analyze-image` (deduct_credit, has_role), `purge-storage` (purge_storage_candidates), `send-reengagement` (get_inactive_users), `admin-simulate-purchase` (admin_find_user_by_email), `refund-credits`/`consult-oracle`/`diagnose-*`/`github-commit` (has_role). ✅

## 9. `refund_credits_atomic` stale-caller status

**Unchanged, untouched, still a separate follow-up item.** The function remains absent from prod (never applied from `20250104_atomic_credits.sql`); `refund-credits/index.ts:75` remains a stale caller that fails closed behind its admin guard. Decision (recreate vs retire) deferred to its own mission.

## 10. Git status after push

- HEAD `841a5e41` == `origin/main` ✅ · nothing staged ✅
- Unrelated dirty files **untouched and uncommitted**, exactly as at session start: `.claude/settings.local.json`, `Capture.JPG`, `instructions.txt`, `src/lib/technicianExplanations.ts`, `supabase/.temp/cli-latest` + the pre-existing untracked set (LOOP-STATE files, docs, `imageFingerprint.ts`, 3 older untracked migrations).
- No frontend / edge / Stripe / AI / scoring file changed by this mission (`git diff --stat HEAD` pre-commit showed only the pre-existing `technicianExplanations.ts` drift; zero `supabase/functions` modifications).
- `tsc --noEmit`: **zero errors** (gate passed pre-commit).
- CI status: `gh` CLI not installed on this machine → workflow runs not observable from here. Push-safety was assessed instead (see §11 item 1).

## 11. Remaining security follow-ups

1. **P0 (pre-existing, unchanged risk):** `supabase/functions/_shared/imageFingerprint.ts` is **untracked but dynamically imported** by committed code (`enhance-image/index.ts:3910`). This state predates this mission (several pushes, incl. the 2026-07-08 billing pushes, already occurred with it) — today's push added no new risk — but any CI edge redeploy builds `enhance-image` without that module. **Fix: commit the file (or remove the import) in a dedicated mission.**
2. **P1:** 3 untracked-but-applied migrations (`20260621001/002`, `20260622002`) — repo/prod migration drift; commit them to keep `supabase db push` coherent.
3. **P1:** stale `refund-credits` → `refund_credits_atomic` caller (§9).
4. **P2:** `function_search_path_mutable` on ~20 functions (separate hygiene migration).
5. **P2:** default-privileges root cause — future `CREATE FUNCTION` re-inherits anon/authenticated EXECUTE; optional `ALTER DEFAULT PRIVILEGES` decision.
6. **P2:** enable leaked-password protection (Auth dashboard toggle).

---

RPC GRANT REMEDIATION POST-COMPLIANCE COMPLETE — P0 SECURITY CLOSED
