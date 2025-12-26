import React from 'react';
import { Wrench, Activity, Zap, Sparkles, Wand2, Lock, Flame } from 'lucide-react';
import { cn } from "@/lib/utils";

type RenderMode = 'faithful' | 'creative';
type IntensityMode = 'subtle' | 'balanced' | 'intense';

interface DualModeSelectorProps {
  currentMode: RenderMode;
  currentIntensity: IntensityMode;
  onModeSelect: (mode: RenderMode, intensity: IntensityMode) => void;
  isCreativeLocked?: boolean;
}

/**
 * DualModeSelector - Next-Gen UI Component
 *
 * A sleek, dark-themed mode selector with organic glow effects.
 * Replaces the old ScoringModeToggle with a more intuitive 2x3 grid layout.
 *
 * - Studio Restore (Faithful): Subtle, Medium, Intense
 * - Magic Transform (Creative): Subtle, Medium, Intense
 *
 * v9.6.12: Added isCreativeLocked prop for Magic Eraser compatibility
 */
export function DualModeSelector({
  currentMode,
  currentIntensity,
  onModeSelect,
  isCreativeLocked = false
}: DualModeSelectorProps) {

  const handleSelect = (mode: RenderMode, intensity: IntensityMode) => {
    if (mode === 'creative' && isCreativeLocked) return;
    onModeSelect(mode, intensity);
  };

  // Helper to check if a button is active
  const isActive = (mode: RenderMode, intensity: IntensityMode) =>
    currentMode === mode && currentIntensity === intensity;

  return (
    <div className="w-full relative overflow-hidden rounded-3xl bg-[#0F1115] border border-white/10 p-1.5 shadow-2xl ring-1 ring-black/50">

      {/* 1. AMBIANCE FAITHFUL (Bleu Nuit - Visible seulement si faithful) */}
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-500 ease-in-out pointer-events-none",
          currentMode === 'faithful' ? "opacity-100" : "opacity-0"
        )}
        style={{
          background: 'linear-gradient(90deg, rgba(20,30,50,0.8) 0%, rgba(15,23,42,0) 60%)',
        }}
      />

      {/* 2. AMBIANCE CREATIVE (Noir vers Corail - Visible seulement si creative) */}
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-500 ease-in-out pointer-events-none",
          currentMode === 'creative' ? "opacity-100" : "opacity-0"
        )}
        style={{
          background: 'linear-gradient(90deg, rgba(0,0,0,0) 20%, rgba(255,120,90,0.5) 60%, rgba(255,80,60,0.9) 100%)',
          filter: 'blur(20px)',
          transform: 'scale(1.1)'
        }}
      />

      <div className="relative z-10 grid grid-cols-2 gap-4 p-2">

        {/* === LEFT COLUMN: STUDIO RESTORE (Faithful) === */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-bold tracking-[0.2em] text-gray-500 uppercase text-center pl-1">
            Studio Restore
          </span>
          <div className="grid grid-cols-3 gap-1">
            {/* Subtle */}
            <button
              type="button"
              onClick={() => handleSelect('faithful', 'subtle')}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl transition-all duration-200",
                isActive('faithful', 'subtle')
                  ? "bg-[#1A1D24] text-blue-100 border border-blue-500/30 shadow-lg shadow-blue-500/10"
                  : "bg-transparent text-gray-500 hover:bg-white/5 hover:text-gray-300 border border-transparent"
              )}
            >
              <Wrench className="w-4 h-4" />
              <span className="text-[9px] font-medium">Subtle</span>
            </button>

            {/* Medium */}
            <button
              type="button"
              onClick={() => handleSelect('faithful', 'balanced')}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl transition-all duration-200",
                isActive('faithful', 'balanced')
                  ? "bg-[#1A1D24] text-blue-100 border border-blue-500/30 shadow-lg shadow-blue-500/10"
                  : "bg-transparent text-gray-500 hover:bg-white/5 hover:text-gray-300 border border-transparent"
              )}
            >
              <Activity className="w-4 h-4" />
              <span className="text-[9px] font-medium">Medium</span>
            </button>

            {/* Intense */}
            <button
              type="button"
              onClick={() => handleSelect('faithful', 'intense')}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl transition-all duration-200",
                isActive('faithful', 'intense')
                  ? "bg-[#1A1D24] text-blue-100 border border-blue-500/30 shadow-lg shadow-blue-500/10"
                  : "bg-transparent text-gray-500 hover:bg-white/5 hover:text-gray-300 border border-transparent"
              )}
            >
              <Zap className="w-4 h-4" />
              <span className="text-[9px] font-medium">Intense</span>
            </button>
          </div>
        </div>

        {/* === RIGHT COLUMN: MAGIC TRANSFORM (Creative) === */}
        <div className={cn("flex flex-col gap-2", isCreativeLocked && "opacity-50")}>
          <div className="flex items-center justify-center gap-1">
            <span className="text-[10px] font-bold tracking-[0.2em] text-gray-500 uppercase">
              Magic Transform
            </span>
            {isCreativeLocked && <Lock className="w-3 h-3 text-gray-500" />}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {/* Subtle */}
            <button
              type="button"
              onClick={() => handleSelect('creative', 'subtle')}
              disabled={isCreativeLocked}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl transition-all duration-200",
                isCreativeLocked && "cursor-not-allowed",
                isActive('creative', 'subtle')
                  ? "bg-[#1A1D24] text-orange-100 border border-orange-500/30 shadow-lg shadow-orange-500/10"
                  : "bg-transparent text-gray-500 hover:bg-white/5 hover:text-gray-300 border border-transparent"
              )}
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-[9px] font-medium">Subtle</span>
            </button>

            {/* Medium */}
            <button
              type="button"
              onClick={() => handleSelect('creative', 'balanced')}
              disabled={isCreativeLocked}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl transition-all duration-200",
                isCreativeLocked && "cursor-not-allowed",
                isActive('creative', 'balanced')
                  ? "bg-[#1A1D24] text-orange-100 border border-orange-500/30 shadow-lg shadow-orange-500/10"
                  : "bg-transparent text-gray-500 hover:bg-white/5 hover:text-gray-300 border border-transparent"
              )}
            >
              <Wand2 className="w-4 h-4" />
              <span className="text-[9px] font-medium">Medium</span>
            </button>

            {/* Intense - with Flame icon */}
            <button
              type="button"
              onClick={() => handleSelect('creative', 'intense')}
              disabled={isCreativeLocked}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl transition-all duration-200",
                isCreativeLocked && "cursor-not-allowed",
                isActive('creative', 'intense')
                  ? "bg-[#1A1D24] text-orange-100 border border-orange-500/30 shadow-lg shadow-orange-500/10"
                  : "bg-transparent text-gray-500 hover:bg-white/5 hover:text-gray-300 border border-transparent"
              )}
            >
              <Flame className="w-4 h-4" />
              <span className="text-[9px] font-medium">Intense</span>
            </button>
          </div>
        </div>
      </div>

      {/* Lock warning message - displayed when Creative is locked */}
      {isCreativeLocked && (
        <p className="text-[10px] text-red-400 leading-tight font-medium text-center pb-2">
          Magic Transform is unavailable with the "Remove anything/anyone" option
        </p>
      )}
    </div>
  );
}

export default DualModeSelector;
