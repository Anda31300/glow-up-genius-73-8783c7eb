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
  // P1.1/P1.2 (V34.1) — Training quality metrics. Default 0/empty for legacy
  // rows pre-migration 20260428_character_training_metrics_v1.
  trainingReadinessScore: number;          // [0, 1]
  qualityAvg: number;                      // [0, 10]
  angleCoverage: Record<string, number>;   // counts per detected_framing
}

// P1.7 (V34.1) — Target framings for qualitative recommendations. When a
// framing has 0 count in angle_coverage, the UI suggests adding it.
const P17_TARGET_FRAMINGS = ['CLOSEUP', 'MEDIUM_SHOT', 'FULL_SHOT', 'THREE_QUARTER'] as const;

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
          .select(
            "name, total_photos_analyzed, character_lock_enabled, training_readiness_score, quality_avg, angle_coverage",
          )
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

        const row = rows as {
          name: string;
          total_photos_analyzed: number;
          character_lock_enabled: boolean;
          training_readiness_score: number | null;
          quality_avg: number | null;
          angle_coverage: Record<string, number> | null;
        };
        setData({
          totalPhotos: row.total_photos_analyzed ?? 0,
          characterName: row.name,
          isLockEnabled: row.character_lock_enabled,
          trainingReadinessScore: row.training_readiness_score ?? 0,
          qualityAvg: row.quality_avg ?? 0,
          angleCoverage: row.angle_coverage ?? {},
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

  // P1.6 (V34.1) — Training Readiness gauge target (coral). Distinct from the
  // upload completion gauge above (blue), which only counts photos uploaded.
  const targetReadinessPercent = Math.round((data?.trainingReadinessScore ?? 0) * 100);
  const { displayValue: animatedReadinessPercent } = useCountUp(
    compact ? targetReadinessPercent : targetReadinessPercent,
    compact ? 0 : 1000,
  );

  // P1.7 (V34.1) — Compute missing framings to suggest. Only fires when the
  // user has uploaded at least 3 photos (otherwise it's noise on a fresh char).
  const missingFramings = useMemo(() => {
    if ((data?.totalPhotos ?? 0) < 3) return [];
    const coverage = data?.angleCoverage ?? {};
    return P17_TARGET_FRAMINGS.filter((f) => (coverage[f] ?? 0) === 0);
  }, [data]);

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

        {/* P1.6 — Two gauges : Upload Completion (blue) + Training Readiness (coral) */}
        <div className="space-y-2.5">
          {/* Upload completion (blue) — existing meaning, unchanged */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">{t('characterLockLevels.uploadCompletion')}</span>
              <span className="text-muted-foreground tabular-nums">{Math.round(animatedPercent)}%</span>
            </div>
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
          </div>

          {/* P1.6 — Training Readiness (coral) — quality + angle diversity */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">{t('characterLockLevels.trainingReadiness')}</span>
              <span className="text-muted-foreground tabular-nums">{Math.round(animatedReadinessPercent)}%</span>
            </div>
            <div className="relative h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-700 ease-out"
                style={{ width: `${targetReadinessPercent}%` }}
                role="progressbar"
                aria-valuenow={targetReadinessPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t('characterLockLevels.trainingReadinessAriaLabel')}
              />
            </div>
          </div>
        </div>

        {/* P2.3 — Angle diversity heatmap: 2x2 grid showing framing coverage */}
        {!compact && data.totalPhotos > 0 && (
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {t('characterLockLevels.angularDiversity')}
            </span>
            <div className="grid grid-cols-4 gap-1">
              {P17_TARGET_FRAMINGS.map((framing) => {
                const count = data.angleCoverage[framing] ?? 0;
                const covered = count > 0;
                return (
                  <Tooltip key={framing}>
                    <TooltipTrigger asChild>
                      <div
                        className={`flex flex-col items-center justify-center rounded px-1 py-1.5 text-center cursor-default transition-colors ${
                          covered
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-muted/40 text-muted-foreground/50'
                        }`}
                      >
                        <span className="text-[10px] leading-tight font-medium">
                          {t(`characterLockLevels.framing.${framing}`)}
                        </span>
                        <span className="text-[9px] tabular-nums mt-0.5">
                          {covered ? `×${count}` : '—'}
                        </span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <p className="text-xs">
                        {covered
                          ? `${count} photo${count > 1 ? 's' : ''} — ${t(`characterLockLevels.framing.${framing}`)}`
                          : t('characterLockLevels.recommendNeedAngle').replace('{framing}', t(`characterLockLevels.framing.${framing}`))}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        )}

        {/* P1.12 — Banner R1 : explain photos vs reference photo split */}
        {showHint && data.totalPhotos > 0 && (
          <p className="text-[11px] text-muted-foreground/90 leading-relaxed border-l-2 border-accent/40 pl-2">
            {t('characterLockLevels.bannerR1')}
          </p>
        )}

        {/* P1.7 — Qualitative angle recommendations (only when >= 3 photos) */}
        {showHint && missingFramings.length > 0 && (
          <ul className="text-[11px] text-amber-100/80 space-y-0.5">
            {missingFramings.slice(0, 2).map((framing) => (
              <li key={framing} className="flex items-center gap-1">
                <Camera className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>
                  {t('characterLockLevels.recommendNeedAngle').replace(
                    '{framing}',
                    t(`characterLockLevels.framing.${framing}`),
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}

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
