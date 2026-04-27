import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

/**
 * useCharacterContext — C7 LOT 6.
 *
 * Loads the active character context for the current enhancement session.
 * If `characterId` is provided (synergy / character-only mode), loads that
 * row. Otherwise falls back to the user's default character so the M-2
 * header still shows "Improving [Name]" in classic image-only mode.
 *
 * Returned drift fields (consecutive_drift_blocks + auto-disable flag) are
 * the source for EUREKA E2/E5 UI feedback in CharactersManager and inline
 * banner in EnhancementFlow.
 */

export interface CharacterContext {
  id: string;
  name: string;
  totalPhotosAnalyzed: number;
  characterLockEnabled: boolean;
  consecutiveDriftBlocks: number;
  /** True when CL got auto-disabled by the engine (E2 threshold reached). */
  autoDisabled: boolean;
}

export function useCharacterContext(
  characterId: string | null | undefined,
  /**
   * V33.0 PERSONA SOVEREIGNTY — Stale State gate.
   * The hook returns `null` context whenever sourceMode !== 'character'.
   * This is the architectural root-cause fix for the "character UI leak in Image mode"
   * (cf. AUDIT_CHARACTER_LEAK_PERSONA_VS_DERIVATIVE_2026-04-27.md, Plan2 D6).
   * Backward compatible : when sourceMode is `undefined`, the hook keeps the
   * legacy behaviour (loads default character). Existing callers that don't
   * yet propagate sourceMode keep working — only newly-gated callers benefit.
   */
  sourceMode?: 'image' | 'character' | 'character_training',
) {
  const { user } = useAuth();
  const [context, setContext] = useState<CharacterContext | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!user) {
        setContext(null);
        setLoading(false);
        return;
      }
      // V33.0 — Stale State gate : in Image / Character Training modes, the
      // character is NOT used at generation time, so the UI must not display
      // an "Improving [Name]" header or character badge. Cache invalidation
      // alone is insufficient (mount can re-fetch). Gate at hook entry.
      if (sourceMode !== undefined && sourceMode !== 'character') {
        setContext(null);
        setLoading(false);
        return;
      }
      const baseQuery = supabase
        .from("characters")
        .select("id, name, total_photos_analyzed, character_lock_enabled, consecutive_drift_blocks")
        .eq("user_id", user.id);

      const { data, error } = characterId
        ? await baseQuery.eq("id", characterId).maybeSingle()
        : await baseQuery.eq("is_default", true).maybeSingle();

      if (cancelled) return;
      if (error || !data) {
        setContext(null);
        setLoading(false);
        return;
      }
      const row = data as {
        id: string;
        name: string;
        total_photos_analyzed: number;
        character_lock_enabled: boolean;
        consecutive_drift_blocks: number;
      };
      const driftCount = row.consecutive_drift_blocks ?? 0;
      setContext({
        id: row.id,
        name: row.name,
        totalPhotosAnalyzed: row.total_photos_analyzed ?? 0,
        characterLockEnabled: row.character_lock_enabled,
        consecutiveDriftBlocks: driftCount,
        autoDisabled: !row.character_lock_enabled && driftCount >= 3,
      });
      setLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, [user, characterId, sourceMode]);

  return { context, loading };
}
