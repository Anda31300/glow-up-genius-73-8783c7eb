import { useEffect, useMemo, useState } from "react";
import { Lock, Sparkles, User, AlertCircle, ChevronRight, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  getLevelFromPhotos,
  isCharacterSaturated,
  getGlobalSaturation,
  UNLOCK_GENERATION_PHOTOS,
  type CharacterLockLevel,
} from "@/lib/characterLockLevels";

/**
 * CharacterSelector — C5 LOT 4 (B.2 hybrid: generate from character).
 *
 * Lists all characters of the connected user (multi-character architecture
 * from C1) and lets them pick one to generate a new image from. Only
 * characters at level Solide (>=15 photos) AND with character_lock_enabled
 * AND gdpr_consent_given are selectable (server-side validation in
 * generate-from-character Edge Function — frontend filter is UX only).
 *
 * Emits the selected characterId via onSelect. Locked characters are
 * displayed greyed out with the level badge so users see their progress
 * (EUREKA E1 transparency).
 *
 * Avatar color (EUREKA M-1) is taken from characters.avatar_color when set,
 * otherwise computed deterministically from id via djb2 hash → HSL.
 */

interface CharacterRow {
  id: string;
  name: string;
  avatar_color: string | null;
  total_photos_analyzed: number;
  character_lock_enabled: boolean;
  gdpr_consent_given: boolean;
  reference_photo_storage_path: string | null;
  /** V32.9 — signed URL of reference_photo, fetched at load time. */
  signed_avatar_url?: string | null;
}

export interface CharacterSelectorProps {
  /** Called when user picks an unlocked character (single-select / character_training mode). */
  onSelect?: (characterId: string, characterName: string) => void;
  /** v35.5 multi-select: called to toggle a character in/out (character mode, max 3). */
  onToggle?: (characterId: string, characterName: string) => void;
  /** Single-select: optional currently selected id (for active highlight). */
  selectedId?: string;
  /** v35.5 multi-select: ordered array of selected ids ([0] = primary ⭐). */
  selectedIds?: string[];
  className?: string;
  /**
   * V32.10 Plan A v3 — mode reflects the architectural separation :
   *  - 'character': character-only generation (no source image, Creative-only).
   *  - 'character_training' (was 'synergy'): image + character — markers training,
   *     character NOT injected at generation. User watches fidelity grow upload after upload.
   */
  mode?: 'character' | 'character_training';
}

