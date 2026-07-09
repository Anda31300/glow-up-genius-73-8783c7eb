# REFUND CREDITS ATOMIC — PRE-COMPLIANCE REPORT — 2026-07-09

> READ-ONLY. Nothing modified, staged, committed, pushed, applied, or deployed.
> Evidence: full read of `refund-credits/index.ts`, repo-wide caller grep, prod
> `list_edge_functions`, prod edge logs (24 h), `20250104_atomic_credits.sql:79-183`,
> prod schema attestations from the two previous missions.

## 1. Exact caller inventory

| Caller type | Result |
|---|---|
| Frontend (`invoke('refund-credits')` / URL form) | **ZERO matches** in `src/`, `*.ts/tsx/js/html` |
| Admin UI | none — admin credit support uses `admin_set_credits` RPC (`UsersManagement.tsx:88`, `CreditsManagement.tsx:89`), fully functional |
| Other edge functions / internal tools / cron | none |
| Docs/scripts | mentions only: `README.md:77` (function table), `.github/SUPABASE_SETUP.md:84` (setup list), historical audits (`AUDIT_FINAL_100_PERCENT`, `VERIFICATION_ULTIME`), this mission's own reports |

**The edge function has no consumer anywhere in the codebase.**

## 2. Deployed status & real-use evidence

- **Deployed in prod: YES** — slug `refund-credits`, status ACTIVE, version 1160, `verify_jwt=true`, last updated by today's CI redeploy (same timestamp as every function — CI redeploys ALL on each push).
- **Real use: none observable** — prod edge-function logs (24 h window): empty; zero app callers; no cron; no scripts.

## 3. Current failure mode (fails closed, two layers deep)

An invocation today requires a valid JWT (`verify_jwt=true`), then passes the internal admin `has_role` check only for admins, then hits `.rpc('refund_credits_atomic')` → **PGRST202 function-not-found** → caught → HTTP 500 "Refund failed". Non-admins get 403. **No credit movement is possible.**

**Deeper finding — the path was broken by design even when the RPC existed:**
1. The edge function refunds **the admin themselves** (`p_user_id: user.id`, l.76) — flagged in `AUDIT_FINAL_100_PERCENT.md:163`: *"ne refund que SOI-MÊME (pas un client) — pas de support client possible"*. It was never a customer-support tool.
2. The old RPC body checks `has_role(auth.uid(), 'admin')` **inside** the function — but the edge caller uses a **service-role client**, under which `auth.uid()` is NULL → the RPC would return `UNAUTHORIZED`. A faithful recreate would therefore still fail for the only existing caller.

## 4. Old function definition summary (`20250104_atomic_credits.sql:80-145`)

`refund_credits_atomic(p_user_id uuid, p_amount int, p_reason text DEFAULT 'refund', p_operation_id text DEFAULT NULL)` → `TABLE(success, new_balance, error_code)`; SECURITY DEFINER; internal `auth.uid()` admin gate (see §3.2); `FOR UPDATE` lock on profiles; `credits + p_amount`; INSERT into `credit_transactions` with `operation_type='refund'`, metadata `{reason, admin_id}`. Note: caller reads `row.balance_after` (l.96) but the RPC returns `new_balance` — a third latent mismatch (cosmetic).

## 5. Prod schema compatibility (if recreated)

Compatible: `credit_transactions` exists with `'refund'` in its CHECK, `metadata jsonb`, nullable `user_id` FK. `profiles.credits` exists. **But** a faithful recreate is functionally dead (§3.2) — a *working* recreate means rewriting the guard model and fixing the self-refund target: that is new feature development, not reconciliation.

## 6. Comparison with existing refund RPCs

| Function | Purpose | Caller | Guard model |
|---|---|---|---|
| `refund_credits_autopilot` / `_refinement` / `_sse_failure` | **automated** flow refunds (failed generation/SSE), idempotent via `p_operation_id`, capped | `enhance-image` (service-role) | service_role-only grants (since `841a5e41`) |
| `admin_set_credits` | **manual admin support** — set any user's credits, live admin UI | `UsersManagement`/`CreditsManagement` (browser) | internal admin `has_role` guard + authenticated grant |
| `refund_credits_atomic` (missing) | manual admin refund — **self only** | orphaned edge fn | broken guard model (§3.2) |

Recreating it would duplicate `admin_set_credits`' support capability with worse semantics, and overlap nothing that automated refunds need.

## 7. Option analysis

| Option | Assessment |
|---|---|
| **A. Recreate the RPC** | ❌ Not a reconciliation: faithful recreate stays broken (§3.2); a working version = new credit-adding surface + new grants + edge rewrite, for **zero existing consumers**, days before launch. Highest risk / zero value. |
| **B. Retire the edge function** | ✅ **Safest.** Zero callers, zero logs, superseded by `admin_set_credits`. Removes a dead 403/500 surface and the last dangling credit path. Follows the LemonSqueezy precedent (`e82b6b1a`: repo removal first, then prod function deletion — CI deploy never removes functions by itself). |
| **C. Keep disabled + document** | Acceptable for launch (fails closed) — but keeps a deployed broken endpoint, misleading README, and recurring audit noise. Fallback if zero code churn is wanted pre-launch. |
| **D. Rewire caller to existing RPC** | ❌ Semantics mismatch (automated-refund RPCs are svc-only + idempotency-keyed; admin support already has `admin_set_credits` with UI). Work with no consumer. |

## 8. Recommended option: **B — retire**, C as explicit no-touch fallback

### Implementation plan (pending GO)
1. `git rm -r supabase/functions/refund-credits/` (repo removal FIRST — LS-precedent ordering).
2. Update the two doc mentions: `README.md:77` (remove table row), `.github/SUPABASE_SETUP.md:84` (remove list item).
3. Commit (explicit paths) + push — CI redeploys remaining functions (no-op for them).
4. Prod deletion: `node_modules/.bin/supabase functions delete refund-credits` (or dashboard) — AFTER the repo push.
5. No RPC, no grants, no frontend, no Stripe/AI/scoring involvement.

- **Files touched:** `supabase/functions/refund-credits/index.ts` (delete), `README.md`, `.github/SUPABASE_SETUP.md` (one line each).
- **Migration needed: NO.** — **Deployment action needed: YES** (one-time prod function delete; CI cannot do it).

### Test plan
- Pre: re-grep `refund-credits` in `src/` (zero) — done.
- Post-push: CI green; repo has no `refund-credits` folder.
- Post-delete: `list_edge_functions` no longer lists the slug; POST to `/functions/v1/refund-credits` returns 404.
- Admin support path unaffected: `admin_set_credits` flow via admin UI (already verified in the RPC remediation — grants + guard intact).

### Launch risk
**Near zero.** No caller loses anything; one broken, unused, credit-related endpoint disappears; admin support capability is unchanged (`admin_set_credits`). Option C carries slightly more residual risk than B (live-but-broken surface + doc drift), A and D carry the most.

---

REFUND CREDITS ATOMIC PRE-COMPLIANCE COMPLETE — READY FOR GO / NO-GO DECISION
