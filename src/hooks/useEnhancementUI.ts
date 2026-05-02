import { useState } from "react";

// ========================================
// HOOK: UI states for EnhancementFlow
// ========================================

export function useEnhancementUI() {
  const [showModeDialog, setShowModeDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successDialogData, setSuccessDialogData] = useState<{ gain: number; summary: string } | null>(null);
  const [showRegressionDialog, setShowRegressionDialog] = useState(false);
  const [pendingRegressionData, setPendingRegressionData] = useState<{
    type?: string;
    bestScore?: number;
    previousScore?: number;
    newScore?: number;
    allVariants?: { url: string; model?: string }[];
    variantScores?: Map<number, Record<string, unknown>>;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [newVariantsHighlight, setNewVariantsHighlight] = useState(false);
  const [generationMessage, setGenerationMessage] = useState<string>('');
  const [stageLabel, setStageLabel] = useState<string>('');
  const [autoModeInfo, setAutoModeInfo] = useState<{ chosenMode?: string; reasoning?: string } | null>(null);
  const [autoModeSelected, setAutoModeSelected] = useState(false);
  // P1-4: Freemium paywall dialog
  const [showPaywallDialog, setShowPaywallDialog] = useState(false);

  return {
    showModeDialog, setShowModeDialog,
    showSuccessDialog, setShowSuccessDialog,
    successDialogData, setSuccessDialogData,
    showRegressionDialog, setShowRegressionDialog,
    pendingRegressionData, setPendingRegressionData,
    activeTab, setActiveTab,
    newVariantsHighlight, setNewVariantsHighlight,
    generationMessage, setGenerationMessage,
    stageLabel, setStageLabel,
    autoModeInfo, setAutoModeInfo,
    autoModeSelected, setAutoModeSelected,
    showPaywallDialog, setShowPaywallDialog,
  };
}