const CharacterSelector = ({ onSelect, onToggle, selectedId, selectedIds, className = "", mode = 'character' }: CharacterSelectorProps) => {
  // v35.5: multi-select mode when onToggle + selectedIds are provided
  const isMultiMode = !!onToggle && !!selectedIds;
  const navigate = useNavigate();
  const goToCreate = () => navigate('/settings#characters-manager');
  const { t } = useLanguage();
  const { user } = useAuth();
  const [rows, setRows] = useState<CharacterRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!user) {
        setRows([]);
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("characters")
        .select("id, name, avatar_color, total_photos_analyzed, character_lock_enabled, gdpr_consent_given, reference_photo_storage_path")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: true });

      if (cancelled) return;
      if (error || !data) {
        setRows([]);
      } else {
        // V32.9 — fetch signed URLs for characters with a reference photo so
        // the avatar shows the actual face instead of the initial.
        const enriched: CharacterRow[] = await Promise.all(
          (data as CharacterRow[]).map(async (row) => {
            if (!row.reference_photo_storage_path) return { ...row, signed_avatar_url: null };
            const { data: signed } = await supabase.storage
              .from("character-photos")
              .createSignedUrl(row.reference_photo_storage_path, 3600);
            return { ...row, signed_avatar_url: signed?.signedUrl ?? null };
          })
        );
        if (!cancelled) setRows(enriched);
      }
      setLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, [user]);

  const { unlocked, locked } = useMemo(() => {
    const u: CharacterRow[] = [];
    const l: CharacterRow[] = [];
    for (const r of rows) {
      // V32.9 — directive utilisateur : "la fonctionnalité doit fonctionner
      // peu importe le % de la barre de progression". Le seul vrai pré-requis
      // est le consentement RGPD + Character Lock activé. Le seuil photo
      // (UNLOCK_GENERATION_PHOTOS / UNLOCK_SYNERGY_PHOTOS) n'est plus utilisé
      // comme gate sélecteur — l'utilisateur voit la fidélité grandir à
      // chaque upload. À 100% (n=20 SATURATION_PHOTOS) on stoppe juste la
      // collecte (cf. characterLockEngine.ts:isSaturated soft-cap).
      const eligible = r.character_lock_enabled && r.gdpr_consent_given;
      if (eligible) u.push(r);
      else l.push(r);
    }
    return { unlocked: u, locked: l };
  }, [rows, mode]);

  if (loading) {
    return (
      <div className={cn("space-y-2", className)}>
        <div className="h-16 animate-pulse bg-muted/30 rounded-xl" aria-hidden="true" />
        <div className="h-16 animate-pulse bg-muted/30 rounded-xl" aria-hidden="true" />
      </div>
    );
  }

  if (rows.length === 0) {
    // V32.8 wire-up — directive utilisateur : "You don't have any character yet, create one [here]"
    // with `here` clickable -> redirects to Settings characters manager.
    const emptyMsg = t("characterSelector.emptyCta");
    const linkLabel = t("characterSelector.emptyCtaLink");
    const parts = emptyMsg.split("{link}");
    return (
      <div className={cn("rounded-xl border border-dashed border-border p-4 text-center", className)}>
        <User className="w-6 h-6 text-muted-foreground mx-auto mb-2" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">
          {parts[0]}
          <button
            type="button"
            onClick={goToCreate}
            className="underline underline-offset-2 text-primary hover:text-primary/80 font-medium"
          >
            {linkLabel}
          </button>
          {parts[1] ?? ""}
        </p>
      </div>
    );
  }

  // V32.9 — when all characters lack GDPR consent or have CL disabled,
  // unlocked is empty. Don't show alarming "15 photos required" message
  // (obsolete since the photo-count gate is dropped). Surface a softer
  // hint pointing to Settings to grant consent / re-enable CL.
  if (unlocked.length === 0) {
    return (
      <div className={cn("space-y-3", className)}>
        <div className="rounded-xl border border-warning/30 bg-warning/5 p-3 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs">
            <p className="font-medium text-foreground">{t("characterSelector.noneReady.title")}</p>
            <p className="text-muted-foreground mt-0.5">
              {t("characterSelector.noneReady.subtitle")}
            </p>
          </div>
        </div>
        {locked.length > 0 && <LockedList rows={locked} t={t} />}
        <CreateNewLink onGo={goToCreate} t={t} />
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {/* v35.5 — multi-select header */}
      {isMultiMode && (
        <div className="space-y-1.5">
          <p className="text-[11px] text-muted-foreground text-center">
            {selectedIds!.length === 0
              ? t("characterSelector.multiSelectHint")
              : selectedIds!.length >= 3
              ? t("characterSelector.maxReached")
              : t("characterSelector.selectedCount").replace("{{count}}", String(selectedIds!.length))}
          </p>
          {selectedIds!.length > 1 && (
            <div className="rounded-lg bg-primary/8 border border-primary/20 px-3 py-2 space-y-1">
              <div className="flex items-center gap-2">
                <p className="text-[11px] text-primary/80 font-medium">{t("characterSelector.groupAutoLock")}</p>
                <span className="inline-flex items-center rounded-full bg-amber-100 border border-amber-300 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700 uppercase tracking-wide">Beta</span>
              </div>
              <p className="text-[10px] text-muted-foreground">{t("characterSelector.primaryStylesOnly")}</p>
            </div>
          )}
        </div>
      )}
      <div className="space-y-2" role={isMultiMode ? "group" : "radiogroup"} aria-label={t("characterSelector.ariaLabel")}>
        {unlocked.map((row) => {
          const selectedIndex = isMultiMode ? (selectedIds!.indexOf(row.id)) : -1;
          const isSelected = isMultiMode ? selectedIndex !== -1 : row.id === selectedId;
          const isPrimary = isMultiMode && selectedIndex === 0;
          const orderBadge = isMultiMode && selectedIndex !== -1 ? selectedIndex + 1 : null;
          const isDisabled = isMultiMode && !isSelected && selectedIds!.length >= 3;
          return (
            <CharacterCard
              key={row.id}
              row={row}
              isSelected={isSelected}
              isPrimary={isPrimary}
              orderBadge={orderBadge}
              isDisabled={isDisabled}
              onSelect={isMultiMode
                ? () => !isDisabled && onToggle!(row.id, row.name)
                : () => onSelect?.(row.id, row.name)}
              t={t}
            />
          );
        })}
      </div>
      {/* V32.10 — global character training hint shown when training mode unlocks sub-100% characters */}
      {mode === 'character_training' && unlocked.length > 0 && (
        <p className="text-[11px] text-muted-foreground leading-relaxed px-1">
          {t("characterSelector.characterTrainingHint")}
        </p>
      )}
      {locked.length > 0 && (
        <details className="group">
          <summary className="text-[11px] text-muted-foreground cursor-pointer flex items-center gap-1 select-none">
            <ChevronRight className="w-3 h-3 transition-transform group-open:rotate-90" aria-hidden="true" />
            <span>{t("characterSelector.lockedSection").replace("{count}", String(locked.length))}</span>
          </summary>
          <div className="mt-2">
            <LockedList rows={locked} t={t} />
          </div>
        </details>
      )}
      <CreateNewLink onGo={goToCreate} t={t} />
    </div>
  );
};

