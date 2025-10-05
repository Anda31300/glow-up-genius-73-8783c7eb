-- ÉTAPE 1: Ajouter colonnes pour le mode Auto choisi par Gemini
ALTER TABLE history
ADD COLUMN IF NOT EXISTS auto_chosen_mode TEXT,
ADD COLUMN IF NOT EXISTS auto_mode_reasoning TEXT;