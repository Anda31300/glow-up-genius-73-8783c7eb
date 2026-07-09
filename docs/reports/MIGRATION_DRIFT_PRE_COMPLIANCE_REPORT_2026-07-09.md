# MIGRATION DRIFT PRE-COMPLIANCE REPORT — 2026-07-09

> READ-ONLY. Nothing modified, staged, committed, pushed, applied, or deployed.
> Evidence: live prod catalogs (`pg_get_functiondef`, `information_schema`, `pg_indexes`,
> `pg_policies`, `pg_constraint`, `supabase_migrations.schema_migrations`) vs local file reads.

## 1. Exact untracked migration filenames (confirmed via `git status --porcelain`)

1. `supabase/migrations/20260621001_create_deduct_credits_atomic.sql` (85 lines)
2. `supabase/migrations/20260621002_create_credit_transactions.sql` (65 lines)
3. `supabase/migrations/20260622002_image_score_snapshots.sql` (100 lines)

## 2. Production migration registry status

**None of the 3 versions is registered** in `supabase_migrations.schema_migrations`. The registry around those dates contains `20260621007 sprint2a_hero_showcase`, `20260621008 sprint2b_admin_feature_flags`, `20260622001 seed_showcase_mock` — and nothing named deduct_credits / credit_transactions / score_snapshots. Conclusion: the 3 files were executed against prod **outside the registry** (SQL editor / `execute_sql`), which matches file 001's own comment ("CI deploys functions, not migrations").

## 3. Prod object existence & local-vs-prod comparison

| File | Prod object | Match vs local intent |
|---|---|---|
| `20260621001` | `public.deduct_credits_atomic(uuid,int,text)` | **1:1** — `pg_get_functiondef` is line-identical (signature, admin bypass, FOR UPDATE lock, INSERT into credit_transactions). ACL = service_role-only, exactly the file's REVOKE/GRANT block (re-attested during the RPC remediation). |
| `20260621002` | `public.credit_transactions` | **1:1** — 9 columns identical (incl. nullable `user_id`, `metadata jsonb`), CHECK = exactly the 6 operation_type values, all 4 named indexes + pkey present, RLS enabled, both policies (`Users can view own transactions`, `Admins can view all transactions`), `authenticated` has SELECT. |
| `20260622002` | `public.image_score_snapshots` | **1:1** — 19 columns in identical order, all 4 named indexes + pkey, RLS enabled, both policies (`user_own_snapshots_select`, `admin_snapshots_select`). 34 rows of historical data present. |

## 4. Classification per file (task 7)

**All three = Category A — already applied (unregistered) and safe to commit as historical reconciliation.** No file is category B (unapplied), C (partially applied/drifted — zero drift found), or D (obsolete — each is the canonical definition of a live prod object).

## 5. Behavior & ordering impact (tasks 8–9)

- **Runtime behavior change from committing: NONE.** Git tracking has no runtime effect. CI verified: `ci.yml` deploy job = `supabase functions deploy` only (on push to main); `deploy-supabase.yml` = manual `workflow_dispatch`, functions only. **No workflow ever applies migrations.**
- **Future migration order: one latent consideration.** The 3 versions predate registered versions (…007/008, 20260622001). If anyone ever runs `supabase db push`, the CLI will flag "local migrations not in remote history" and refuse by default; with `--include-all` it would EXECUTE them:
  - `20260621001` — replay-safe (CREATE OR REPLACE + idempotent revokes/grants).
  - `20260621002` — replay-safe (IF NOT EXISTS everywhere + DROP POLICY IF EXISTS).
  - `20260622002` — **NOT replay-safe**: bare `CREATE TABLE`, bare `CREATE UNIQUE INDEX`, bare `CREATE POLICY`. A replay fails on the first statement (transaction aborts — fail-safe, no partial damage, but it blocks the push).
- **Mitigation (recommended for the GO mission, not now):** after committing, register the 3 versions as applied — `supabase migration repair --status applied 20260621001 20260621002 20260622002` (or the equivalent registry INSERT via MCP). This makes `db push` permanently coherent without modifying any file content.

## 6. Risk of committing each file

| File | Risk |
|---|---|
| `20260621001` | ~zero (inert commit; replay-safe even if ever re-run) |
| `20260621002` | ~zero (same) |
| `20260622002` | ~zero today; latent `db push --include-all` failure (fail-safe error) if the registry repair is skipped |

## 7. Relations to tracked follow-ups (task 10)

- **`deduct_credits_atomic`:** file 001 IS its canonical source — committing closes the "reference permission model has no tracked definition" gap.
- **`credit_transactions`:** file 002 IS its canonical source; its CHECK already includes `'refund'` — meaning a future `refund_credits_atomic` recreate is NOT blocked by this table.
- **`image_score_snapshots` / `imageFingerprint.ts`:** file 003 defines the exact table the module (committed `9699d842`) writes to — committing completes that reconciliation pair.
- **`refund_credits_atomic` stale caller:** **none of the 3 files defines or affects it** — a separate mission remains required. Note: file 001 is the ideal *template* for the "recreate" option (same surgical pattern, correct grants idiom).

## 8. Recommended commit plan (pending GO)

1. Single commit, explicit paths (the 3 files only), e.g. `chore(db): track applied surgical migrations (prod/repo reconciliation)`.
2. Same mission: registry repair for the 3 versions (see §5) — the only step that needs a write beyond git.
3. No file content modification (keeping them byte-faithful to what prod actually runs beats retrofitting idempotence into historical records).
4. Post-verification: `git ls-files` shows 3 tracked; registry query shows 3 versions applied; no CI side effects (functions redeploy is a no-op for SQL files).

**Separate `refund_credits_atomic` mission needed: YES** (decision recreate-vs-retire, untouched by this scope).

---

MIGRATION DRIFT PRE-COMPLIANCE COMPLETE — READY FOR GO / NO-GO DECISION