/**
 * V32.8 wire-up — inline "Create a new character here" CTA.
 * Used at the bottom of the selector when at least one character exists,
 * and inside the noneReady branch. Redirects to Settings characters manager.
 */
const CreateNewLink = ({ onGo, t }: { onGo: () => void; t: (key: string) => string }) => {
  const msg = t("characterSelector.createNewCta");
  const linkLabel = t("characterSelector.emptyCtaLink");
  const parts = msg.split("{link}");
  return (
    <p className="text-[11px] text-muted-foreground text-center px-1 flex items-center justify-center gap-1">
      <UserPlus className="w-3 h-3" aria-hidden="true" />
      <span>
        {parts[0]}
        <button
          type="button"
          onClick={onGo}
          className="underline underline-offset-2 text-primary hover:text-primary/80 font-medium ml-0.5"
        >
          {linkLabel}
        </button>
        {parts[1] ?? ""}
      </span>
    </p>
  );
};

const CharacterCard = ({
  row,
  isSelected,
  isPrimary = false,
  orderBadge = null,
  isDisabled = false,
  onSelect,
  t,
}: {
  row: CharacterRow;
  isSelected: boolean;
  isPrimary?: boolean;
  orderBadge?: number | null;  // 1=primary, 2, 3 for multi-select
  isDisabled?: boolean;
  onSelect: () => void;
  t: (key: string) => string;
}) => {
  const level = getLevelFromPhotos(row.total_photos_analyzed);
  const levelName = t(`characterLockLevels.name.${level.key}`);
  const avatarColor = row.avatar_color || computeAvatarColor(row.id);
  const isExpert = level.id === 5;
  const saturated = isCharacterSaturated(row.total_photos_analyzed);
  // V32.8 — visible progress bar per character (directive utilisateur)
  const globalSaturation = Math.round(getGlobalSaturation(row.total_photos_analyzed) * 100);
  // v35.5 — ●/○ confidence badge (trained = confidence threshold ~ 5 photos)
  const isTrained = row.total_photos_analyzed >= 5;

  return (
    <button
      type="button"
      role={orderBadge !== null ? "checkbox" : "radio"}
      aria-checked={isSelected}
      aria-disabled={isDisabled}
      disabled={isDisabled}
      onClick={onSelect}
      className={cn(
        "w-full flex flex-col gap-2 p-3 rounded-xl border transition-all text-left btn-interactive",
        isSelected && isPrimary
          ? "border-yellow-400/70 bg-yellow-50/40 dark:bg-yellow-900/10 shadow-lg shadow-yellow-200/20"
          : isSelected
          ? "border-primary bg-primary/10 shadow-lg shadow-primary/10"
          : isDisabled
          ? "border-border bg-muted/20 opacity-40 cursor-not-allowed"
          : "border-border bg-card hover:border-primary/50 hover:bg-muted/30"
      )}
    >
      <div className="flex items-center gap-3 w-full">
      <div className="relative shrink-0">
        <div
          className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center text-base font-bold bg-muted"
          style={row.signed_avatar_url ? undefined : { backgroundColor: `hsl(${avatarColor})`, color: "white" }}
          aria-hidden="true"
        >
          {row.signed_avatar_url ? (
            <img src={row.signed_avatar_url} alt={row.name} className="w-full h-full object-cover" loading="lazy" />
          ) : (
            row.name.slice(0, 1).toUpperCase()
          )}
        </div>
        {/* v35.5 — ●/○ training confidence indicator */}
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border border-background text-[6px] flex items-center justify-center",
            isTrained ? "bg-green-500" : "bg-muted-foreground/40"
          )}
          title={isTrained ? "Entraîné" : "En apprentissage"}
          aria-hidden="true"
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          {/* v35.5 — primary ⭐ or order badge */}
          {orderBadge !== null && (
            <span className={cn(
              "shrink-0 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center",
              isPrimary ? "bg-yellow-400 text-yellow-900" : "bg-primary/20 text-primary"
            )}>
              {isPrimary ? "★" : orderBadge}
            </span>
          )}
          <span className="text-sm font-semibold text-foreground truncate">{row.name}</span>
          {isExpert && (
            <span aria-label={t("characterSelector.expertBadge")}>
              <Sparkles className="w-3 h-3 text-accent" aria-hidden="true" />
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className={cn("text-[11px] font-medium", level.colorClass)}>{levelName}</span>
          <span className="text-[11px] text-muted-foreground">·</span>
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {row.total_photos_analyzed} {t("characterLockLevels.photos")}
          </span>
        </div>
      </div>
      {isSelected && orderBadge === null && (
        <div className="shrink-0 w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
      )}
      </div>

      {/* V32.8 — visible progress bar + microcopy per character */}
      <div className="space-y-1 w-full">
        <div className="relative h-1 bg-muted rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500 ease-out",
              saturated ? "bg-accent" : "bg-primary"
            )}
            style={{ width: `${globalSaturation}%` }}
            role="progressbar"
            aria-valuenow={globalSaturation}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
        <p className="text-[10px] text-muted-foreground leading-tight">
          {saturated
            ? t("characterSelector.saturated")
            : t("characterSelector.characterTrainingCardHint")}
        </p>
      </div>
    </button>
  );
};

