import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

/**
 * useCharacterLockIntro — Trigger logic for CharacterLockIntroDialog (C3 LOT 2).
 *
 * Logique :
 *   - Compte les enhancements humains réussis via localStorage
 *     `glowrate-cl-intro-human-count` (incrémenté à chaque variant success
 *     sur une catégorie humaine — selfie/portrait/couple/group/fashion/headshot/beauty)
 *   - Trigger le dialog quand : count >= 2 ET dialog jamais affiché ET CL pas activé
 *   - Persistance dismiss permanent : flag `glowrate-cl-intro-shown-v1`
 *
 * Conventions storage clés (cohérent avec useOnboardingChecklist:3) :
 *   - `glowrate-cl-intro-human-count` (numérique, incrément monotone)
 *   - `glowrate-cl-intro-shown-v1` (boolean string "1" si déjà affiché)
 *
 * Catégories humaines : alignées avec Biometric Scope Controller
 * (enhance-image:540-547) — single source of truth pour le critère.
 */

const STORAGE_KEY_COUNT = "glowrate-cl-intro-human-count";
const STORAGE_KEY_SHOWN = "glowrate-cl-intro-shown-v1";
const TRIGGER_THRESHOLD = 2;

const HUMAN_CATEGORY_KEYWORDS = [
  "selfie",
  "portrait",
  "couple",
  "group",
  "fashion",
  "headshot",
  "beauty",
] as const;

const isHumanCategory = (category: string | null | undefined): boolean => {
  if (!category) return false;
  const lower = category.toLowerCase();
  return HUMAN_CATEGORY_KEYWORDS.some((kw) => lower.includes(kw));
};

const readCount = (): number => {
  if (typeof window === "undefined") return 0;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_COUNT);
    const n = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch {
    return 0;
  }
};

const writeCount = (n: number): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_COUNT, String(n));
  } catch {
    /* defensive */
  }
};

const hasBeenShown = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(STORAGE_KEY_SHOWN) === "1";
  } catch {
    return false;
  }
};

const markAsShown = (): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_SHOWN, "1");
  } catch {
    /* defensive */
  }
};

interface UseCharacterLockIntroResult {
  /** True if the dialog should be open now. */
  shouldShow: boolean;
  /** Mark as shown + close. Idempotent. */
  dismiss: () => void;
  /** Increment the human enhancement counter (called from EnhancementFlow on variant success). */
  registerHumanEnhancement: (category: string | null | undefined) => void;
}

export function useCharacterLockIntro(): UseCharacterLockIntroResult {
  const { user } = useAuth();
  const [shouldShow, setShouldShow] = useState(false);

  /**
   * Evaluate whether the dialog should appear. Run on mount + when user changes.
   * Conditions :
   *   - User authenticated
   *   - Dialog never shown (flag absent)
   *   - Human enhancement count >= TRIGGER_THRESHOLD
   *   - User has NO character with character_lock_enabled = true (else they already use it)
   */
  const evaluateTrigger = useCallback(async () => {
    if (!user) return;
    if (hasBeenShown()) return;

    const count = readCount();
    if (count < TRIGGER_THRESHOLD) return;

    try {
      const { data, error } = await supabase
        .from("characters")
        .select("id")
        .eq("user_id", user.id)
        .eq("character_lock_enabled", true)
        .eq("gdpr_consent_given", true)
        .limit(1)
        .maybeSingle();

      if (error) {
        // Table missing or RLS denies — fail-safe to not trigger
        return;
      }

      // If a Character Lock is already enabled, no need to introduce it
      if (data) return;

      setShouldShow(true);
    } catch {
      /* defensive : silent skip */
    }
  }, [user]);

  useEffect(() => {
    evaluateTrigger();
  }, [evaluateTrigger]);

  const dismiss = useCallback(() => {
    markAsShown();
    setShouldShow(false);
  }, []);

  const registerHumanEnhancement = useCallback(
    (category: string | null | undefined) => {
      if (!isHumanCategory(category)) return;
      const next = readCount() + 1;
      writeCount(next);
      // Re-evaluate after increment (in case threshold just reached)
      if (next === TRIGGER_THRESHOLD) {
        evaluateTrigger();
      }
    },
    [evaluateTrigger],
  );

  return { shouldShow, dismiss, registerHumanEnhancement };
}
