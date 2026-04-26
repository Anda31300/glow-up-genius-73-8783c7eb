import { useEffect, useMemo, useState } from "react";
import { Lock, Sparkles, TrendingUp, Camera } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useCountUp } from "@/hooks/useCountUp";
import {
  CHARACTER_LOCK_LEVELS,
  getLevelFromPhotos,
  getPhotosUntilNextLevel,
  getProgressToNextLevel,
  getGlobalSaturation,
  getNextLevel,
  type CharacterLockLevel,
} from "@/lib/characterLockLevels";

/**
 * CharacterLockProgress — visual progress display with named levels (C4 LOT 3).
 *
 * Replaces the opaque "%" bar in Settings (Settings.tsx:243-262) by a
 * meaningful representation:
 *   - Named level badge (Création / Apprentissage / Opérationnel / Solide / Expert)
 *   - Progress bar to the next level
 *   - "X photos until next level" pedagogical hint
 *   - Tooltip on level name explaining what unlocks at this level (EUREKA E4)
 *   - count-up animation on the global saturation % (uses existing useCountUp hook)
 *
 * Loads data from `characters` table (multi-character architecture from C1).
 * If no characterId provided → uses the user's default character.
 *
 * Backward compat : if no character row exists (pre-C1 migration users on a
 * stale state), gracefully shows the inactive state.
 */

export interface CharacterLockProgressProps {
  /** Optional specific character to display. Defaults to user's default character. */
  characterId?: string;
  /** Show the additional tooltip + "X photos until next level" hint. Default: true. */
  showHint?: boolean;
  /** Compact mode (smaller, no hint, no count-up — for header/footer use cases). */
  compact?: boolean;
  className?: string;
}

interface ProgressData {
  totalPhotos: number;
  characterName: string;
  isLockEnabled: boolean;
}

const CharacterLockProgress = ({
  characterId,
  showHint = true,
  compact = false,
  className = "",
}: CharacterLockProgressProps) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!user) {
        setData(null);
        setLoading(false);
        return;
      }
      try {
        const query = supabase
          .from("characters")
          .select("name, total_photos_analyzed, character_lock_enabled")
          .eq("user_id", user.id);

        const { data: rows, error } = characterId
          ? await query.eq("id", characterId).maybeSingle()
          : await query.eq("is_default", true).maybeSingle();

        if (cancelled) return;
        if (error || !rows) {
          setData(null);
          setLoading(false);
          return;
        }

        const row = rows as { name: string; total_photos_analyzed: number; character_lock_enabled: boolean };
        setData({
          totalPhotos: row.total_photos_analyzed ?? 0,
          characterName: row.name,
          isLockEnabled: row.character_lock_enabled,
        });
        setLoading(false);
      } catch {
        if (!cancelled) {
          setData(null);
          setLoading(false);
        }
      }
    };
    load();
    return () => { cancelled = true; };
  }, [user, characterId]);

  const computed = useMemo(() => {
    const photos = data?.totalPhotos ?? 0;
    const level = getLevelFromPhotos(photos);
    const nextLevel = getNextLevel(level.id);
    const progressToNext = getProgressToNextLevel(photos);
    const photosUntilNext = getPhotosUntilNextLevel(photos);
    const globalSaturation = getGlobalSaturation(photos);
    return { level, nextLevel, progressToNext, photosUntilNext, globalSaturation, photos };
  }, [data]);

  const targetSaturationPercent = Math.round(computed.globalSaturation * 100);
  const { displayValue: animatedPercent } = useCountUp(
    compact ? targetSaturationPercent : targetSaturationPercent,
    compact ? 0 : 1000,
  );

  if (loading) {
    return (
      <div className={`h-12 animate-pulse bg-muted/30 rounded-lg ${className}`} aria-hidden="true" />
    );
  }

  if (!data) {
    // Inactive state — no character row found
    return (
      <div className={`flex items-center gap-2 text-xs text-muted-foreground ${className}`}>
        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t(`characterLockLevels.name.inactive`)}</span>
      </div>
    );
  }

  const levelName = t(`characterLockLevels.name.${computed.level.key}`);
  const levelDesc = t(`characterLockLevels.description.${computed.level.key}`);
  const nextLevelName = computed.nextLevel ? t(`characterLockLevels.name.${computed.nextLevel.key}`) : null;

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1.5 text-xs ${className}`}>
        <Sparkles className={`w-3 h-3 ${computed.level.colorClass}`} aria-hidden="true" />
        <span className={`font-semibold ${computed.level.colorClass}`}>{levelName}</span>
        <span className="text-muted-foreground tabular-nums">{Math.round(animatedPercent)}%</span>
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className={`space-y-2 ${className}`}>
        {/* Header: level name + global saturation % */}
        <div className="flex items-center justify-between gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${computed.level.colorClass} hover:opacity-80 transition-opacity cursor-help`}
                aria-label={`${t('characterLockLevels.tooltipLabel')}: ${levelName}`}
              >
                <LevelIcon level={computed.level} />
                <span>{levelName}</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs">
              <p className="text-xs leading-relaxed">{levelDesc}</p>
            </TooltipContent>
          </Tooltip>

          <span className="text-xs text-muted-foreground tabular-nums">
            {Math.round(animatedPercent)}% · {data.totalPhotos} {t('characterLockLevels.photos')}
          </span>
        </div>

        {/* Progress bar to next level */}
        <div className="relative h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-700 ease-out"
            style={{ width: `${Math.round(computed.progressToNext * 100)}%` }}
            role="progressbar"
            aria-valuenow={Math.round(computed.progressToNext * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('characterLockLevels.progressAriaLabel')}
          />
        </div>

        {/* Pedagogical hint: photos until next level */}
        {showHint && nextLevelName && computed.photosUntilNext > 0 && (
          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
            <TrendingUp className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>
              {t('characterLockLevels.untilNext')
                .replace('{count}', String(computed.photosUntilNext))
                .replace('{level}', nextLevelName)}
            </span>
          </p>
        )}
        {showHint && !nextLevelName && (
          <p className="text-[11px] text-accent flex items-center gap-1">
            <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{t('characterLockLevels.expertReached')}</span>
          </p>
        )}
      </div>
    </TooltipProvider>
  );
};

const LevelIcon = ({ level }: { level: CharacterLockLevel }) => {
  if (level.id === 0) return <Lock className="w-3.5 h-3.5" aria-hidden="true" />;
  if (level.id === 5) return <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />;
  if (level.id >= 3) return <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />;
  return <Camera className="w-3.5 h-3.5" aria-hidden="true" />;
};

export default CharacterLockProgress;