const LockedList = ({
  rows,
  t,
}: {
  rows: CharacterRow[];
  t: (key: string) => string;
}) => {
  return (
    <div className="space-y-1.5">
      {rows.map((row) => {
        const level = getLevelFromPhotos(row.total_photos_analyzed);
        const levelName = t(`characterLockLevels.name.${level.key}`);
        const remaining = Math.max(0, UNLOCK_GENERATION_PHOTOS - row.total_photos_analyzed);
        const reasonKey = !row.character_lock_enabled
          ? "characterSelector.locked.reason.disabled"
          : !row.gdpr_consent_given
            ? "characterSelector.locked.reason.consent"
            : "characterSelector.locked.reason.photos";
        return (
          <div
            key={row.id}
            className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/20 opacity-70"
          >
            <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
            <span className="text-xs font-medium text-foreground truncate flex-1">{row.name}</span>
            <span className="text-[10px] text-muted-foreground">
              {t(reasonKey).replace("{count}", String(remaining)).replace("{level}", levelName)}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * djb2 hash → HSL hue. EUREKA M-1: deterministic color per character id.
 * Stable across renders, never collides with strict cycling.
 */
function computeAvatarColor(id: string): string {
  let hash = 5381;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 33) ^ id.charCodeAt(i);
  }
  const hue = Math.abs(hash) % 360;
  return `${hue} 65% 55%`;
}

export default CharacterSelector;

// CharacterLockLevel re-export so consumers can type-check level usage without
// importing the SSOT separately. Kept minimal — selector itself is the surface.
export type { CharacterLockLevel };
