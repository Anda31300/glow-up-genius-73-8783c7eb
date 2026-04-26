import React from 'react';
import { Wrench, Activity, Zap, Sparkles, Wand2, Flame, Lock } from 'lucide-react';
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

type RenderMode = 'faithful' | 'creative';
type IntensityMode = 'subtle' | 'balanced' | 'intense';

interface DualModeSelectorProps {
  currentMode: RenderMode;
  currentIntensity: IntensityMode;
  onModeSelect: (mode: RenderMode, intensity: IntensityMode) => void;
  isCreativeLocked?: boolean;
  /** C5 LOT 4: Lock Faithful in character-only mode (no source image to restore). */
  isFaithfulLocked?: boolean;
}

/** Intensity → visual charge percentage */
const INTENSITY_CHARGE: Record<IntensityMode, number> = {
  subtle: 20,
  balanced: 50,
  intense: 85,
};

/**
 * DualModeSelector - v16.3 Premium Inversion
 * Now includes micro-descriptions + intensity charge bar.
 * All colors use CSS vars — no hardcoded hex/Tailwind colors.
 */
export function DualModeSelector({
  currentMode,
  currentIntensity,
  onModeSelect,
  isCreativeLocked = false,
  isFaithfulLocked = false
}: DualModeSelectorProps) {
  const { t } = useLanguage();

  const handleSelect = (mode: RenderMode, intensity: IntensityMode) => {
    if (mode === 'creative' && isCreativeLocked) return;
    if (mode === 'faithful' && isFaithfulLocked) return;
    onModeSelect(mode, intensity);
  };

  const isActive = (mode: RenderMode, intensity: IntensityMode) =>
    currentMode === mode && currentIntensity === intensity;

  const activeClasses = (mode: RenderMode) =>
    mode === 'faithful'
      ? "bg-secondary text-primary border border-primary/30 shadow-lg shadow-primary/10"
      : "bg-secondary text-accent border border-accent/30 shadow-lg shadow-accent/10";

  const inactiveClasses = "bg-transparent text-muted-foreground hover:bg-muted/30 hover:text-foreground border border-transparent";

  const chargePercent = INTENSITY_CHARGE[currentIntensity];

  return (
    <div className="w-full relative overflow-hidden rounded-2xl bg-card border border-border p-1.5 shadow-2xl">

      {/* Ambiance glow — faithful = primary, creative = accent */}
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-slow pointer-events-none rounded-2xl",
          currentMode === 'faithful' ? "opacity-60" : "opacity-0"
        )}
        style={{ background: 'linear-gradient(90deg, hsl(var(--primary) / 0.15) 0%, transparent 60%)' }}
      />
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-slow pointer-events-none rounded-2xl",
          currentMode === 'creative' ? "opacity-60" : "opacity-0"
        )}
        style={{
          background: 'linear-gradient(90deg, transparent 20%, hsl(var(--accent) / 0.2) 60%, hsl(var(--accent) / 0.35) 100%)',
          filter: 'blur(20px)',
          transform: 'scale(1.1)'
        }}
      />

      <div className="relative z-10 grid grid-cols-2 gap-4 p-2">

        {/* LEFT: Studio Restore (Faithful) — C5 LOT 4: locked in character-only mode */}
        <div className={cn("flex flex-col gap-2 transition-opacity duration-normal", isFaithfulLocked && "opacity-40")}>
          <div className="flex items-center justify-center gap-1">
            <span className="text-[11px] font-bold tracking-[0.15em] text-muted-foreground uppercase">
              {t('dualMode.studioRestore')}
            </span>
            {isFaithfulLocked && <Lock className="w-3 h-3 text-muted-foreground" />}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {([
              { intensity: 'subtle' as IntensityMode, icon: Wrench, label: t('dualMode.subtle'), descKey: 'dualMode.desc.faithful.subtle' },
              { intensity: 'balanced' as IntensityMode, icon: Activity, label: t('dualMode.medium'), descKey: 'dualMode.desc.faithful.balanced' },
              { intensity: 'intense' as IntensityMode, icon: Zap, label: t('dualMode.intense'), descKey: 'dualMode.desc.faithful.intense' },
            ]).map(({ intensity, icon: Icon, label, descKey }) => (
              <button
                key={`faithful-${intensity}`}
                type="button"
                onClick={() => handleSelect('faithful', intensity)}
                disabled={isFaithfulLocked}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-xl transition-all duration-instant min-h-[60px]",
                  isFaithfulLocked && "cursor-not-allowed",
                  isActive('faithful', intensity) ? activeClasses('faithful') : inactiveClasses
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[11px] font-medium">{label}</span>
                <span className="text-[9px] text-muted-foreground leading-tight text-center">
                  {t(descKey)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT: Magic Transform (Creative) */}
        <div className={cn("flex flex-col gap-2 transition-opacity duration-normal", isCreativeLocked && "opacity-40")}>
          <div className="flex items-center justify-center gap-1">
            <span className="text-[11px] font-bold tracking-[0.15em] text-muted-foreground uppercase">
              {t('dualMode.magicTransform')}
            </span>
            {isCreativeLocked && <Lock className="w-3 h-3 text-muted-foreground" />}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {([
              { intensity: 'subtle' as IntensityMode, icon: Sparkles, label: t('dualMode.subtle'), descKey: 'dualMode.desc.creative.subtle' },
              { intensity: 'balanced' as IntensityMode, icon: Wand2, label: t('dualMode.medium'), descKey: 'dualMode.desc.creative.balanced' },
              { intensity: 'intense' as IntensityMode, icon: Flame, label: t('dualMode.intense'), descKey: 'dualMode.desc.creative.intense' },
            ]).map(({ intensity, icon: Icon, label, descKey }) => (
              <button
                key={`creative-${intensity}`}
                type="button"
                onClick={() => handleSelect('creative', intensity)}
                disabled={isCreativeLocked}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-xl transition-all duration-instant min-h-[60px]",
                  isCreativeLocked && "cursor-not-allowed",
                  isActive('creative', intensity) ? activeClasses('creative') : inactiveClasses
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[11px] font-medium">{label}</span>
                <span className="text-[9px] text-muted-foreground leading-tight text-center">
                  {t(descKey)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* v16.3: Intensity Charge Bar — visual indicator of modification level */}
      <div className="relative z-10 px-3 pb-2 pt-1">
        <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
          <span>{t('dualMode.chargeLabel')}</span>
          <span className="font-mono font-semibold">{chargePercent}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-muted/40 overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500 ease-out",
              currentMode === 'faithful'
                ? "bg-primary"
                : "bg-accent"
            )}
            style={{ width: `${chargePercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default DualModeSelector;
