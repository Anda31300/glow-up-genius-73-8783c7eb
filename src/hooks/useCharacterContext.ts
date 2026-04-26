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

export function useCharacterContext(characterId: string | null | undefined) {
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
  }, [user, characterId]);

  return { context, loading };
}
