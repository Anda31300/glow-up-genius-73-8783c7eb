-- ============================================================================
-- 2026-04-26 — Portugal compliance : anonymize credit_transactions on user delete
-- ============================================================================
-- Contexte juridique :
--   Le Código do IRC (impôt sur les sociétés portugais) + Decreto Regulamentar
--   imposent une conservation OBLIGATOIRE de 10 ans pour tous les enregistrements
--   comptables, y compris les transactions de paiement (Stripe `payment_intent`,
--   montants, dates, devises).
--
--   Avant ce patch, la table `credit_transactions` avait :
--     user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE
--   → cascade-delete lors de auth.admin.deleteUser(user_id) → suppression directe
--   des enregistrements comptables → VIOLATION du Código IRC PT.
--
-- Solution conforme :
--   1. DROP NOT NULL sur user_id → permet de garder la transaction sans utilisateur
--   2. ON DELETE SET NULL au lieu de CASCADE → la transaction survit à la
--      suppression du compte, anonymisée (lien identifiant retiré)
--   3. La conservation 10 ans est respectée via la rétention pseudonymisée
--      (Art. 17.3.b RGPD — exception obligation légale couvre ce cas)
--
-- Référence Politique de Confidentialité section 5 et 9, version 1.1 (Portugal).
-- ============================================================================

-- ───────────────────────────────────────────────────────────────────────
-- Étape 1 — DROP de la contrainte FK actuelle (CASCADE)
-- ───────────────────────────────────────────────────────────────────────
ALTER TABLE public.credit_transactions
  DROP CONSTRAINT IF EXISTS credit_transactions_user_id_fkey;

-- ───────────────────────────────────────────────────────────────────────
-- Étape 2 — Permettre NULL sur user_id (transactions anonymisées post-suppression)
-- ───────────────────────────────────────────────────────────────────────
ALTER TABLE public.credit_transactions
  ALTER COLUMN user_id DROP NOT NULL;

-- ───────────────────────────────────────────────────────────────────────
-- Étape 3 — Recréer la FK avec ON DELETE SET NULL
-- ───────────────────────────────────────────────────────────────────────
ALTER TABLE public.credit_transactions
  ADD CONSTRAINT credit_transactions_user_id_fkey
  FOREIGN KEY (user_id)
  REFERENCES public.profiles(id)
  ON DELETE SET NULL;

-- ───────────────────────────────────────────────────────────────────────
-- Étape 4 — Index partiel pour optimiser les queries sur transactions
-- non-anonymisées (la majorité des cas d'usage)
-- ───────────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_id_active
  ON public.credit_transactions(user_id)
  WHERE user_id IS NOT NULL;

-- ───────────────────────────────────────────────────────────────────────
-- Étape 5 — Commentaire de documentation pour traçabilité audit
-- ───────────────────────────────────────────────────────────────────────
COMMENT ON COLUMN public.credit_transactions.user_id IS
  'User identifier. NULL after account deletion (anonymized) to comply with '
  'Portuguese accounting law (Código IRC, 10-year retention) — see migration '
  '20260426_pt_compliance_anonymize_transactions.sql.';

COMMENT ON CONSTRAINT credit_transactions_user_id_fkey ON public.credit_transactions IS
  'ON DELETE SET NULL — preserves financial records for the legally mandated '
  '10-year accounting retention (Portugal Código IRC + Decreto Regulamentar). '
  'Aligns with GDPR Art. 17.3.b (legal obligation exception to right to erasure).';

-- ───────────────────────────────────────────────────────────────────────
-- Étape 6 — Marquage explicite des transactions anonymisées dans metadata
-- (utilisé par l'Edge Function delete-account-data)
-- ───────────────────────────────────────────────────────────────────────
-- La fonction Edge mettra à jour metadata avec :
--   {"anonymized_at": "<ISO8601>", "anonymization_reason": "user_account_deleted"}
-- Pas besoin de schema change — la colonne metadata est déjà JSONB.
