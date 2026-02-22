import { useEffect } from "react";
import { toast } from "sonner";

// ========================================
// HOOK: State persistence (localStorage save/restore)
// Pure side-effect hook — no state of its own.
// Save is DEBOUNCED (1s) to prevent lag.
// Restore runs ONCE on mount via [historyId] dependency.
// ========================================

interface UseStatePersistenceParams {
  historyId: string;
  // States to persist (read-only for save)
  iterationCount: number;
  enhancedImages: { url: string; model?: string; [key: string]: unknown }[];
  variantScores: Map<number, Record<string, unknown>>;
  selectedImage: string | null;
  currentScore: number;
  activeTab: string;
  // Setters for restore
  setIterationCount: (v: number) => void;
  setEnhancedImages: (v: { url: string; model?: string; [key: string]: unknown }[]) => void;
  setVariantScores: (v: Map<number, Record<string, unknown>>) => void;
  setSelectedImage: (v: string | null) => void;
  setCurrentScore: (v: number) => void;
  setActiveTab: (v: string) => void;
}

export function useStatePersistence({
  historyId,
  iterationCount,
  enhancedImages,
  variantScores,
  selectedImage,
  currentScore,
  activeTab,
  setIterationCount,
  setEnhancedImages,
  setVariantScores,
  setSelectedImage,
  setCurrentScore,
  setActiveTab,
}: UseStatePersistenceParams) {
  // Save state (debounced)
  useEffect(() => {
    if (historyId && iterationCount > 0) {
      const debounceTimer = setTimeout(() => {
        const stateSnapshot = {
          historyId,
          iterationCount,
          enhancedImages,
          variantScores: Array.from(variantScores.entries()),
          selectedImage,
          currentScore,
          activeTab,
          timestamp: Date.now()
        };
        localStorage.setItem(`enhancement_state_${historyId}`, JSON.stringify(stateSnapshot));
      }, 1000);

      return () => clearTimeout(debounceTimer);
    }
  }, [iterationCount, enhancedImages, selectedImage, historyId, variantScores, currentScore, activeTab]);

  // Restore state on mount
  useEffect(() => {
    const savedState = localStorage.getItem(`enhancement_state_${historyId}`);
    if (savedState) {
      try {
        const state = JSON.parse(savedState);
        if (Date.now() - state.timestamp < 30 * 60 * 1000) {
          setIterationCount(state.iterationCount);
          setEnhancedImages(state.enhancedImages);
          setVariantScores(new Map(state.variantScores));
          setSelectedImage(state.selectedImage);
          setCurrentScore(state.currentScore);
          if (state.activeTab) setActiveTab(state.activeTab);
          toast.success('État précédent restauré');
        }
      } catch (e) {
        console.error('Error restoring state:', e);
      }
    }
  }, [historyId]);
}
