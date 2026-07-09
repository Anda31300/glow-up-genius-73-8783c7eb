# MIGRATION DRIFT RECONCILIATION REPORT — 2026-07-09

> Executes the pre-compliance GO exactly: commit the 3 Category-A migration files + registry
> repair. Zero file edits, zero migration SQL executed, zero deploys.
> This report is intentionally uncommitted (contains the final hash).

## 1. Commit

- **Hash:** `a2f7169a14fb7d5c1830aa02894f99da35806bd9`
- **Message:** `chore(db): track applied surgical migrations`
- **Parent chain:** `9699d842` (imageFingerprint) ← `841a5e41` (RPC grants)
- **local == origin/main:** ✅

## 2. Exact files committed (3 — explicit paths, no `git add .`)

1. `supabase/migrations/20260621001_create_deduct_credits_atomic.sql` (85 lines)
2. `supabase/migrations/20260621002_create_credit_transactions.sql` (65 lines)
3. `supabase/migrations/20260622002_image_score_snapshots.sql` (100 lines)

Byte-identical to pre-compliance (line counts re-verified pre-stage; no edits at any point).

## 3. Registry repair method

**Preferred CLI method used** (no MCP fallback needed):
`node_modules/.bin/supabase migration repair --status applied 20260621001 20260621002 20260622002`
→ `Repaired migration history: [20260621001 20260621002 20260622002] => applied`

The repair writes ONLY to `supabase_migrations.schema_migrations` — **no migration SQL was executed** (proof in §5).

## 4. Registry verification (live)

`supabase_migrations.schema_migrations` now contains:
- `20260621001 : create_deduct_credits_atomic`
- `20260621002 : create_credit_transactions`
- `20260622002 : image_score_snapshots`

(Names auto-matched from the committed filenames.) Pre-repair count for these versions was independently re-attested at **0** in this session's pre-commit gate. `supabase db push` is now permanently coherent — including for the non-replay-safe `20260622002`, which will never be re-executed.

## 5. Prod object verification (post-repair, live)

- `public.deduct_credits_atomic(uuid,int,text)` exists ✅ (service_role-only ACL intact)
- `public.credit_transactions` exists ✅
- `public.image_score_snapshots` exists with **exactly 34 rows — unchanged** ✅ (empirical proof that repair executed no migration SQL: a re-run of `20260622002` would have failed loudly, and no data moved)

## 6. Pre-commit gate (7/7 PASS, run before staging)

3 files untracked ✅ · content unchanged (85/65/100 lines) ✅ · prod objects present ✅ · registry absent (count 0) ✅ · no workflow applies migrations (`ci.yml` = functions deploy only; `deploy-supabase.yml` = manual, functions only) ✅ · unrelated dirty files untouched ✅ · nothing staged, no frontend/edge/Stripe/AI/scoring modification ✅

## 7. Runtime impact

**None.** Git tracking + history rows are inert: no function redefined, no table touched, no grant changed, no deploy triggered (the push redeploys edge functions per CI, from an unchanged `supabase/functions` tree — a no-op content-wise, plus the now-tracked inert `imageFingerprint.ts`). The repo, the prod schema, and the migration registry are now mutually coherent for these 3 objects.

## 8. Remaining follow-ups

1. **P1 — `refund_credits_atomic` (untouched, as mandated):** function still missing in prod; stale caller `refund-credits/index.ts:75` fails closed behind its admin guard. Decision needed: recreate (template = `20260621001`'s surgical pattern; `credit_transactions` CHECK already includes `'refund'` so nothing blocks it) vs retire the edge function.
2. **P2 — advisor hygiene:** `function_search_path_mutable` (~20 fns), leaked-password protection (Auth toggle), `ALTER DEFAULT PRIVILEGES` root-cause decision for future function grants.

## 9. Recommended next mission

**`refund_credits_atomic` resolution (P1, ~45 min):** decide recreate-vs-retire. If recreate: one surgical migration modeled on `20260621001` (signature `p_user_id, p_amount, p_reason, p_operation_id` per the repo definition at `20250104_atomic_credits.sql:80`, service_role-only grants, `'refund'` operation_type) + apply via MCP + verify the `refund-credits` edge flow end-to-end. If retire: remove the edge function + its frontend caller if any. Either way closes the last P1.

---

MIGRATION DRIFT RECONCILIATION COMPLETE — P1 DRIFT CLOSED
