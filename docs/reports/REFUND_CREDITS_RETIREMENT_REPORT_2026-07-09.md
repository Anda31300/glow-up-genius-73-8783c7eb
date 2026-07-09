# REFUND CREDITS RETIREMENT REPORT — 2026-07-09

> Option B executed exactly as approved: retire the stale `refund-credits` edge function.
> `refund_credits_atomic` was NOT recreated; no migration, no grant change, no billing/
> Stripe/AI/scoring change, no other edge function touched.
> This report is intentionally uncommitted (contains the final hash).

## 1. Commit

- **Hash:** `ed6443f12b7a7d895b6c6c3dbd4ef309c0181ba2`
- **Message:** `chore(functions): retire stale refund credits endpoint`
- **local == origin/main:** ✅ · nothing staged post-push ✅

## 2. Exact files changed (3 — explicit paths, no `git add .`)

| File | Change |
|---|---|
| `supabase/functions/refund-credits/index.ts` | **deleted** (−109 lines; only tracked file in the folder) |
| `README.md` | −1 line (function table row) |
| `.github/SUPABASE_SETUP.md` | −1 line (setup list item) |

`tsc --noEmit` zero errors pre-commit. Pre-change gate 8/8 re-attested live: zero runtime callers (only the file itself + one historical HTML report), prod deployed v1160, edge logs empty (24 h), `admin_set_credits` ACL intact, `refund_credits_atomic` count = 0, dirty files untouched.

## 3. Prod delete — method & verification

- **Method:** `node_modules/.bin/supabase functions delete refund-credits --project-ref edokwhbnurvgirjtzmyf` → `{"message":"Deleted Edge Function."}` (repo removal pushed FIRST, then prod delete — LemonSqueezy-precedent ordering; only this slug touched).
- **Verification:** management API `get_edge_function('refund-credits')` → `NotFoundException: Function not found` ✅ · live endpoint `GET /functions/v1/refund-credits` → **HTTP 404 Not Found** ✅ · repo folder absent ✅.

## 4. Runtime impact

**None for any real flow.** The endpoint had zero callers, zero recent logs, and was fail-closed (missing RPC behind an admin guard). What disappears: a deployed-but-broken 403/500 surface and its misleading docs. What is unchanged: all other edge functions, all RPC grants (`admin_set_credits` ACL = postgres/authenticated/service_role, re-attested), `refund_credits_atomic` remains **not recreated** (count 0), unrelated dirty files intact.

## 5. Admin-support replacement path

Manual credit adjustments continue through **`admin_set_credits`** (and `admin_set_blocked`) via the live admin UI (`UsersManagement.tsx:88`, `CreditsManagement.tsx:89/104`) — internally admin-guarded, authenticated grant, verified during the RPC remediation. Automated refunds continue through the service_role-only `refund_credits_autopilot` / `_refinement` / `_sse_failure` called by `enhance-image`. Nothing was lost: the retired endpoint could only refund the admin themselves and had no UI.

## 6. Remaining follow-ups

**All P0 and P1 security/hygiene items from this launch sweep are now CLOSED** (`841a5e41` grants → `9699d842` imageFingerprint → `a2f7169a` migration drift → `ed6443f1` stale endpoint). Remaining P2 (advisor hygiene, non-blocking):
1. `function_search_path_mutable` on ~20 functions (separate hygiene migration).
2. Leaked-password protection (Auth dashboard toggle — manual).
3. `ALTER DEFAULT PRIVILEGES` root-cause decision for future function grants.
4. Optional docs housekeeping: historical audits still mention `refund-credits` (kept as history, not runtime docs); the uncommitted mission reports of 2026-07-09 could ship in one docs-only commit if desired.

## 7. Recommended next mission

**P2 advisor hygiene batch (~1 h):** one migration pinning `search_path` on the ~20 flagged functions (pure `ALTER FUNCTION ... SET search_path` — no body changes), plus the founder dashboard toggle for leaked-password protection, plus the default-privileges GO/NO-GO. Alternatively, return to the launch roadmap (`FINAL_PRE_LAUNCH_MASTER_ROADMAP_2026-07-08.md`) — the security track is no longer blocking.

---

REFUND CREDITS RETIREMENT COMPLETE — P1 STALE CALLER CLOSED
