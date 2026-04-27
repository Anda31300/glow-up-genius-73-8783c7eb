import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { UNLOCK_GENERATION_PHOTOS } from "@/lib/characterLockLevels";

/**
 * useCharacterCreatePrompt — V32.8 wire-up.
 *
 * Triggers the contextual `<CharacterCreatePromptDialog />` after a successful
 * image-only analyze-image when the user does not already have a character at
 * Niveau 4+. Runs once per user (localStorage flag).
 *
 * Conditions to fire :
 *   - sourceMode === 'image' (caller passes it)
 *   - analyze SUCCESS (caller invokes maybeShow)
 *   - User has no character with total_photos_analyzed >= UNLOCK_GENERATION_PHOTOS
 *   - User has not seen this dialog yet (localStorage flag)
 *   - User is in a human Biometric Scope category (caller filters)
 */

const SHOWN_FLAG_KEY = "glowrate-character-create-prompt-shown-v1";

export function useCharacterCreatePrompt() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  /** Caller invokes after analyze SUCCESS. Returns whether the dialog actually opened. */
  const maybeShow = async (sourceMode: 'image' | 'character' | 'character_training' | undefined): Promise<boolean> => {
    if (!user) return false;
    if (sourceMode !== 'image') return false;
    try {
      if (typeof window !== "undefined" && window.localStorage.getItem(SHOWN_FLAG_KEY) === "1") {
        return false;
      }
    } catch { /* ignore localStorage errors */ }

    const { data, error } = await supabase
      .from("characters")
      .select("id, total_photos_analyzed")
      .eq("user_id", user.id);
    if (error) return false;

    const hasMatureCharacter = (data ?? []).some(
      (row: { total_photos_analyzed?: number }) =>
        (row.total_photos_analyzed ?? 0) >= UNLOCK_GENERATION_PHOTOS,
    );
    if (hasMatureCharacter) return false;

    setOpen(true);
    return true;
  };

  const dismiss = (markShown: boolean) => {
    setOpen(false);
    if (markShown) {
      try {
        window.localStorage.setItem(SHOWN_FLAG_KEY, "1");
      } catch { /* ignore */ }
    }
  };

  return { open, maybeShow, dismiss };
}

/**
 * Resets the flag — useful for tests / admin / "show again" feature.
 */
export function resetCharacterCreatePromptFlag(): void {
  try {
    window.localStorage.removeItem(SHOWN_FLAG_KEY);
  } catch { /* ignore */ }
}
