import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, TrendingDown, Minus, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import ProgressStepper from "@/components/ProgressStepper";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ScoreBreakdown, ScoreDelta } from "@/components/ScoreBreakdown";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ScoreHistory,
  AdaptiveGoal,
  calculateAdaptiveGoal,
  generateDynamicPrompt,
  IterationLog
} from "@/lib/adaptivePrompts";

// ============================================================================
// 🔬 QUANTUM SCORING v2.0 - Frontend Types (mirrored from backend)
// ============================================================================

/** Sub-scores for Identity category */
interface IdentitySubScores {
  osteological: number;
  skin_texture: number;
  skin_tone: number;
  feature_fidelity: number;
}

/** Sub-scores for Theme category */
interface ThemeSubScores {
  lighting_match: number;
  background_logic: number;
  outfit_coherence: number;
  mood_alignment: number;
}

/** Sub-scores for Aesthetics category */
interface AestheticsSubScores {
  color_harmony: number;
  depth_bokeh: number;
  composition: number;
  visual_pop: number;
}

/** Sub-scores for Technical category */
interface TechnicalSubScores {
  sharpness: number;
  denoise_quality: number;
  exposure: number;
  resolution: number;
}

/** Detailed score with reasoning and sub-scores */
interface DetailedScore<T> {
  score: number;
  reasoning: string;
  subScores: T;
}

/** Full 16-point evaluation scores */
interface EvaluationScores {
  identity: DetailedScore<IdentitySubScores>;
  theme: DetailedScore<ThemeSubScores>;
  aesthetics: DetailedScore<AestheticsSubScores>;
  technical: DetailedScore<TechnicalSubScores>;
  final_score: number;
}

/**
 * 🔬 v12.9.4: 16 Atomic Refinement Goals
 * Matching EXACTLY with promptGenerator.ts switch cases
 */
type RefinementGoal =
  // IDENTITY (Priority 1-4)
  | 'fix_osteological'       // Bone structure restoration
  | 'fix_feature_fidelity'   // Facial proportions
  | 'fix_skin_texture'       // Anti-plasticity
  | 'fix_skin_tone'          // Color cast removal
  // TECHNICAL (Priority 5-8)
  | 'fix_sharpness'          // Deconvolution
  | 'fix_denoise'            // Noise/detail balance
  | 'fix_exposure'           // Dynamic range
  | 'fix_resolution'         // Detail restoration
  // THEME (Priority 9-12)
  | 'fix_lighting_match'     // Subject/BG lighting
  | 'fix_background_logic'   // Context coherence
  | 'fix_outfit_coherence'   // Wardrobe logic
  | 'fix_mood_alignment'     // Atmosphere
  // AESTHETICS (Priority 13-16)
  | 'fix_color_harmony'      // Palette balance
  | 'fix_depth_bokeh'        // Depth separation
  | 'fix_composition'        // Framing
  | 'fix_visual_pop'         // Impact/punch
  // META
  | 'general_polish'         // Minor multi-axis
  | 'no_refinement_needed';  // Score >= 8.5

/**
 * Convert legacy 4-score format to EvaluationScores
 */
function convertLegacyToEvaluationScores(legacy: {
  theme_relevance?: number;
  technical_quality?: number;
  aesthetic_appeal?: number;
  identity_preservation?: number;
  final_score?: number;
  theme?: number;
  technical?: number;
  aesthetic?: number;
  preservation?: number;
}): EvaluationScores {
  const identity = legacy.identity_preservation ?? legacy.preservation ?? 7;
  const theme = legacy.theme_relevance ?? legacy.theme ?? 7;
  const aesthetics = legacy.aesthetic_appeal ?? legacy.aesthetic ?? 7;
  const technical = legacy.technical_quality ?? legacy.technical ?? 7;

  return {
    identity: {
      score: identity,
      reasoning: 'Converted from legacy scoring',
      subScores: {
        osteological: identity,
        skin_texture: identity,
        skin_tone: identity,
        feature_fidelity: identity
      }
    },
    theme: {
      score: theme,
      reasoning: 'Converted from legacy scoring',
      subScores: {
        lighting_match: theme,
        background_logic: theme,
        outfit_coherence: theme,
        mood_alignment: theme
      }
    },
    aesthetics: {
      score: aesthetics,
      reasoning: 'Converted from legacy scoring',
      subScores: {
        color_harmony: aesthetics,
        depth_bokeh: aesthetics,
        composition: aesthetics,
        visual_pop: aesthetics
      }
    },
    technical: {
      score: technical,
      reasoning: 'Converted from legacy scoring',
      subScores: {
        sharpness: technical,
        denoise_quality: technical,
        exposure: technical,
        resolution: technical
      }
    },
    final_score: legacy.final_score ?? ((identity + theme + aesthetics + technical) / 4)
  };
}

/**
 * 🧠 Calculate refinement goal based on before/after comparison
 * This is the BRAIN of the atomic refinement loop
 *
 * v12.9.4: COMPLETE 16 ATOMIC CRITERIA CHECK
 * - Checks ALL 16 sub-scores for regression or low values
 * - Uses EXACT goal names matching promptGenerator.ts switch cases
 * - Priority order: Identity > Technical > Theme > Aesthetics
 */
function calculateRefinementGoal(
  before: EvaluationScores,
  after: EvaluationScores
): { goal: RefinementGoal; diagnosis: string; priority: number; needsOriginalReference?: boolean } {

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔬 PHASE 1: IDENTITY CHECKS (Priority 1-4) - CRITICAL
  // ═══════════════════════════════════════════════════════════════════════════

  const deltaIdentity = after.identity.score - before.identity.score;

  // RULE 1: Osteological (bone structure) - HIGHEST PRIORITY
  const osteoDelta = (after.identity.subScores.osteological ?? 7) - (before.identity.subScores.osteological ?? 7);
  if (osteoDelta < -0.3 || (after.identity.subScores.osteological ?? 7) < 6) {
    return {
      goal: 'fix_osteological',
      diagnosis: `Bone structure distortion (${(after.identity.subScores.osteological ?? 7).toFixed(1)}/10, Δ=${osteoDelta.toFixed(1)}). Skull geometry needs restoration.`,
      priority: 1,
      needsOriginalReference: true
    };
  }

  // RULE 2: Feature fidelity (facial proportions)
  const featureDelta = (after.identity.subScores.feature_fidelity ?? 7) - (before.identity.subScores.feature_fidelity ?? 7);
  if (featureDelta < -0.3 || (after.identity.subScores.feature_fidelity ?? 7) < 6) {
    return {
      goal: 'fix_feature_fidelity',
      diagnosis: `Facial features morphed (${(after.identity.subScores.feature_fidelity ?? 7).toFixed(1)}/10, Δ=${featureDelta.toFixed(1)}). Proportions need restoration.`,
      priority: 2,
      needsOriginalReference: true
    };
  }

  // RULE 3: Skin texture (over-smoothing detection)
  const textureDelta = (after.identity.subScores.skin_texture ?? 7) - (before.identity.subScores.skin_texture ?? 7);
  if (textureDelta < -0.3 || (after.identity.subScores.skin_texture ?? 7) < 5.5) {
    return {
      goal: 'fix_skin_texture',
      diagnosis: `Skin over-smoothed (${(after.identity.subScores.skin_texture ?? 7).toFixed(1)}/10, Δ=${textureDelta.toFixed(1)}). Plasticity detected.`,
      priority: 3,
      needsOriginalReference: true
    };
  }

  // RULE 4: Skin tone (color cast detection)
  const toneDelta = (after.identity.subScores.skin_tone ?? 7) - (before.identity.subScores.skin_tone ?? 7);
  if (toneDelta < -0.3 || (after.identity.subScores.skin_tone ?? 7) < 5.5) {
    return {
      goal: 'fix_skin_tone',
      diagnosis: `Skin tone shifted (${(after.identity.subScores.skin_tone ?? 7).toFixed(1)}/10, Δ=${toneDelta.toFixed(1)}). Color cast detected.`,
      priority: 4,
      needsOriginalReference: true
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔬 PHASE 2: TECHNICAL CHECKS (Priority 5-8)
  // ═══════════════════════════════════════════════════════════════════════════

  // RULE 5: Sharpness degradation
  const sharpnessDelta = (after.technical.subScores.sharpness ?? 7) - (before.technical.subScores.sharpness ?? 7);
  if (sharpnessDelta < -0.3 || (after.technical.subScores.sharpness ?? 7) < 6) {
    return {
      goal: 'fix_sharpness',
      diagnosis: `Sharpness degraded (${(after.technical.subScores.sharpness ?? 7).toFixed(1)}/10, Δ=${sharpnessDelta.toFixed(1)}). Deconvolution needed.`,
      priority: 5
    };
  }

  // RULE 6: Denoise quality (noise vs plasticity balance)
  const denoiseDelta = (after.technical.subScores.denoise_quality ?? 7) - (before.technical.subScores.denoise_quality ?? 7);
  if (denoiseDelta < -0.3 || (after.technical.subScores.denoise_quality ?? 7) < 5.5) {
    return {
      goal: 'fix_denoise',
      diagnosis: `Denoise balance broken (${(after.technical.subScores.denoise_quality ?? 7).toFixed(1)}/10, Δ=${denoiseDelta.toFixed(1)}). Noise/detail balance needed.`,
      priority: 6
    };
  }

  // RULE 7: Exposure issues
  const exposureDelta = (after.technical.subScores.exposure ?? 7) - (before.technical.subScores.exposure ?? 7);
  if (exposureDelta < -0.3 || (after.technical.subScores.exposure ?? 7) < 5.5) {
    return {
      goal: 'fix_exposure',
      diagnosis: `Exposure degraded (${(after.technical.subScores.exposure ?? 7).toFixed(1)}/10, Δ=${exposureDelta.toFixed(1)}). Dynamic range needs correction.`,
      priority: 7
    };
  }

  // RULE 8: Resolution/detail loss
  const resolutionDelta = (after.technical.subScores.resolution ?? 7) - (before.technical.subScores.resolution ?? 7);
  if (resolutionDelta < -0.3 || (after.technical.subScores.resolution ?? 7) < 5.5) {
    return {
      goal: 'fix_resolution',
      diagnosis: `Resolution degraded (${(after.technical.subScores.resolution ?? 7).toFixed(1)}/10, Δ=${resolutionDelta.toFixed(1)}). Detail restoration needed.`,
      priority: 8
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔬 PHASE 3: THEME CHECKS (Priority 9-12)
  // ═══════════════════════════════════════════════════════════════════════════

  // RULE 9: Lighting mismatch
  const lightingDelta = (after.theme.subScores.lighting_match ?? 7) - (before.theme.subScores.lighting_match ?? 7);
  if (lightingDelta < -0.3 || (after.theme.subScores.lighting_match ?? 7) < 5.5) {
    return {
      goal: 'fix_lighting_match',
      diagnosis: `Lighting mismatch (${(after.theme.subScores.lighting_match ?? 7).toFixed(1)}/10, Δ=${lightingDelta.toFixed(1)}). Smart relighting needed.`,
      priority: 9
    };
  }

  // RULE 10: Background logic
  const bgDelta = (after.theme.subScores.background_logic ?? 7) - (before.theme.subScores.background_logic ?? 7);
  if (bgDelta < -0.3 || (after.theme.subScores.background_logic ?? 7) < 5.5) {
    return {
      goal: 'fix_background_logic',
      diagnosis: `Background incoherent (${(after.theme.subScores.background_logic ?? 7).toFixed(1)}/10, Δ=${bgDelta.toFixed(1)}). Context logic needed.`,
      priority: 10
    };
  }

  // RULE 11: Outfit coherence
  const outfitDelta = (after.theme.subScores.outfit_coherence ?? 7) - (before.theme.subScores.outfit_coherence ?? 7);
  if (outfitDelta < -0.3 || (after.theme.subScores.outfit_coherence ?? 7) < 5.5) {
    return {
      goal: 'fix_outfit_coherence',
      diagnosis: `Outfit mismatch (${(after.theme.subScores.outfit_coherence ?? 7).toFixed(1)}/10, Δ=${outfitDelta.toFixed(1)}). Wardrobe logic needed.`,
      priority: 11
    };
  }

  // RULE 12: Mood alignment
  const moodDelta = (after.theme.subScores.mood_alignment ?? 7) - (before.theme.subScores.mood_alignment ?? 7);
  if (moodDelta < -0.3 || (after.theme.subScores.mood_alignment ?? 7) < 5.5) {
    return {
      goal: 'fix_mood_alignment',
      diagnosis: `Mood misaligned (${(after.theme.subScores.mood_alignment ?? 7).toFixed(1)}/10, Δ=${moodDelta.toFixed(1)}). Atmosphere adjustment needed.`,
      priority: 12
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔬 PHASE 4: AESTHETICS CHECKS (Priority 13-16)
  // ═══════════════════════════════════════════════════════════════════════════

  // RULE 13: Color harmony
  const colorDelta = (after.aesthetics.subScores.color_harmony ?? 7) - (before.aesthetics.subScores.color_harmony ?? 7);
  if (colorDelta < -0.3 || (after.aesthetics.subScores.color_harmony ?? 7) < 5.5) {
    return {
      goal: 'fix_color_harmony',
      diagnosis: `Color harmony broken (${(after.aesthetics.subScores.color_harmony ?? 7).toFixed(1)}/10, Δ=${colorDelta.toFixed(1)}). Regrading needed.`,
      priority: 13
    };
  }

  // RULE 14: Depth/Bokeh
  const depthDelta = (after.aesthetics.subScores.depth_bokeh ?? 7) - (before.aesthetics.subScores.depth_bokeh ?? 7);
  if (depthDelta < -0.3 || (after.aesthetics.subScores.depth_bokeh ?? 7) < 5.5) {
    return {
      goal: 'fix_depth_bokeh',
      diagnosis: `Depth/bokeh degraded (${(after.aesthetics.subScores.depth_bokeh ?? 7).toFixed(1)}/10, Δ=${depthDelta.toFixed(1)}). Depth separation needed.`,
      priority: 14
    };
  }

  // RULE 15: Composition
  const compDelta = (after.aesthetics.subScores.composition ?? 7) - (before.aesthetics.subScores.composition ?? 7);
  if (compDelta < -0.3 || (after.aesthetics.subScores.composition ?? 7) < 5.5) {
    return {
      goal: 'fix_composition',
      diagnosis: `Composition degraded (${(after.aesthetics.subScores.composition ?? 7).toFixed(1)}/10, Δ=${compDelta.toFixed(1)}). Framing adjustment needed.`,
      priority: 15
    };
  }

  // RULE 16: Visual pop
  const popDelta = (after.aesthetics.subScores.visual_pop ?? 7) - (before.aesthetics.subScores.visual_pop ?? 7);
  if (popDelta < -0.3 || (after.aesthetics.subScores.visual_pop ?? 7) < 5.5) {
    return {
      goal: 'fix_visual_pop',
      diagnosis: `Visual impact weak (${(after.aesthetics.subScores.visual_pop ?? 7).toFixed(1)}/10, Δ=${popDelta.toFixed(1)}). Punch enhancement needed.`,
      priority: 16
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔬 PHASE 5: GLOBAL CHECKS
  // ═══════════════════════════════════════════════════════════════════════════

  // RULE 17: Already excellent - no refinement needed
  if (after.final_score >= 8.5) {
    return {
      goal: 'no_refinement_needed',
      diagnosis: `Excellent score (${after.final_score.toFixed(1)}/10). No refinement necessary.`,
      priority: 100
    };
  }

  // RULE 18: Global identity regression (catch-all for identity issues)
  if (deltaIdentity < -0.5) {
    return {
      goal: 'fix_osteological',
      diagnosis: `Global identity regression (Δ=${deltaIdentity.toFixed(1)}). Biometric restoration needed.`,
      priority: 1,
      needsOriginalReference: true
    };
  }

  // DEFAULT: General polish for minor improvements
  return {
    goal: 'general_polish',
    diagnosis: `Overall acceptable (${after.final_score.toFixed(1)}/10). Minor polish available.`,
    priority: 99
  };
}
import { translations } from "@/lib/translations";
import { sanitizeAiText } from "@/lib/utils";
import { ZoneVisualization } from "@/components/ZoneVisualization";
import { VariantCarousel } from "@/components/VariantCarousel";
import { EnhancementModeDialog } from "./EnhancementModeDialog";
import { SuccessConfirmationDialog } from "./SuccessConfirmationDialog";
import { IterationProgressFlow } from "./IterationProgressFlow";
import { ReinforcementInfoCard } from "./ReinforcementInfoCard";
import { IterationExplanation } from "./IterationExplanation";

// IMPORTANT: Always use the translation system (t() function) for all user-facing text!
// Never hardcode strings directly in JSX. Add translations to src/lib/translations.ts first.

interface EnhancementFlowProps {
  historyId: string;
  originalImageUrl: string;
  category: string;
  subCategory?: string;
  derivatives?: string[];
  advice: string;
  adviceCombinations?: any[];
  dynamicStrategies?: any[]; // 🎯 NEW: Pre-computed strategies from Upload
  originalScore: number;
  originalTheme?: number;
  originalTechnical?: number;
  originalAesthetic?: number;
  originalPreservation?: number;
  enhancementMode?: 'auto' | 'subtle' | 'balanced' | 'intense';
  initialRenderMode?: 'faithful' | 'creative'; // 🎯 PLAN A FIX: User's renderMode choice
  initialBananaModel?: 'banana' | 'banana-pro'; // 🍌 User's banana model choice
  initialExplanation?: string; // 🎯 NEW: Initial explanation from post-analysis
  analysisData?: { detected_skin_tone?: string; lighting_conditions?: string }; // 🎨 CRITICAL FIX: Skin tone data
  onComplete: (finalData: any) => void;
  autoStart?: boolean;
  // 🎯 v9.6 PRO TOOLS: Magic Eraser & Aspect Ratio
  removalPoints?: Array<{ x: number; y: number; id: string }>;
  targetAspectRatio?: 'original' | '1:1' | '4:5' | '9:16' | '16:9';
  // 🔬 v12.9.4: Quantum Scores from analyze-image (16 atomic sub-criteria)
  initialQuantumScores?: EvaluationScores | null;
}

export const EnhancementFlow = ({
  historyId,
  originalImageUrl,
  category,
  subCategory,
  derivatives = [],
  advice,
  adviceCombinations,
  dynamicStrategies,
  originalScore,
  originalTheme,
  originalTechnical,
  originalAesthetic,
  originalPreservation,
  enhancementMode: initialEnhancementMode,
  initialRenderMode,
  initialBananaModel,
  initialExplanation,
  analysisData, // 🎨 CRITICAL FIX: Skin tone data from analyze-image
  onComplete,
  autoStart = false,
  // 🎯 v9.6 PRO TOOLS: Magic Eraser & Aspect Ratio
  removalPoints = [],
  targetAspectRatio = 'original',
  // 🔬 v12.9.4: Quantum Scores from analyze-image (16 atomic sub-criteria)
  initialQuantumScores: initialQuantumScoresProp = null
}: EnhancementFlowProps) => {
  // 🔍 DIAGNOSTIC: Log all received props immediately
  console.log('[EnhancementFlow] 🔍 PROPS RECEIVED:', {
    historyId,
    hasOriginalImageUrl: !!originalImageUrl,
    originalImageUrlPreview: originalImageUrl?.substring(0, 50),
    category,
    subCategory,
    hasAdviceCombinations: !!adviceCombinations,
    adviceCombinationsLength: adviceCombinations?.length,
    hasDynamicStrategies: !!dynamicStrategies,
    dynamicStrategiesLength: dynamicStrategies?.length,
    originalScore,
    autoStart
  });

  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const selectedImageRef = useRef<HTMLDivElement>(null);
  const variantsRef = useRef<HTMLDivElement>(null);

  // Early validation of required props
  const hasRequiredProps = historyId && originalImageUrl && category;

  // 🔍 DIAGNOSTIC: Log validation result
  console.log('[EnhancementFlow] 🔍 VALIDATION:', {
    hasRequiredProps,
    historyId: !!historyId,
    originalImageUrl: !!originalImageUrl,
    category: !!category
  });
  
  // Helper function to safely extract score from variant data
  const getVariantScore = (variantData: any): number => {
    if (!variantData) return 0;
    const score = variantData.final_score ?? variantData.score ?? 0;
    return typeof score === 'number' ? score : 0;
  };
  
  const [enhancing, setEnhancing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [enhancedImages, setEnhancedImages] = useState<any[]>([]);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [iterationCount, setIterationCount] = useState(0);
  const [currentScore, setCurrentScore] = useState(originalScore);
  const [currentTheme, setCurrentTheme] = useState(originalTheme);
  const [currentTechnical, setCurrentTechnical] = useState(originalTechnical);
  const [currentAesthetic, setCurrentAesthetic] = useState(originalAesthetic);
  const [currentPreservation, setCurrentPreservation] = useState(originalPreservation);
  const [previousTheme, setPreviousTheme] = useState<number | null>(null);
  const [previousTechnical, setPreviousTechnical] = useState<number | null>(null);
  const [previousAesthetic, setPreviousAesthetic] = useState<number | null>(null);
  const [previousPreservation, setPreviousPreservation] = useState<number | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [iterationScores, setIterationScores] = useState<number[]>([originalScore]);
  const [allGeneratedImages, setAllGeneratedImages] = useState<any[]>([]);
  const [currentAdvice, setCurrentAdvice] = useState(advice);
  const [currentExplanation, setCurrentExplanation] = useState("");
  const [generationProgress, setGenerationProgress] = useState<{ current: number; total: number } | null>(null);
  const [showRegressionDialog, setShowRegressionDialog] = useState(false);
  const [pendingRegressionData, setPendingRegressionData] = useState<any>(null);
  const [lastGeneratedVariants, setLastGeneratedVariants] = useState<any[]>([]);
  const [variantScores, setVariantScores] = useState<Map<number, any>>(new Map());
  const [scoreHistory, setScoreHistory] = useState<ScoreHistory[]>([
    {
      iteration: 0,
      theme: originalTheme || originalScore,
      technical: originalTechnical || originalScore,
      aesthetic: originalAesthetic || originalScore,
      preservation: originalPreservation || originalScore,
      final: originalScore
    }
  ]);
  const [currentIterationFocus, setCurrentIterationFocus] = useState<AdaptiveGoal[] | null>(null);
  const [enhancementDone, setEnhancementDone] = useState(false);
  const [iterationLogs, setIterationLogs] = useState<IterationLog[]>([]);
  const [preservationReducedOnce, setPreservationReducedOnce] = useState(false);
  const [isBreakthroughMode, setIsBreakthroughMode] = useState(false); // 🚀 Track breakthrough mode for scoring
  const [plateauCount, setPlateauCount] = useState(0); // Compteur de stagnation
  const [highChangeBase, setHighChangeBase] = useState(false); // 🚀 Track high-change baseline
  const [baselineScore, setBaselineScore] = useState(originalScore); // 🎯 Baseline score for stability tracking

  // New states for enhancement mode system
  const [enhancementMode, setEnhancementMode] = useState<'intense' | 'balanced' | 'subtle' | null>(() => {
    // 🎯 CRITICAL FIX: Properly handle initial mode
    if (!initialEnhancementMode || initialEnhancementMode === 'auto') {
      return null; // Will trigger mode selection dialog or auto-determination
    }
    // Cast explicitly to valid mode (TypeScript-safe)
    const mode = initialEnhancementMode as 'intense' | 'balanced' | 'subtle';
    console.log('[EnhancementFlow] 🔍 Initial enhancement mode:', mode);
    return mode;
  });
  const [showModeDialog, setShowModeDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successDialogData, setSuccessDialogData] = useState<{ gain: number; summary: string } | null>(null);
  const [autoModeSelected, setAutoModeSelected] = useState(false); // 🎯 PHASE 4: Track si AUTO a été choisi
  
  const [currentStrategies, setCurrentStrategies] = useState<any[]>([]);
  const [generationMessage, setGenerationMessage] = useState<string>(''); // 🎯 NEW: Message from backend during generation
  const [autoModeInfo, setAutoModeInfo] = useState<{ chosenMode?: string; reasoning?: string } | null>(null); // 🎯 NEW: AUTO mode info
  const [activeTab, setActiveTab] = useState<string>("overview"); // 🎯 PHASE 1: Control active tab
  const [newVariantsHighlight, setNewVariantsHighlight] = useState(false); // 🎯 PHASE 1: Highlight new variants
  const [selectedStrategy, setSelectedStrategy] = useState<any>(null); // 🎯 NEW: Option C - Separate state for selected strategy
  const [reinforcementInfo, setReinforcementInfo] = useState<any>(null); // 🎯 NEW: Reinforcement info for N+1 iterations
  const [contextWeights, setContextWeights] = useState<any>(null); // 🎯 NEW: Contextual weights from 2D matrix

  // 🔬 QUANTUM SCORING v2.0 - Refinement tracking
  const [refinedVariants, setRefinedVariants] = useState<Set<number>>(new Set()); // Track which variants have been refined (max 1 time)
  const [isRefining, setIsRefining] = useState(false); // Track if refinement is in progress
  const [lastRefinementResult, setLastRefinementResult] = useState<{
    goal: RefinementGoal;
    diagnosis: string;
    success: boolean;
  } | null>(null);
  // 🔬 v12.9.4: Initialize with quantum scores from props (if available from analyze-image)
  const [initialQuantumScores, setInitialQuantumScores] = useState<EvaluationScores | null>(initialQuantumScoresProp); // Store initial (BEFORE) scores

  // 🎯 PHASE 5: Reinforcement Learning - Track user choices
  // 🎯 PLAN A FIX: Initialize with user's choice from Upload.tsx, fallback to 'faithful'
  const [renderMode, setRenderMode] = useState<'faithful' | 'creative'>(initialRenderMode || 'faithful');
  // 🍌 Banana Model: 'banana' (standard via Replicate) or 'banana-pro' (premium via Google AI Studio)
  const [bananaModel, setBananaModel] = useState<'banana' | 'banana-pro'>(initialBananaModel || 'banana');
  const [userChoices, setUserChoices] = useState<{
    iteration: number;
    variantIndex: number;
    renderMode: 'faithful' | 'creative'; // ✅ Renamed from scoringMode
    intensityMode: 'subtle' | 'balanced' | 'intense';
  }[]>([]);

  // 🎯 v10.0 SINGLE SHOT: 1 itération unique intelligente et ciblée
  // L'algorithme identifie le pire score et génère UNE SEULE variante optimale
  const getMaxIterations = (mode: string): number => {
    return 1; // Single Shot: 1 variante ciblée sur le pire facteur
  };

  const MAX_ITERATIONS = getMaxIterations(enhancementMode || 'balanced');

  // Auto-start enhancement if requested
  useEffect(() => {
    if (autoStart && hasRequiredProps && !enhancing && iterationCount === 0 && enhancedImages.length === 0) {
      // 🎯 CRITICAL FIX: Wait for strategies to be populated before auto-starting
      // This prevents sending empty strategies to backend (race condition fix)
      if (currentStrategies.length === 0) {
        console.log('[EnhancementFlow] ⏳ Waiting for strategies to be populated before auto-start...');
        return; // Exit early - will retry when currentStrategies changes
      }

      // Si mode déjà fourni (subtle/balanced/intense), générer directement
      if (enhancementMode) {
        console.log('[EnhancementFlow] 🚀 Auto-starting with pre-selected mode:', enhancementMode);
        console.log('[EnhancementFlow] 📦 Strategies ready:', currentStrategies.length, 'strategies loaded');
        console.log('[EnhancementFlow] 🔍 Strategy names:', currentStrategies.map((s: any) => s.name || s.strategyName));
        const timer = setTimeout(() => {
          generateEnhancements(enhancementMode);
        }, 100);
        return () => clearTimeout(timer);
      }
      // Pas de mode fourni : afficher le dialog
      else {
        console.log('[EnhancementFlow] ⚠️ No mode provided - showing mode dialog');
        setShowModeDialog(true);
      }
    }
  }, [autoStart, hasRequiredProps, currentStrategies]); // 🎯 CRITICAL: Add currentStrategies as dependency

  // 🔄 PHASE 3: State persistence - Save state (including activeTab) - DEBOUNCED to prevent lag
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
      }, 1000); // Debounce 1s to avoid constant writes

      return () => clearTimeout(debounceTimer);
    }
  }, [iterationCount, enhancedImages, selectedImage, historyId, variantScores, currentScore, activeTab]);

  // 🔄 PHASE 3: State persistence - Restore state on mount (including activeTab)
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

  // Initialize currentStrategies from preloaded dynamicStrategies or fetch them
  useEffect(() => {
    // 🔧 FIX: Debug log pour voir exactement ce que le frontend reçoit
    console.log('📦 [EnhancementFlow] FRONTEND RECEIVED PROPS:', {
      hasAdviceCombinations: !!adviceCombinations,
      adviceCombinationsLength: adviceCombinations?.length || 0,
      hasDynamicStrategies: !!dynamicStrategies,
      dynamicStrategiesLength: dynamicStrategies?.length || 0,
      iterationCount,
      currentStrategiesLength: currentStrategies.length,
      hasRequiredProps,
      historyId
    });

    if (iterationCount === 0 && currentStrategies.length === 0 && hasRequiredProps && historyId) {
      // 🔧 FIX: Récupération agnostique des données (le "filet" robuste)
      const rawStrategies =
        dynamicStrategies ||
        adviceCombinations ||
        [];

      console.log('📦 [EnhancementFlow] Raw strategies source:', {
        source: dynamicStrategies ? 'dynamicStrategies' : adviceCombinations ? 'adviceCombinations' : 'NONE',
        count: rawStrategies.length,
        preview: rawStrategies.slice(0, 2).map((s: any) => ({ name: s.name, hasCoherentPrompt: !!s.coherentPrompt }))
      });

      if (rawStrategies.length > 0) {
        console.log('✅ [EnhancementFlow] Mapping strategies for display:', rawStrategies.length);

        const mappedStrategies = rawStrategies.slice(0, 4).map((s: any, idx: number) => {
          // 🎯 Mapping robuste: Backend → Frontend
          const mapped = {
            strategyIndex: idx + 1,
            // Nom de la stratégie
            name: s.name || s.label || s.title || `Option ${idx + 1}`,
            strategyName: s.name || s.label || s.title || `Option ${idx + 1}`, // backward compat
            // Description pour l'affichage
            improvementApproach: s.description || s.rationale || s.improvementApproach || '',
            // Aspects techniques
            combinedAspects: s.technical_focus || s.combinedAspects || (s.parameters ? Object.keys(s.parameters) : ['général']),
            // 🚨 CRITICAL: Le prompt intelligent de Gemini
            coherentPrompt: s.coherentPrompt || s.description || '',
            // Paramètres (inclut strength_multiplier)
            parameters: {
              ...(s.parameters || {}),
              strength_multiplier: s.parameters?.strength_multiplier || s.strength_multiplier || 1.0,
              technical_focus: s.technical_focus || s.parameters?.technical_focus || []
            }
          };

          // 🔍 Log de diagnostic pour chaque stratégie
          console.log(`📋 [EnhancementFlow] Strategy ${idx + 1} mapped:`, {
            name: mapped.name,
            hasCoherentPrompt: !!mapped.coherentPrompt,
            coherentPromptLength: mapped.coherentPrompt?.length || 0,
            coherentPromptPreview: mapped.coherentPrompt?.substring(0, 100) || 'NONE',
            strengthMultiplier: mapped.parameters?.strength_multiplier
          });

          return mapped;
        });

        setCurrentStrategies(mappedStrategies);
        console.log('✅ [EnhancementFlow] Strategies loaded successfully:', mappedStrategies.length);
      } else {
        console.error('❌ [EnhancementFlow] No strategies found in payload!', {
          adviceCombinations,
          dynamicStrategies
        });
        // Ne pas rester bloqué - les stratégies seront générées par le backend
      }
    }
  }, [iterationCount, hasRequiredProps, historyId, currentStrategies.length, adviceCombinations, dynamicStrategies, category, subCategory, derivatives, enhancementMode, language]);

  /**
   * Détecte un plateau (scores consécutifs sans amélioration significative)
   */
  const detectPlateau = (scores: number[]): boolean => {
    if (scores.length < 4) return false; // Besoin de 4 scores minimum (original + 3 iterations)
    
    const last3 = scores.slice(-3);
    const differences = last3.slice(1).map((score, i) => Math.abs(score - last3[i]));
    
    const allStagnant = differences.every(diff => diff < 0.15); // Seuil de stagnation : 0.15
    
    if (allStagnant) {
      console.log(`[detectPlateau] ⚠️ Plateau détecté - derniers scores:`, last3);
    }
    
    return allStagnant;
  };

  // 🎯 PHASE 4: Handle mode selection avec support scoringMode et bananaModel
  const handleModeSelect = (
    mode: 'intense' | 'balanced' | 'subtle' | 'auto',
    scoring: 'faithful' | 'aesthetic',
    selectedBananaModel?: 'banana' | 'banana-pro'
  ) => {
    console.log('[EnhancementFlow] 🎯 MODE SELECTED:', mode, '| Scoring:', scoring, '| Banana:', selectedBananaModel);

    if (mode === 'auto') {
      console.log('[EnhancementFlow] 🤖 AUTO mode selected - will determine mode based on score');
      setAutoModeSelected(true);
      setEnhancementMode(null); // Will be determined dynamically
    } else {
      console.log('[EnhancementFlow] ✅ MANUAL mode selected:', mode);
      setEnhancementMode(mode);
      setAutoModeSelected(false);
    }

    setRenderMode(scoring);
    // 🍌 Set banana model if provided
    if (selectedBananaModel) {
      setBananaModel(selectedBananaModel);
      console.log('[EnhancementFlow] 🍌 Banana Model set to:', selectedBananaModel);
    }
    setShowModeDialog(false);

    // 🎯 PHASE 7: Analytics - Log initial mode selection
    console.log('[Analytics] Mode initial:', {
      enhancementMode: mode,
      renderMode: scoring,
      bananaModel: selectedBananaModel || 'banana',
      category,
      timestamp: new Date().toISOString()
    });

    // Start enhancement immediately
    setTimeout(() => {
      generateEnhancements(mode);
    }, 100);
  };

  // 🎯 PHASE 5: Analyze user tendency for reinforcement learning
  const analyzeUserTendency = (): 'creative' | 'faithful' => {
    if (userChoices.length === 0) return renderMode === 'creative' ? 'creative' : 'faithful';
    
    const creativeCount = userChoices.filter(c => c.renderMode === 'creative').length;
    const faithfulCount = userChoices.filter(c => c.renderMode === 'faithful').length;
    
    if (creativeCount === faithfulCount) {
      return renderMode === 'creative' ? 'creative' : 'faithful';
    }
    
    return creativeCount > faithfulCount ? 'creative' : 'faithful';
  };

  // Resize helper for faster uploads and faster AI processing
  const blobToResizedBase64 = async (blob: Blob, maxDim = 1280, quality = 0.92): Promise<string> => {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = (e) => reject(e);
      image.src = URL.createObjectURL(blob);
    });

    const { width, height } = img;
    const scale = Math.min(1, maxDim / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    URL.revokeObjectURL(img.src);
    return dataUrl.split(',')[1]; // return pure base64
  };


  // 🤖 AUTO MODE LOGIC: Determine optimal mode based on original score
  const determineAutoMode = (score: number): { mode: 'intense' | 'balanced' | 'subtle'; reasoning: string } => {
    if (score < 6.5) {
      return {
        mode: 'intense',
        reasoning: language === 'fr'
          ? 'Score faible détecté - Transformations audacieuses recommandées pour amélioration significative'
          : 'Low score detected - Bold transformations recommended for significant improvement'
      };
    } else if (score < 7.5) {
      return {
        mode: 'balanced',
        reasoning: language === 'fr'
          ? 'Score moyen détecté - Améliorations équilibrées pour optimisation harmonieuse'
          : 'Average score detected - Balanced improvements for harmonious optimization'
      };
    } else {
      return {
        mode: 'subtle',
        reasoning: language === 'fr'
          ? 'Score élevé détecté - Raffinements subtils suffisent pour excellence'
          : 'High score detected - Subtle refinements sufficient for excellence'
      };
    }
  };

  const generateEnhancements = async (modeOverride?: 'intense' | 'balanced' | 'subtle') => {
    console.log('[generateEnhancements] 🔍 START - modeOverride:', modeOverride, '| enhancementMode state:', enhancementMode, '| autoModeSelected:', autoModeSelected);

    let activeMode = modeOverride || enhancementMode;

    // 🤖 AUTO MODE: Determine optimal mode if auto was selected
    if (!activeMode && autoModeSelected) {
      console.log('[generateEnhancements] 🤖 AUTO MODE: Determining optimal mode based on score:', originalScore);
      const autoDecision = determineAutoMode(originalScore);
      activeMode = autoDecision.mode;

      setEnhancementMode(autoDecision.mode); // Store for UI display
      setAutoModeInfo({
        chosenMode: autoDecision.mode,
        reasoning: autoDecision.reasoning
      });

      console.log('[generateEnhancements] 🤖 AUTO MODE DETERMINED:', autoDecision.mode);
      console.log('[generateEnhancements] 🤖 Reasoning:', autoDecision.reasoning);
    }

    console.log('[generateEnhancements] 🎯 ACTIVE MODE FINAL:', activeMode);

    if (!activeMode) {
      console.error('[EnhancementFlow] ❌ No enhancement mode set - showing dialog');
      setShowModeDialog(true);
      return;
    }

    console.log('[generateEnhancements] ✅ Proceeding with mode:', activeMode, '| renderMode:', renderMode);
    
    // 🎯 PHASE 5: Reinforcement Learning - Analyze user tendency and switch mode if needed
    if (iterationCount > 0) {
      const tendency = analyzeUserTendency();
      const lastTwoChoices = userChoices.slice(-2);
      
      let previousMode = renderMode;

      if (lastTwoChoices.length === 2 && lastTwoChoices.every(c => c.renderMode === 'creative')) {
        if (renderMode !== 'creative') {
          setRenderMode('creative');
          console.log('[Reinforcement] 🎨 Switching to CREATIVE mode based on user preference');
          
          // 🎯 PHASE 7: Analytics - Log mode switch
          console.log('[Analytics] Mode switch:', {
            from: previousMode,
            to: 'aesthetic',
            iteration: iterationCount,
            reason: 'user_tendency',
            timestamp: new Date().toISOString()
          });
          
          toast.info('🎨 Mode créatif détecté - Variantes plus audacieuses à venir');
        }
      } else if (lastTwoChoices.length === 2 && lastTwoChoices.every(c => c.renderMode === 'faithful')) {
        if (renderMode !== 'faithful') {
          setRenderMode('faithful');
          console.log('[Reinforcement] 🛡️ Switching to FAITHFUL mode based on user preference');
          
          // 🎯 PHASE 7: Analytics - Log mode switch
          console.log('[Analytics] Mode switch:', {
            from: previousMode,
            to: 'faithful',
            iteration: iterationCount,
            reason: 'user_tendency',
            timestamp: new Date().toISOString()
          });
          
          toast.info('🛡️ Mode fidèle détecté - Préservation renforcée');
        }
      }
    }
    // Check credits BEFORE starting (get fresh profile data)
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('credits')
        .eq('id', session.user.id)
        .single();
      
      // Check admin status
      const { data: isUserAdmin } = await supabase.rpc('has_role', {
        _user_id: session.user.id,
        _role: 'admin'
      });
      
      const userCreditsAvailable = profile?.credits || 0;
      
      if (!isUserAdmin && userCreditsAvailable < 10) {
        toast.error('Crédits insuffisants: 10 requis pour améliorer.', {
          description: `Vous avez ${userCreditsAvailable} crédit${userCreditsAvailable !== 1 ? 's' : ''}`,
          action: {
            label: 'Recharger mes crédits',
            onClick: () => window.location.href = '/plans'
          }
        });
        return;
      }
    }
    
    setEnhancing(true);
    setCurrentIterationFocus(null); // RESET du focus
    setGenerationMessage(''); // RESET message
    const expectedCount = iterationCount === 0 ? 4 : 2;
    setGenerationProgress({ current: 0, total: expectedCount });
    try {
      const isFirstIteration = iterationCount === 0;

      // ========== GÉNÉRATION DU PROMPT DYNAMIQUE ==========
      let dynamicPrompt = "";
      let adaptiveGoals: AdaptiveGoal[] | null = null;
      let selectedRecipeForAdaptive: any = null; // 🎯 FIX: Declare in outer scope

      if (iterationCount > 0 && scoreHistory.length >= 2) {
        console.log('[AdaptiveSystem] Calculating adaptive goals...', scoreHistory);
        
        const t = translations[language].scores;
        const labels = {
          theme: t.theme,
          technical: t.technical,
          aesthetic: t.aesthetic,
          preservation: t.preservation
        };

        // 🎯 P1-5: Fetch selected_recipe from DB if iterating
        if (historyId) {
          console.log('[EnhancementFlow] 📦 Fetching selected_recipe for adaptive iteration');
          const { data: recipeData } = await supabase
            .from('history')
            .select('selected_recipe')
            .eq('id', historyId)
            .maybeSingle();
          
          if (recipeData?.selected_recipe) {
            selectedRecipeForAdaptive = recipeData.selected_recipe;
            console.log('[EnhancementFlow] 📦 Using selected recipe:', selectedRecipeForAdaptive);
          }
        }

        // Valider que scoreHistory contient des scores valides
        const validatedHistory = scoreHistory.map(entry => ({
          ...entry,
          theme: typeof entry.theme === 'number' && !isNaN(entry.theme) ? entry.theme : 0,
          technical: typeof entry.technical === 'number' && !isNaN(entry.technical) ? entry.technical : 0,
          aesthetic: typeof entry.aesthetic === 'number' && !isNaN(entry.aesthetic) ? entry.aesthetic : 0,
          preservation: typeof entry.preservation === 'number' && !isNaN(entry.preservation) ? entry.preservation : 0,
          final: typeof entry.final === 'number' && !isNaN(entry.final) ? entry.final : 0
        }));

        // 🎯 P1-5: Pass context and selectedRecipe for dynamic weight adjustment
        const contextInfo = category && subCategory ? { category, subCategory, derivative: derivatives?.[0] } : undefined;

        adaptiveGoals = [
          calculateAdaptiveGoal(validatedHistory, 'theme', labels, contextInfo, selectedRecipeForAdaptive, contextWeights),
          calculateAdaptiveGoal(validatedHistory, 'technical', labels, contextInfo, selectedRecipeForAdaptive, contextWeights),
          calculateAdaptiveGoal(validatedHistory, 'aesthetic', labels, contextInfo, selectedRecipeForAdaptive, contextWeights),
          calculateAdaptiveGoal(validatedHistory, 'preservation', labels, contextInfo, selectedRecipeForAdaptive, contextWeights)
        ];

        // ========== SOLUTION 3 : Détection conditions ==========
        let shouldReducePreservation = false;
        
        const currentPreservation = validatedHistory[validatedHistory.length - 1].preservation;
        const currentThemeVal = validatedHistory[validatedHistory.length - 1].theme;
        const currentTechnicalVal = validatedHistory[validatedHistory.length - 1].technical;
        const currentAestheticVal = validatedHistory[validatedHistory.length - 1].aesthetic;
        
        const lowScoreCriteria = [
          currentThemeVal < 7.5,
          currentTechnicalVal < 7.5,
          currentAestheticVal < 7.5
        ].filter(Boolean).length;
        
        if (!preservationReducedOnce && currentPreservation > 9.0 && lowScoreCriteria >= 2) {
          shouldReducePreservation = true;
          setPreservationReducedOnce(true);
          console.log('[Solution 3] Réduction Préservation activée', {
            preservation: currentPreservation,
            lowScoreCriteria,
            theme: currentThemeVal,
            technical: currentTechnicalVal,
            aesthetic: currentAestheticVal
          });
        }

        // 🚀 Détection du MODE PERCÉE (Breakthrough Mode)
        const breakthroughGoals = adaptiveGoals.filter(g => g.isBreakthroughMode === true);
        const breakthroughModeDetected = breakthroughGoals.length > 0;
        
        // Déterminer le niveau maximal de percée
        const breakthroughLevels = breakthroughGoals.map(g => g.breakthroughLevel).filter(Boolean);
        const breakthroughLevel = breakthroughLevels.includes('intense') ? 'intense' 
          : breakthroughLevels.includes('medium') ? 'medium' 
          : breakthroughLevels.includes('soft') ? 'soft' 
          : null;
        
        setIsBreakthroughMode(breakthroughModeDetected); // Store for analyze-image call
        
        if (breakthroughModeDetected && breakthroughLevel) {
          console.log(`[🚀 BREAKTHROUGH MODE ${breakthroughLevel.toUpperCase()}] Stagnation détectée - Activation prompts créatifs`);
        }

        // Détection mode recovery
        const isRecoveryMode = adaptiveGoals.some(g => g.isRecoveryMode === true);

        dynamicPrompt = generateDynamicPrompt(
          adaptiveGoals, 
          language,
          shouldReducePreservation,
          preservationReducedOnce
        );
        console.log('[AdaptiveSystem] Dynamic prompt:', dynamicPrompt);

        // Stocker pour affichage UI (uniquement critical + high) + flags pour analyze-image
        setCurrentIterationFocus(
          adaptiveGoals.filter(g => g.priority === 'critical' || g.priority === 'high')
        );
      }
      
      let imageBase64: string;
      const toBase64FromUrl = async (url: string) => {
        const response = await fetch(url);
        const blob = await response.blob();
        // Resize to speed up uploads + inference
        return await blobToResizedBase64(blob, 1280, 0.9);
      };
      if (selectedImage) {
        if (selectedImage.startsWith('data:')) {
          imageBase64 = selectedImage.split(',')[1];
        } else if (selectedImage.startsWith('http')) {
          imageBase64 = await toBase64FromUrl(selectedImage);
        } else {
          imageBase64 = selectedImage;
        }
      } else {
        if (originalImageUrl.startsWith('data:')) {
          imageBase64 = originalImageUrl.split(',')[1];
        } else if (originalImageUrl.startsWith('http')) {
          imageBase64 = await toBase64FromUrl(originalImageUrl);
        } else {
          imageBase64 = originalImageUrl;
        }
      }

      // ✅ CRITICAL FIX: SKIP prepare-variant-strategies to avoid CPU timeout
      // Backend will use fast fallback strategies (Background/Composition, Lighting/Contrast, etc.)
      // This eliminates the 10+ second Gemini call that was causing CPU_TIME_EXCEEDED
      if (isFirstIteration && currentStrategies.length !== 4 && historyId) {
        console.log('[EnhancementFlow] 🚀 Skipping prepare-variant-strategies (CPU timeout fix) - backend will use fallback strategies');
        // Don't set precomputedStrategies - let backend use fast fallback
      }

      const { data: { session } } = await supabase.auth.getSession();

      // 🎯 SSE MODE: Maintain connection open during entire generation
      // ✅ CRITICAL FIX: Switched to SSE to prevent premature termination
      const USE_ASYNC_MODE = false; // CHANGED: Now using SSE stream

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/enhance-image`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session?.access_token}`,
          },
            body: JSON.stringify({
              imageBase64,
              category,
              subCategory,
              derivatives: derivatives || [],
              advice: currentAdvice,
              explanation: currentExplanation,
              lastScores: {
                theme: currentTheme,
                technical: currentTechnical,
                aesthetic: currentAesthetic,
                preservation: currentPreservation,
                final: currentScore
              },
              originalScore, // 🎯 NEW: Pass original score for intelligent fallback (originalScore + 0.5)
              dynamicPrompt,
              isFirstIteration, // 🎯 CRITICAL: Tell backend iteration count for variant count (4 vs 2)
              selectedModel,
              historyId,
              language,
              enhancementMode: activeMode,
              renderMode: renderMode === 'creative' ? 'creative' : 'faithful', // ✅ Renamed from scoringMode
              asyncMode: USE_ASYNC_MODE,
              // 🎯 NEW: Pass adaptive goals and breakthrough mode to backend
              adaptiveGoals: adaptiveGoals || null,
              isBreakthroughMode: isBreakthroughMode || false,
              // 🎨 CRITICAL: Always pass strategies for display (not just first iteration)
              precomputedStrategies: currentStrategies.length > 0 ? currentStrategies : undefined,
              // 🎨 NEW: Pass selected recipe for iteration N+1 continuity
              selectedRecipe: selectedRecipeForAdaptive || null,
              // 🎨 CRITICAL FIX: Pass skin tone data for protection
              analysisData: analysisData || null,
              // 🍌 Banana Model: 'banana' (Replicate) or 'banana-pro' (Google AI Studio)
              bananaModel: bananaModel || 'banana',
              // 🎯 v9.6 PRO TOOLS: Magic Eraser & Aspect Ratio
              removalPoints: removalPoints || [],
              targetAspectRatio: targetAspectRatio || 'original'
            })
        }
      );

      // 🚨 CRITICAL DIAGNOSTIC: Log EXACTLY what we're sending to backend
      console.log('[EnhancementFlow] 🚨 CRITICAL - Sending strategies to backend:', {
        count: currentStrategies.length,
        names: currentStrategies.map((s: any) => s.name || s.strategyName),
        mode: activeMode,
        renderMode: renderMode === 'creative' ? 'creative' : 'faithful',
        bananaModel: bananaModel || 'banana'
      });

      // 🔍 DETAILED DIAGNOSTIC: Log each strategy individually
      currentStrategies.forEach((s: any, idx: number) => {
        console.log(`[EnhancementFlow] 📋 Strategy ${idx + 1} details:`, {
          name: s.name || s.strategyName,
          hasCoherentPrompt: !!s.coherentPrompt,
          coherentPromptLength: s.coherentPrompt?.length || 0,
          coherentPromptPreview: s.coherentPrompt?.substring(0, 100) || 'NOT FOUND',
          hasParameters: !!s.parameters,
          parametersKeys: s.parameters ? Object.keys(s.parameters) : [],
          hasStrengthMultiplier: !!s.parameters?.strength_multiplier,
          strengthValue: s.parameters?.strength_multiplier
        });
      });

      // 🚨 SAFETY CHECK: Warn if sending empty or invalid strategies
      if (currentStrategies.length === 0) {
        console.error('[EnhancementFlow] 🚨 CRITICAL ERROR: Sending EMPTY strategies array to backend!');
        console.error('[EnhancementFlow] 🚨 This will cause backend to use fallback strategies instead of Gemini recipes!');
      }

      const strategiesWithoutCoherentPrompt = currentStrategies.filter((s: any) => !s.coherentPrompt);
      if (strategiesWithoutCoherentPrompt.length > 0) {
        console.warn('[EnhancementFlow] ⚠️ WARNING:', strategiesWithoutCoherentPrompt.length, 'strategies missing coherentPrompt');
        console.warn('[EnhancementFlow] ⚠️ These will use fallback prompt generation instead of Gemini observations');
      }

      if (!response.ok) {
        // Check for credit errors (402 Payment Required)
        if (response.status === 402) {
          const errorData = await response.json().catch(() => null);
          const errorMsg = errorData?.error || 'Crédits insuffisants: 10 requis pour améliorer.';
          toast.error(errorMsg, {
            description: 'Rechargez vos crédits pour continuer',
            action: {
              label: 'Recharger',
              onClick: () => window.location.href = '/plans'
            }
          });
          setEnhancing(false);
          return;
        }
        throw new Error('Enhancement request failed');
      }

      // 🎯 ASYNC MODE: Poll for results instead of reading SSE stream
      if (USE_ASYNC_MODE) {
        const asyncData = await response.json();
        console.log('[EnhancementFlow] ✅ Async mode response:', asyncData);

        if (!asyncData.success || !asyncData.historyId) {
          throw new Error('Invalid async response');
        }

        // 🚀 NEW: Trigger image generation for each variant
        console.log('[EnhancementFlow] 🚀 Triggering variant generation...');
        const variantCount = isFirstIteration ? 4 : 2;
        setGenerationProgress({ current: 0, total: variantCount });

        // 🎯 CRITICAL FIX: Generate correct number of variants (4 for iteration 0, 2 for N+1)
        console.log(`[EnhancementFlow] 🔢 Generating ${variantCount} variants (iteration ${iterationCount})`);
        for (let variantIndex = 0; variantIndex < variantCount; variantIndex++) {
          try {
            console.log(`[EnhancementFlow] Generating variant ${variantIndex + 1}/${variantCount}...`);

            const variantResponse = await supabase.functions.invoke('generate-single-variant', {
              body: {
                historyId: asyncData.historyId,
                variantIndex,
                imageBase64,
                category,
                subCategory,
                derivatives: derivatives || [],
                advice: currentAdvice,
                enhancementMode: activeMode,
                language
              }
            });

            if (variantResponse.error) {
              console.error(`[EnhancementFlow] Variant ${variantIndex + 1} error:`, variantResponse.error);
            } else {
              console.log(`[EnhancementFlow] ✅ Variant ${variantIndex + 1}/${variantCount} generated`);
              setGenerationProgress({ current: variantIndex + 1, total: variantCount });
            }

            // Wait 10s between generations to avoid rate limits
            if (variantIndex < variantCount - 1) {
              console.log(`[EnhancementFlow] Waiting 10s before next variant (${variantIndex + 2}/${variantCount})...`);
              await new Promise(resolve => setTimeout(resolve, 10000));
            }
          } catch (err) {
            console.error(`[EnhancementFlow] Failed to generate variant ${variantIndex + 1}:`, err);
            // Continue to next variant even if one fails
          }
        }

        console.log(`[EnhancementFlow] ✅ All ${variantCount} variants generated, fetching results from DB`);
        setGenerationProgress({ current: variantCount, total: variantCount });

        // Fetch the generated variants from DB
        try {
          const { data: historyData, error: historyError } = await supabase
            .from('history')
            .select('improved_images, chosen_improved_url')
            .eq('id', asyncData.historyId)
            .single();

          if (historyError) {
            console.error('[EnhancementFlow] Failed to fetch results:', historyError);
            throw new Error('Failed to fetch generated images');
          }

          // Extract URLs from improved_images JSONB array
          const improvedImages = historyData.improved_images || [];
          const variants = Array.isArray(improvedImages)
            ? improvedImages.filter(img => img && img.url).map(img => img.url)
            : [];

          console.log('[EnhancementFlow] ✅ Retrieved', variants.length, 'variants from DB');

          if (variants.length === 0) {
            throw new Error('No variants were generated');
          }

          // Update state with all variants
          setVariants(variants as string[]);
          setEnhancing(false);
          setGenerationProgress(null);

          toast.success(language === 'fr' ? 'Images générées!' : 'Images generated!');

        } catch (err) {
          console.error('[EnhancementFlow] Error fetching results:', err);
          setEnhancing(false);
          setGenerationProgress(null);
          toast.error(language === 'fr' ? 'Erreur lors de la récupération des images' : 'Error fetching images');
        }

        return; // Exit early - we're done
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      
      if (!reader) throw new Error('No response stream');

      // ✅ WATCHDOG TIMER to detect absence of SSE messages
      let watchdogTimer: NodeJS.Timeout | null = null;
      const WATCHDOG_TIMEOUT = 75000; // 75s
      
      // ✅ STALLED-PROGRESS WATCHDOG: detect if current=0 persists
      let stalledProgressTimer: NodeJS.Timeout | null = null;
      let zeroProgressCount = 0;
      let lastProgressCurrent = -1;
      const STALLED_TIMEOUT = 120000; // 🎯 FIX: 120s (extended from 60s to avoid premature interruption)
      
      const resetWatchdog = () => {
        if (watchdogTimer) clearTimeout(watchdogTimer);
        watchdogTimer = setTimeout(() => {
          console.error("[Watchdog] No SSE messages received for 75s, interrupting...");
          reader.cancel();
          setEnhancing(false);
          setGenerationProgress(null);
          toast.error(language === 'fr' 
            ? "La génération a pris trop de temps. Veuillez réessayer." 
            : "Generation took too long. Please try again.", {
            action: {
              label: language === 'fr' ? 'Réessayer' : 'Retry',
              onClick: () => generateEnhancements()
            }
          });
        }, WATCHDOG_TIMEOUT);
      };
      
      const resetStalledWatchdog = () => {
        if (stalledProgressTimer) clearTimeout(stalledProgressTimer);
        stalledProgressTimer = setTimeout(() => {
          console.error("[Stalled Watchdog] Progress stuck at 0 for 120s, interrupting...");
          reader.cancel();
          setEnhancing(false);
          setGenerationProgress(null);
          toast.error(language === 'fr' 
            ? "La génération semble bloquée. Veuillez réessayer." 
            : "Generation appears stuck. Please try again.", {
            action: {
              label: language === 'fr' ? 'Réessayer' : 'Retry',
              onClick: () => generateEnhancements()
            }
          });
        }, STALLED_TIMEOUT);
      };
      
      resetWatchdog();
      resetStalledWatchdog();

      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          if (watchdogTimer) clearTimeout(watchdogTimer);
          if (stalledProgressTimer) clearTimeout(stalledProgressTimer);
          break;
        }

        resetWatchdog(); // Reset watchdog on each message received

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));

            // 🎯 NEW SSE EVENTS from enhance-image (v8.0.10 FRONTEND SYNC)
            if (data.type === 'status') {
              // Initial status message
              console.log('[SSE] Status:', data.message);
              setGenerationMessage(data.message);
            } else if (data.type === 'variant_start') {
              // 🎯 v8.0.10: Pre-announcement of variant (name, description before image)
              console.log(`[SSE] 🚀 Variant ${data.index + 1} starting:`, data.name);
              // Show variant name/description during loading
              const variantLabel = data.name || data.description || `Variante ${data.index + 1}`;
              setGenerationMessage(language === 'fr'
                ? `⏳ ${variantLabel} en cours...`
                : `⏳ ${variantLabel} in progress...`);
              // Update progress (variant is starting)
              setGenerationProgress({
                current: data.index,
                total: 4
              });
            } else if (data.type === 'variant') {
              // 🎯 v8.0.10 CRITICAL FIX: Accumulate images as they arrive (don't wait for complete)
              console.log(`[SSE] ✅ Variant ${(data.variantIndex ?? data.index) + 1} completed:`, data.url);

              const variantIndex = data.variantIndex ?? data.index ?? 0;
              const variantTotal = data.total || 4;

              // 1. ACCUMULATE IMAGE (without overwriting existing ones)
              if (data.url) {
                setEnhancedImages(prev => {
                  // Check for duplicates by URL or index
                  if (prev.some(img => img.url === data.url)) {
                    console.log(`[SSE] ⚠️ Duplicate variant ${variantIndex + 1} skipped`);
                    return prev;
                  }
                  const newImage = {
                    url: data.url,
                    prompt: data.prompt || '',
                    scores: data.scores || null,
                    settings: data.settings || {},
                    index: variantIndex,
                    // Map additional fields for compatibility
                    recipeId: data.recipeId || `variant-${variantIndex}`,
                  };
                  console.log(`[SSE] 📸 Image ${variantIndex + 1} added to state (total: ${prev.length + 1})`);
                  return [...prev, newImage];
                });

                // Also add to allGeneratedImages for history
                setAllGeneratedImages(prev => [...prev, {
                  url: data.url,
                  scores: data.scores,
                  index: variantIndex
                }]);
              }

              // 2. Update progress bar
              setGenerationProgress({
                current: variantIndex + 1,
                total: variantTotal
              });

              // 3. Update message
              setGenerationMessage(language === 'fr'
                ? `✅ Variante ${variantIndex + 1}/${variantTotal} générée`
                : `✅ Variant ${variantIndex + 1}/${variantTotal} generated`);
            } else if (data.type === 'variant_error') {
              // Variant generation failed but continue
              console.error(`[SSE] Variant ${data.index + 1} error:`, data.error);
              toast.warning(`Variant ${data.index + 1} failed: ${data.error}`);
            } else if (data.type === 'strategies') {
              // 🎯 Handle early "strategies" event (before images start)
              if (Array.isArray(data.strategies) && data.strategies.length > 0) {
                // Only set if we don't already have strategies (prevent overwrite)
                if (currentStrategies.length === 0) {
                  setCurrentStrategies(data.strategies);
                  console.log('[SSE] Received strategies event (early):', data.strategies.length);
                }
              }
            } else if (data.type === 'heartbeat') {
              // 💓 v6.3.1 HEARTBEAT: Backend sends keepalive during long operations
              // This prevents the 75s watchdog from firing
              console.log(`[SSE] 💓 Heartbeat received (variant ${data.variant})`);
              // Update message to show generation is still in progress
              if (data.message) {
                setGenerationMessage(data.message);
              }
              // Note: watchdog is reset by resetWatchdog() call at top of message loop
            } else if (data.type === 'progress') {
              setGenerationProgress({ current: data.current, total: data.total });

              // ✅ SHOW MESSAGE from backend
              if (data.message) {
                setGenerationMessage(data.message);
                console.log("[SSE] Backend message:", data.message);
              }

              // Progress advancing, reset counters
              if (data.current > 0) {
                zeroProgressCount = 0;
                if (stalledProgressTimer) clearTimeout(stalledProgressTimer);
              }
              lastProgressCurrent = data.current;
            } else if (data.type === 'error') {
              // ✅ HANDLE STRUCTURED ERROR EVENTS
              console.error("[SSE] Error received:", data.code, data.error);
              
              if (watchdogTimer) clearTimeout(watchdogTimer);
              if (stalledProgressTimer) clearTimeout(stalledProgressTimer);
              setEnhancing(false);
              setGenerationProgress(null);
              setCurrentIterationFocus(null);
              
              let errorMessage = data.error;
              if (data.code === 'NO_IMAGE_RETURNED' || data.code === 'NO_IMAGE_RETURNED_TIMEOUT') {
                errorMessage = language === 'fr' 
                  ? "Impossible de générer des images pour le moment. Veuillez réessayer." 
                  : "Unable to generate images at this time. Please try again.";
              } else if (data.code === 'IMAGE_SAFETY_BLOCKED') {
                errorMessage = language === 'fr' 
                  ? "La génération a été bloquée pour des raisons de sécurité. Veuillez réessayer avec une autre image." 
                  : "Generation was blocked for safety reasons. Please try again with a different image.";
              } else if (data.code === 'RATE_LIMIT') {
                errorMessage = language === 'fr' 
                  ? "Trop de requêtes. Veuillez patienter quelques instants." 
                  : "Too many requests. Please wait a moment.";
              } else if (data.code === 'PAYMENT_REQUIRED') {
                errorMessage = language === 'fr' 
                  ? "Crédits insuffisants. Veuillez recharger votre compte." 
                  : "Insufficient credits. Please top up your account.";
              }
              
              toast.error(errorMessage, {
                action: (data.code === 'NO_IMAGE_RETURNED' || data.code === 'NO_IMAGE_RETURNED_TIMEOUT') ? {
                  label: language === 'fr' ? 'Réessayer' : 'Retry',
                  onClick: () => generateEnhancements()
                } : undefined
              });
              
              return; // Stop SSE processing
            } else if (data.type === 'complete') {
              // 🎯 v8.0.10 FRONTEND SYNC: Images are already accumulated via 'variant' events
              console.log('[SSE] ✅ Complete event received:', {
                success: data.success,
                totalVariants: data.totalVariants,
                renderMode: data.renderMode,
                intensityMode: data.intensityMode
              });

              // Clear timers
              if (watchdogTimer) clearTimeout(watchdogTimer);
              if (stalledProgressTimer) clearTimeout(stalledProgressTimer);

              // 🎯 ÉTAPE B: Gérer early convergence
              if (data.context?.converged === true) {
                console.log('[EnhancementFlow] 🎯 Early convergence détectée:', data.context.reason);
                setEnhancing(false);
                setGenerationProgress(null);

                toast.success(language === 'fr'
                  ? 'Convergence atteinte : tous les objectifs sont optimaux !'
                  : 'Convergence reached: all goals are optimal!', {
                  description: data.context.message || 'Les scores sont stables dans les zones optimales.',
                  duration: 5000
                });

                setEnhancementDone(true);
                return;
              }

              // 🎯 v8.0.10: Images are already in state via 'variant' events
              // We use a ref to get current state inside the callback
              // For backward compatibility, if data.images exists, merge them
              let tempImages = data.images || data.enhancedImages || [];

              if (tempImages.length > 0) {
                console.log('[SSE] 📥 Backend sent images in complete event (backward compat):', tempImages.length);
                // Transform if needed
                if (typeof tempImages[0] === 'string') {
                  tempImages = tempImages.map((url: string, idx: number) => ({ url, index: idx }));
                }
                // Merge with existing images (avoid duplicates)
                setEnhancedImages(prev => {
                  const existingUrls = new Set(prev.map(img => img.url));
                  const newImages = tempImages.filter((img: any) => !existingUrls.has(img.url));
                  if (newImages.length > 0) {
                    console.log(`[SSE] 📥 Adding ${newImages.length} new images from complete event`);
                    return [...prev, ...newImages];
                  }
                  return prev;
                });
              } else {
                // 🎯 v8.0.10: No images in complete = NORMAL (they came via 'variant' events)
                console.log('[SSE] ✅ No images in complete event (expected - images already received via variant events)');
              }
              
              // 🎯 CRITICAL FIX: Always use strategies from backend SSE (they are the real ones from Llama 3.2)
              if (data.strategies && data.strategies.length > 0) {
                console.log('[EnhancementFlow] ✅ Received REAL strategies from backend, count:', data.strategies.length);
                console.log('[EnhancementFlow] 🔍 Raw strategies data:', JSON.stringify(data.strategies, null, 2));

                // 🎯 CRITICAL: Transform backend strategy format to frontend format
                const mappedStrategies = data.strategies.map((s: any, idx: number) => {
                  const mapped = {
                    strategyIndex: s.strategyIndex || idx,
                    // Priority: label > name > strategyName
                    name: s.label || s.name || s.strategyName || `Recette ${idx + 1}`,
                    // Priority: description > improvementApproach > primaryFocus
                    approach: s.description || s.improvementApproach || s.primaryFocus || s.focus || '⚠️ Stratégie en cours d\'analyse',
                    // 🎯 CRITICAL FIX: Preserve original "description" field for enhance-image roundtrip
                    description: s.description || s.improvementApproach || s.rationale || 'Amélioration personnalisée',
                    aspects: s.primaryFocus ? [s.primaryFocus] : (s.focus ? [s.focus] : (s.aspect ? [s.aspect] : ['général'])),
                    recipeId: s.recipeId,
                    parameters: s.parameters || null
                  };

                  console.log(`[EnhancementFlow] 🎨 Mapped recipe ${idx + 1}:`, {
                    name: mapped.name,
                    approachPreview: mapped.approach.substring(0, 50) + '...'
                  });

                  return mapped;
                });

                console.log('[EnhancementFlow] ✅ All recipes mapped successfully');
                setCurrentStrategies(mappedStrategies);
              } else {
                console.warn('[EnhancementFlow] ⚠️ No strategies in complete event, keeping existing ones');
              }
              
              // 🎯 NEW: Handle reinforcementInfo from N+1 iterations
              if (data.reinforcementInfo) {
                console.log('[EnhancementFlow] Received reinforcementInfo:', data.reinforcementInfo);
                setReinforcementInfo(data.reinforcementInfo);
              }
              
              // 🎯 v8.0.10: Always switch to Combis tab (images came via variant events)
              console.log('[EnhancementFlow] 🎯 Auto-switching to "Combis" tab');
              setActiveTab('combis');

              // 🎯 v8.0.10: Extract scores from accumulated images via setEnhancedImages callback
              // This lets us access the current state to process scores
              setEnhancedImages(currentImages => {
                const imagesToProcess = tempImages.length > 0 ? tempImages : currentImages;

                if (imagesToProcess.length === 0) {
                  console.warn('[EnhancementFlow] ⚠️ No images to process scores');
                  return currentImages; // Keep state unchanged
                }

                // Vérifier si les scores sont déjà inclus
                const hasPreCalculatedScores = imagesToProcess.length > 0 &&
                  imagesToProcess[0]?.scores &&
                  imagesToProcess[0]?.scores?.final_score !== null &&
                  imagesToProcess[0]?.scores?.final_score !== undefined &&
                  typeof imagesToProcess[0]?.scores?.final_score === 'number';

                console.log('[EnhancementFlow] Pre-calculated scores check:', {
                  source: tempImages.length > 0 ? 'complete event' : 'variant events',
                  imageCount: imagesToProcess.length,
                  hasScores: hasPreCalculatedScores
                });

                if (hasPreCalculatedScores) {
                  console.log('[EnhancementFlow] ✅ Scores found, extracting...');

                  // 🆕 EXTRACTION DES SCORES PRÉ-CALCULÉS
                  const scoreMap = new Map<number, any>();
                  imagesToProcess.forEach((img: any, idx: number) => {
                    if (img.scores) {
                      scoreMap.set(idx, img.scores);
                      console.log(`[EnhancementFlow] 📊 Score extracted for variant ${idx}: ${img.scores.final_score?.toFixed(1)}`);
                    }
                  });
                  setVariantScores(scoreMap);

                  // Validation immédiate
                  const allScores = imagesToProcess.map((img: any) => {
                    const finalScore = img.scores?.final_score ?? img.scores?.score ?? 0;
                    return typeof finalScore === 'number' ? finalScore : 0;
                  });
                  const bestScore = Math.max(...allScores);

                  console.log('[EnhancementFlow] ✅ Scores summary:', {
                    variantCount: imagesToProcess.length,
                    bestScore: bestScore.toFixed(1),
                    currentScore: currentScore?.toFixed(1),
                    hasImprovement: bestScore > currentScore
                  });

                  // 🎯 Check for no significant improvement
                  if (bestScore < currentScore + 0.10) {
                    console.log('[EnhancementFlow] No significant improvement detected (< +0.10)');
                    setPendingRegressionData({
                      type: 'no_improvement_initial',
                      bestScore,
                      allVariants: imagesToProcess,
                      variantScores: scoreMap,
                      previousScore: currentScore
                    });
                    setShowRegressionDialog(true);
                    setEnhancing(false);
                  } else {
                    toast.success(language === 'fr'
                      ? `✅ ${imagesToProcess.length} variantes générées !`
                      : `✅ ${imagesToProcess.length} variants generated!`);
                  }
                } else {
                  console.log('[EnhancementFlow] ⚠️ No pre-calculated scores, UI will use image.scores directly');
                }

                // Return unchanged if tempImages was empty (we just processed, no merge needed)
                return tempImages.length > 0 ? imagesToProcess : currentImages;
              });

              // Skip the old score processing block - handled above
              const skipOldScoreProcessing = true;
              if (skipOldScoreProcessing) {
                // Finalize generation - but DON'T set enhancementDone!
                // 🎨 v8.0.11: enhancementDone should ONLY be set when user validates
                // or auto-stop triggers, NOT after initial generation completes
                setEnhancing(false);
                setGenerationProgress(null);
                setGenerationMessage(language === 'fr' ? '✅ Génération terminée !' : '✅ Generation complete!');
                // ❌ REMOVED: setEnhancementDone(true); - This was causing page to unmount!
                console.log('[EnhancementFlow] ✅ Generation complete, variants ready for selection');
              } else if (false) {
                // FALLBACK : Si les scores ne sont pas inclus (ancienne méthode)
                console.log('[EnhancementFlow] ⚠️ Scores not included or invalid, calculating asynchronously...', {
                  hasImages: tempImages.length > 0,
                  firstImageScores: tempImages[0]?.scores,
                  scoresAreNull: tempImages[0]?.scores === null,
                  finalScore: tempImages[0]?.scores?.final_score
                });
                
                if (tempImages.length > 0) {
                  try {
                    // Get original image base64 for comparative preservation
                    let originalImageBase64: string;
                    if (originalImageUrl.startsWith('data:')) {
                      originalImageBase64 = originalImageUrl.split(',')[1];
                    } else if (originalImageUrl.startsWith('http')) {
                      originalImageBase64 = await toBase64FromUrl(originalImageUrl);
                    } else {
                      originalImageBase64 = originalImageUrl;
                    }

                    // Analyser rapidement toutes les variantes avec l'image originale pour la préservation
                    const scorePromises = tempImages.map(async (img: any, idx: number) => {
                      try {
                        const imageBase64 = img.url.startsWith('data:') 
                          ? img.url.split(',')[1]
                          : await toBase64FromUrl(img.url);
                        
                        // Récupérer les flags depuis adaptiveGoals
                        const breakthroughGoals = adaptiveGoals?.filter(g => g.isBreakthroughMode === true) || [];
                        const breakthroughLevels = breakthroughGoals.map(g => g.breakthroughLevel).filter(Boolean);
                        const breakthroughLevel = breakthroughLevels.includes('intense') ? 'intense' 
                          : breakthroughLevels.includes('medium') ? 'medium' 
                          : breakthroughLevels.includes('soft') ? 'soft' 
                          : null;
                        const isRecoveryMode = adaptiveGoals?.some(g => g.isRecoveryMode === true) || false;
                        
                         const { data: analysisData, error: analysisError } = await supabase.functions.invoke('analyze-image', {
                           body: {
                             imageBase64,
                             originalImageBase64, // NOUVEAU: passer l'image originale pour comparaison
                             category,
                             subCategory,
                             derivatives: derivatives || [],
                             language,
                             isRecoveryMode, // 🔥 Mode recovery
                             isBreakthroughMode, // 🚀 Mode breakthrough
                             breakthroughLevel, // 🎯 Niveau de percée (soft/medium/hard)
                             renderMode: renderMode === 'creative' ? 'creative' : 'faithful'
                           }
                         });
                         
                         if (analysisError) {
                           const err: any = new Error(analysisError.message || 'Request failed');
                           err.status = (analysisError as any).status ?? (analysisError as any).code ?? undefined;
                           throw err;
                         }
                         if (analysisData && (analysisData as any).ok === false) {
                           const err: any = new Error((analysisData as any).message || 'Analysis failed');
                           err.status = (analysisData as any).status || (analysisData as any).code || undefined;
                           throw err;
                         }
                        const finalScore = analysisData?.final_score ?? analysisData?.score ?? 0;

                        // Extract contextWeights from first analysis
                        if (idx === 0 && analysisData && analysisData.contextualWeights && !contextWeights) {
                          setContextWeights(analysisData.contextualWeights);
                          console.log("✅ Contextual weights extracted from variant analysis:", analysisData.contextualWeights);
                        }

                        return {
                          idx,
                          score: typeof finalScore === 'number' ? finalScore : 0,
                          scores: analysisData
                        };
                      } catch (error) {
                        console.error('[EnhancementFlow] Error analyzing variant:', error);
                        return { idx, score: 0, scores: null };
                      }
                    });
                    
                    const allResults = await Promise.all(scorePromises);
                    const allScores = allResults.map(r => r.score);
                    const bestScore = Math.max(...allScores);
                    
                    // Stocker les scores de chaque variante
                    const scoreMap = new Map(allResults.map(r => [r.idx, r.scores]));
                    setVariantScores(scoreMap);
                    
                    console.log('[EnhancementFlow] Validation results:', {
                      currentScore,
                      allScores,
                      bestScore,
                      hasImprovement: bestScore > currentScore
                    });
                    
                    // Si AUCUNE variante n'améliore le score de manière significative → afficher le dialog de choix
                    if (bestScore < currentScore + 0.10) {
                      console.log('[EnhancementFlow] No significant improvement detected (< +0.10), showing choice dialog...');
                      
                      // Préparer les données pour le dialog
                      setPendingRegressionData({
                        type: 'no_improvement_initial',
                        bestScore,
                        allVariants: tempImages,
                        variantScores: scoreMap,
                        previousScore: currentScore
                      });
                      
                      setShowRegressionDialog(true);
                      setEnhancing(false);
                      return;
                    } else {
                      toast.success(t('enhancement.generating').replace('...', ` ${tempImages.length}!`));
                    }
                  } catch (validationError) {
                    console.error('[EnhancementFlow] Validation error:', validationError);
                    // En cas d'erreur de validation, on affiche quand même les images
                    toast.success(t('enhancement.generating').replace('...', ` ${tempImages.length}!`));
                  }
                } else {
                  toast.success(t('enhancement.generating').replace('...', ` ${tempImages.length}!`));
                }
              }
            }
          }
        }
      }
      
      if (watchdogTimer) clearTimeout(watchdogTimer);
    } catch (error: any) {
      console.error('Enhancement error:', error);
      
      // Handle network/fetch errors that might indicate credit issues
      if (error.message?.includes('402') || error.message?.includes('Payment Required')) {
        toast.error('Crédits insuffisants: 10 requis pour améliorer.', {
          description: 'Rechargez vos crédits pour continuer',
          action: {
            label: 'Recharger',
            onClick: () => window.location.href = '/plans'
          }
        });
      } else {
        toast.error(error.message || t('enhancement.errors.enhancementFailed'));
      }
    } finally {
      setEnhancing(false);
      setTimeout(() => {
        setGenerationProgress(null);
        setCurrentIterationFocus(null); // Nettoyer après 2s
      }, 2000);
    }
  };

  // ============================================================================
  // 🔬 QUANTUM SCORING v2.0 - ATOMIC REFINEMENT LOOP
  // ============================================================================

  /**
   * 🔬 Handle Refine - Atomic refinement based on diagnostic
   *
   * This function:
   * 1. Gets the BEFORE scores (original image)
   * 2. Gets the AFTER scores (selected variant)
   * 3. Calculates the refinement goal (what went wrong)
   * 4. Calls the API with isRefinement=true and the goal
   * 5. Generates a corrective variant
   */
  const handleRefine = async (variantIndex: number) => {
    // Prevent double refinement
    if (refinedVariants.has(variantIndex)) {
      toast.info(
        language === 'fr'
          ? 'Cette variante a déjà été affinée une fois.'
          : 'This variant has already been refined once.'
      );
      return;
    }

    // Get variant data
    const variant = enhancedImages[variantIndex];
    if (!variant) {
      console.error('[handleRefine] ❌ No variant found at index', variantIndex);
      return;
    }

    const variantScoreData = variantScores.get(variantIndex);
    if (!variantScoreData) {
      toast.error(
        language === 'fr'
          ? 'Scores non disponibles pour cette variante.'
          : 'Scores not available for this variant.'
      );
      return;
    }

    console.log('[handleRefine] 🔬 Starting atomic refinement for variant', variantIndex);

    // Build BEFORE scores (initial/original image)
    const beforeScores: EvaluationScores = initialQuantumScores || convertLegacyToEvaluationScores({
      theme_relevance: originalTheme,
      technical_quality: originalTechnical,
      aesthetic_appeal: originalAesthetic,
      identity_preservation: originalPreservation,
      final_score: originalScore
    });

    // Build AFTER scores (variant)
    const afterScores: EvaluationScores = variantScoreData.quantum
      ? variantScoreData.quantum
      : convertLegacyToEvaluationScores({
          theme_relevance: variantScoreData.theme_relevance ?? variantScoreData.theme,
          technical_quality: variantScoreData.technical_quality ?? variantScoreData.technical,
          aesthetic_appeal: variantScoreData.aesthetic_appeal ?? variantScoreData.aesthetic,
          identity_preservation: variantScoreData.identity_preservation ?? variantScoreData.preservation,
          final_score: variantScoreData.final_score ?? variantScoreData.score
        });

    // Calculate refinement goal
    const refinementResult = calculateRefinementGoal(beforeScores, afterScores);
    console.log('[handleRefine] 🧠 Diagnostic:', refinementResult);

    // Check if refinement is needed
    if (refinementResult.goal === 'no_refinement_needed') {
      toast.success(
        language === 'fr'
          ? `Score excellent (${afterScores.final_score}/10). Pas d'affinage nécessaire.`
          : `Excellent score (${afterScores.final_score}/10). No refinement needed.`
      );
      return;
    }

    // Show diagnostic to user
    toast.info(
      language === 'fr'
        ? `Diagnostic: ${refinementResult.diagnosis}`
        : `Diagnostic: ${refinementResult.diagnosis}`,
      { duration: 4000 }
    );

    setIsRefining(true);
    setLastRefinementResult({ ...refinementResult, success: false });

    try {
      // Get session for API call
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('No session');
      }

      // Convert variant image to base64
      let variantBase64: string;
      if (variant.url.startsWith('data:')) {
        variantBase64 = variant.url.split(',')[1];
      } else {
        const response = await fetch(variant.url);
        const blob = await response.blob();
        variantBase64 = await blobToResizedBase64(blob, 1280, 0.9);
      }

      // 🔬 v12.9.4: Convert original image to base64 if identity restoration needed
      let originalBase64: string | undefined;
      if (refinementResult.needsOriginalReference) {
        console.log('[handleRefine] 🔐 Identity restoration needed - preparing original image reference');
        try {
          if (originalImageUrl.startsWith('data:')) {
            originalBase64 = originalImageUrl.split(',')[1];
          } else if (originalImageUrl.startsWith('http')) {
            const origResponse = await fetch(originalImageUrl);
            const origBlob = await origResponse.blob();
            originalBase64 = await blobToResizedBase64(origBlob, 1280, 0.9);
          } else {
            originalBase64 = originalImageUrl;
          }
          console.log('[handleRefine] 🔐 Original image converted successfully');
        } catch (e) {
          console.warn('[handleRefine] ⚠️ Failed to convert original image:', e);
          // Continue without original reference - refinement will still work but less effectively
        }
      }

      // API call with refinement parameters
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/enhance-image`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            imageBase64: variantBase64,
            category,
            subCategory,
            derivatives: derivatives || [],
            advice: currentAdvice,
            explanation: currentExplanation,
            lastScores: {
              theme: afterScores.theme.score,
              technical: afterScores.technical.score,
              aesthetic: afterScores.aesthetics.score,
              preservation: afterScores.identity.score,
              final: afterScores.final_score
            },
            originalScore,
            historyId,
            language,
            enhancementMode: 'subtle', // Refinement always uses subtle mode
            renderMode: 'faithful',    // Refinement always uses faithful mode
            bananaModel: bananaModel || 'banana',
            // 🔬 QUANTUM SCORING v12.9.4: Refinement-specific parameters
            isRefinement: true,
            refinementGoal: refinementResult.goal,
            refinementDiagnosis: refinementResult.diagnosis,
            granularDiagnostic: {
              identity: afterScores.identity,
              theme: afterScores.theme,
              aesthetics: afterScores.aesthetics,
              technical: afterScores.technical
            },
            // 🔐 v12.9.4: Identity restoration parameters
            shouldReinforceIdentity: refinementResult.needsOriginalReference || false,
            originalImageBase64: originalBase64, // Original image for identity reference
            // Request only 1 variant for refinement
            isFirstIteration: false,
            asyncMode: false
          })
        }
      );

      if (!response.ok) {
        throw new Error(`Refinement request failed: ${response.status}`);
      }

      // Process SSE stream for refinement result
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let refinedVariant: any = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.type === 'variant') {
                refinedVariant = data.variant;
                console.log('[handleRefine] ✅ Received refined variant:', refinedVariant);
              }

              if (data.type === 'complete') {
                console.log('[handleRefine] ✅ Refinement complete');
              }
            } catch (e) {
              // Ignore parse errors for partial chunks
            }
          }
        }
      }

      // Add refined variant to the list
      if (refinedVariant) {
        setEnhancedImages(prev => [...prev, {
          ...refinedVariant,
          isRefinement: true,
          refinedFrom: variantIndex,
          refinementGoal: refinementResult.goal
        }]);

        // Mark original variant as refined
        setRefinedVariants(prev => new Set(prev).add(variantIndex));

        setLastRefinementResult({ ...refinementResult, success: true });

        toast.success(
          language === 'fr'
            ? `Affinage terminé (${refinementResult.goal}). Nouvelle variante ajoutée.`
            : `Refinement complete (${refinementResult.goal}). New variant added.`
        );
      } else {
        throw new Error('No refined variant received');
      }

    } catch (error) {
      console.error('[handleRefine] ❌ Error:', error);
      toast.error(
        language === 'fr'
          ? "Erreur lors de l'affinage. Veuillez réessayer."
          : 'Error during refinement. Please try again.'
      );
      setLastRefinementResult({ ...refinementResult, success: false });
    } finally {
      setIsRefining(false);
    }
  };

  const selectImage = async (image: any, variantIndex: number) => {
    // Save current variants before clearing them
    setLastGeneratedVariants([...enhancedImages]);
    
    setAnalyzing(true);
    try {
      // Récupérer les scores pré-calculés de la variante sélectionnée
      let preCalculatedScores = variantScores.get(variantIndex);
      
      // ✅ ANALYSE À LA DEMANDE si le score est manquant ou invalide
      if (!preCalculatedScores || typeof (preCalculatedScores.final_score ?? preCalculatedScores.score) !== 'number') {
        console.warn(`⚠️ Score manquant pour variante ${variantIndex}, analyse à la demande...`);
        
        try {
          // Convertir URL -> base64 pour l'analyse
          const toBase64FromUrl = async (url: string) => {
            const response = await fetch(url);
            const blob = await response.blob();
            return await blobToResizedBase64(blob, 1280, 0.9);
          };
          
          const variantImageBase64 = image.url.startsWith('data:') 
            ? image.url.split(',')[1]
            : await toBase64FromUrl(image.url);
          
          const originalImageBase64 = originalImageUrl.startsWith('data:')
            ? originalImageUrl.split(',')[1]
            : await toBase64FromUrl(originalImageUrl);
          
          // Appel analyze-image
          const { data: analysisData, error: analysisError } = await supabase.functions.invoke('analyze-image', {
            body: {
              imageBase64: variantImageBase64,
              originalImageBase64,
              category,
              subCategory,
              derivatives: derivatives || [],
              language,
              isRecoveryMode: false,
              isBreakthroughMode: false,
              breakthroughLevel: null,
              renderMode: renderMode === 'creative' ? 'creative' : 'faithful'
            }
          });
          if (analysisError) {
            const err: any = new Error(analysisError.message || 'Request failed');
            err.status = (analysisError as any).status ?? (analysisError as any).code ?? undefined;
            throw err;
          }
          if (analysisData && (analysisData as any).ok === false) {
            const err: any = new Error((analysisData as any).message || 'Analysis failed');
            err.status = (analysisData as any).status || (analysisData as any).code || undefined;
            throw err;
          }
          
          if (analysisError) {
            console.error("[selectImage] Échec de l'analyse à la demande:", analysisError);
            toast.error(language === 'fr' 
              ? "Impossible d'analyser cette variante. Veuillez en choisir une autre." 
              : "Unable to analyze this variant. Please choose another one."
            );
            setAnalyzing(false);
            return;
          }
          
          // Mettre à jour variantScores avec le résultat
          preCalculatedScores = analysisData;
          setVariantScores(prev => new Map(prev).set(variantIndex, analysisData));

          // Extract and store contextWeights if available
          if (analysisData && analysisData.contextualWeights && !contextWeights) {
            setContextWeights(analysisData.contextualWeights);
            console.log("✅ Contextual weights extracted:", analysisData.contextualWeights);
          }

          console.log("✅ Analyse à la demande réussie:", analysisData);
          
        } catch (onDemandError) {
          console.error("[selectImage] Erreur lors de l'analyse à la demande:", onDemandError);
          toast.error(language === 'fr' 
            ? "Une erreur s'est produite. Veuillez réessayer." 
            : "An error occurred. Please try again."
          );
          setAnalyzing(false);
          return;
        }
      } else {
        console.log("✅ Using pre-calculated scores:", preCalculatedScores);
      }
    
      // Utiliser les scores pré-calculés (garantit la cohérence avec le score affiché dans le cercle)
      const newScore = getVariantScore(preCalculatedScores);
      const newTheme = preCalculatedScores.theme_relevance ?? preCalculatedScores.adherence_score ?? currentTheme;
      const newTechnical = preCalculatedScores.technical_quality ?? currentTechnical;
      const newAesthetic = preCalculatedScores.aesthetic_appeal ?? preCalculatedScores.aesthetic_score ?? currentAesthetic;
      const newPreservation = preCalculatedScores.identity_preservation ?? preCalculatedScores.preservation_score ?? currentPreservation;
      const newAdvice = preCalculatedScores.advice ?? currentAdvice;
      const newExplanation = preCalculatedScores.explanation ?? "";
    
    // Enhanced debugging logs
    console.log("📊 Score comparison details:", {
      newScore: typeof newScore === 'number' ? newScore.toFixed(1) : 'N/A',
      currentScore: typeof currentScore === 'number' ? currentScore.toFixed(1) : 'N/A',
      variantBadgeScore: typeof image.score === 'number' ? image.score.toFixed(1) : 'N/A',
      allIterationScores: iterationScores.map(s => typeof s === 'number' ? s.toFixed(1) : 'N/A'),
      variantScoresMap: Array.from(variantScores.entries()).map(([idx, data]) => ({
        idx,
        finalScore: getVariantScore(data).toFixed(1)
      }))
    });

    // Check if score improved with tolerance
    const SCORE_TOLERANCE = 0.05; // 0.05 tolerance for floating point comparison
    const safeNewScore = typeof newScore === 'number' ? newScore : 0;
    const safeCurrentScore = typeof currentScore === 'number' ? currentScore : 0;
    const scoreImproved = safeNewScore > (safeCurrentScore + SCORE_TOLERANCE);
    const scoreStagnated = Math.abs(safeNewScore - safeCurrentScore) <= SCORE_TOLERANCE;

    console.log(`📊 Score evaluation (pre-calculated): improved=${scoreImproved}, stagnated=${scoreStagnated}, newScore=${newScore.toFixed(1)}, currentScore=${currentScore.toFixed(1)}`);

    // 🎯 MONOTONIC ACCEPTANCE RULE
    const REGRESSION_THRESHOLD = 0.02;
    if (safeNewScore < safeCurrentScore - REGRESSION_THRESHOLD) {
      console.log(`[Stability] ⚠️ Score regression detected: ${safeNewScore.toFixed(2)} < ${safeCurrentScore.toFixed(2)}`);
      
      // Log regression event for analytics
      import('@/lib/utils').then(({ logStabilityEvent }) => {
        logStabilityEvent({
          iterationId: iterationCount,
          baseId: historyId,
          lpips: preCalculatedScores.perceptual_similarity ?? null,
          deltaScore: safeNewScore - safeCurrentScore,
          intensity: 1.0,
          preservation: 0,
          seed: null,
          mode: enhancementMode || 'balanced',
          decision: 'rejected',
          outputScore: safeNewScore,
          timestamp: new Date().toISOString()
        });
      });

      // Block selection if regressing
      toast.info(
        language === 'fr'
          ? 'Variante actuelle maintenue (pas de régression autorisée)'
          : 'Current variant maintained (no regression allowed)',
        { duration: 3000 }
      );
      return;
    }

    if (!scoreImproved && !scoreStagnated) {
      console.log("⚠️ Score decreased. Showing regression dialog...");
      
      // Store pending data for later processing
      setPendingRegressionData({
        image,
        analysisData: preCalculatedScores,
        newScore,
      });
      
      // Show the dialog
      setShowRegressionDialog(true);
      return; // Exit early, wait for user choice
    }

      const newIteration = iterationCount + 1;
      
      // 🎯 ADAPTIVE REFINEMENT MODE DETECTION
      if (iterationCount === 0) {
        const deltaScore = safeNewScore - originalScore;
        
        if (deltaScore >= 1.5) {
          console.log(`[Stability] 🚀 HIGH-CHANGE BASE detected: Δscore = ${deltaScore.toFixed(2)}`);
          setHighChangeBase(true);
          setBaselineScore(safeNewScore);
          
          toast.success(
            language === 'fr'
              ? `Amélioration majeure détectée (+${deltaScore.toFixed(1)})! Mode raffinement progressif activé.`
              : `Major improvement detected (+${deltaScore.toFixed(1)})! Progressive refinement mode activated.`,
            { duration: 4000 }
          );
        }
      }
      
      // Log acceptance event for analytics
      import('@/lib/utils').then(({ logStabilityEvent }) => {
        logStabilityEvent({
          iterationId: iterationCount,
          baseId: historyId,
          lpips: preCalculatedScores.perceptual_similarity ?? null,
          deltaScore: safeNewScore - safeCurrentScore,
          intensity: 1.0,
          preservation: 0,
          seed: null,
          mode: enhancementMode || 'balanced',
          decision: 'accepted',
          outputScore: safeNewScore,
          timestamp: new Date().toISOString()
        });
      });

      // 🎯 P0-1: SAVE SELECTED RECIPE to database
      const strategy = currentStrategies?.[variantIndex];
      if (strategy) {
        const selectedRecipe = {
          primaryAxis: strategy.primaryAxis || strategy.strategyName || 'unknown',
          selectedAspects: strategy.combinedAspects || strategy.aspects || [],
          mode: enhancementMode || 'balanced',
          intensityRange: enhancementMode === 'subtle' ? '15-30%' : enhancementMode === 'intense' ? '60-85%' : '35-60%',
          preservationLevel: variantIndex === 0 ? 60 : 42
        };
        
        console.log('[EnhancementFlow] 💾 Saving selected recipe:', selectedRecipe);
        
        // @ts-ignore - selected_recipe exists in DB but types.ts not yet regenerated
        const { error: recipeError } = await supabase
          .from('history')
          .update({ selected_recipe: selectedRecipe } as any)
          .eq('id', historyId);
        
        if (recipeError) {
          console.error('[EnhancementFlow] ❌ Failed to save selected recipe:', recipeError);
          toast.error(language === 'fr' 
            ? 'Erreur lors de la sauvegarde de la stratégie' 
            : 'Failed to save strategy'
          );
        } else {
          console.log('[EnhancementFlow] ✅ Selected recipe saved successfully');
        }
      }

      // 🎯 PHASE 5: Track user choice for reinforcement learning
      const choice = {
        iteration: iterationCount,
        variantIndex: variantIndex,
        renderMode: renderMode,
        intensityMode: enhancementMode || 'balanced'
      };
      setUserChoices(prev => [...prev, choice]);
      console.log('[UserChoice] Tracked:', choice);

      // Sauvegarder les scores actuels avant de les mettre à jour
      setPreviousTheme(currentTheme);
      setPreviousTechnical(currentTechnical);
      setPreviousAesthetic(currentAesthetic);
      setPreviousPreservation(currentPreservation);

      setCurrentScore(newScore);
      setCurrentTheme(newTheme);
      setCurrentTechnical(newTechnical);
      setCurrentAesthetic(newAesthetic);
      setCurrentPreservation(newPreservation);
      setCurrentAdvice(sanitizeAiText(newAdvice));
      setCurrentExplanation(sanitizeAiText(newExplanation));
      setSelectedImage(image.url);
      setSelectedModel(image.model);
      setIterationCount(newIteration);
      const newIterationScores = [...iterationScores, newScore];
      setIterationScores(newIterationScores);
      
      // 🎯 PREDICTIVE LEARNING FEEDBACK - Convergence Detection
      const recentDeltas = newIterationScores.slice(-3).map((score, idx, arr) => 
        idx > 0 ? score - arr[idx - 1] : 0
      ).slice(1);

      // Note: Stability system removed - using direct scoring without parameter locking

      console.log('[EnhancementFlow] 📊 Score update:', {
        previous: currentScore,
        new: newScore,
        delta: newScore - currentScore,
        theme: newTheme,
        technical: newTechnical,
        aesthetic: newAesthetic,
        preservation: newPreservation,
        iterationCount: newIteration
      });

      // Réinitialiser les images améliorées et scores
      setEnhancedImages([]);
      setVariantScores(new Map());
      
      // 🎯 PHASE 1: Force "Vue d'ensemble" tab after selection
      setActiveTab("overview");
      
      // 🎯 PHASE 3: Save selected strategy (Option C)
      if (iterationCount === 0 && currentStrategies[variantIndex]) {
        console.log('[EnhancementFlow] Saving selected strategy:', currentStrategies[variantIndex]);
        setSelectedStrategy(currentStrategies[variantIndex]);
        setCurrentStrategies([]); // Clear strategies after selection
      }

      // 🛑 HYBRID ESCALATION: Breakthrough → Auto-escalate
      if (detectPlateau(newIterationScores)) {
        const newPlateauCount = plateauCount + 1;
        setPlateauCount(newPlateauCount);
        
        console.log(`[EnhancementFlow] ⚠️ Plateau détecté (${newPlateauCount} fois)`);
        
        // PHASE 1-3: Breakthrough soft → medium → intense
        if (newPlateauCount <= 3) {
          const breakthroughLevel = newPlateauCount === 1 ? 'soft' : newPlateauCount === 2 ? 'medium' : 'intense';
          console.log(`[EnhancementFlow] 🚀 Activation Breakthrough ${breakthroughLevel.toUpperCase()}`);
          toast.info(language === 'fr'
            ? `Stagnation détectée - Activation du mode Breakthrough ${breakthroughLevel.toUpperCase()}`
            : `Stagnation detected - Activating Breakthrough ${breakthroughLevel.toUpperCase()} mode`,
            { duration: 3000 }
          );
          // Next iteration will have breakthrough flag active via adaptiveGoals
        } 
        // PHASE 4: Auto-escalate enhancement mode
        else if (newPlateauCount === 4) {
          const currentMode = enhancementMode || 'balanced';
          const modeOrder: ('subtle' | 'balanced' | 'intense')[] = ['subtle', 'balanced', 'intense'];
          const currentIndex = modeOrder.indexOf(currentMode);
          
          // If already at intense, suggest full restart
          if (currentMode === 'intense') {
            console.log(`[EnhancementFlow] 🛑 Déjà en mode intense - arrêt suggéré`);
            toast.warning(language === 'fr'
              ? "Mode intense déjà actif. Aucune amélioration possible - essayez une autre approche."
              : "Already in intense mode. No improvement possible - try another approach.",
              { duration: 5000 }
            );
            setEnhancementDone(true);
            setAnalyzing(false);
            return;
          }
          
          // Auto-escalate to next mode
          const nextMode = modeOrder[currentIndex + 1];
          setEnhancementMode(nextMode);
          setPlateauCount(0); // Reset plateau counter
          
          console.log(`[EnhancementFlow] ⚡ Auto-escalade: ${currentMode} → ${nextMode}`);
          toast.success(language === 'fr'
            ? `Auto-escalade activée: passage en mode ${nextMode.toUpperCase()}`
            : `Auto-escalation activated: switching to ${nextMode.toUpperCase()} mode`,
            { duration: 4000 }
          );
        }
        // PHASE 5+: If still stagnating after auto-escalation, stop
        else {
          console.log(`[EnhancementFlow] 🛑 Arrêt automatique après auto-escalade`);
          toast.info(language === 'fr'
            ? "Amélioration maximale atteinte après auto-escalade. Arrêt automatique."
            : "Maximum improvement reached after auto-escalation. Stopping automatically.",
            { duration: 5000 }
          );
          setEnhancementDone(true);
          setAnalyzing(false);
          return;
        }
      } else {
        // Score improved - reset plateau counter
        setPlateauCount(0);
      }

      // Scroll vers le haut après sélection
      setTimeout(() => {
        selectedImageRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }, 100);

      // Generate improvements summary by comparing original and enhanced images
      console.log("Generating improvements summary...");
      const { data: summaryData, error: summaryError } = await supabase.functions.invoke('summarize-improvements', {
        body: {
          originalImageUrl,
          enhancedImageUrl: image.url,
          category,
          language
        }
      });

      const improvementsSummary = summaryError ? null : summaryData?.summary;
      if (summaryError) {
        console.error("Error generating summary:", summaryError);
      } else {
        console.log("Improvements summary generated:", improvementsSummary);
      }

      const factorScores = [newTheme, newTechnical, newAesthetic, newPreservation].filter(s => s !== undefined) as number[];
      const avgScore = factorScores.length > 0 
        ? factorScores.reduce((sum, s) => sum + s, 0) / factorScores.length
        : newScore;
      const totalGain = avgScore - originalScore;
      
      // 🎯 DYNAMIC TARGET SCORE from adaptiveGoals (if available)
      const targetScore = currentIterationFocus && currentIterationFocus.length > 0
        ? Math.max(...currentIterationFocus.map(g => g.goal))
        : null;
      
      console.log(`[EnhancementFlow] Success dialog check:`, {
        totalGain: totalGain.toFixed(2),
        finalScore: newScore.toFixed(2),
        targetScore: targetScore?.toFixed(2) || 'N/A',
        hasTarget: !!targetScore,
        meetsTarget: targetScore ? newScore >= targetScore : false
      });
      
      // Show success dialog if:
      // 1. We have a target score AND we've reached it
      // 2. OR we have significant gain (fallback if no target)
      if (iterationCount > 0 && targetScore && newScore >= targetScore) {
        console.log(`[EnhancementFlow] 🎯 Target score reached! ${newScore.toFixed(1)} >= ${targetScore.toFixed(1)}`);
        setSuccessDialogData({
          gain: newScore - originalScore, // Total gain since start
          summary: improvementsSummary || currentExplanation || ""
        });
        setShowSuccessDialog(true);
        setAnalyzing(false);
        return; // Exit early, wait for user decision
      }
      
      // Fallback: Show success if significant static threshold met (old behavior)
      if (!targetScore && iterationCount > 0) {
        // 🎯 SEUILS ADAPTATIFS PAR CATÉGORIE ET MODE (fallback only)
        const getCategoryThreshold = (category: string, mode: string): number => {
          const baseThresholds: Record<string, number> = {
            'Selfie/Portrait': 1.5,
            'Couple/Group': 1.2,
            'Fashion': 1.4,
            'Products': 0.9
          };
          
          const modeAdjustment: Record<string, number> = {
            'subtle': -0.3,
            'balanced': 0,
            'intense': +0.4
          };
          
          const base = baseThresholds[category] || 1.25;
          const adjustment = modeAdjustment[mode] || 0;
          
          return base + adjustment;
        };
        
        const mode = enhancementMode || 'balanced';
        const threshold = getCategoryThreshold(category, mode);
        
        if (totalGain >= threshold) {
          console.log(`[EnhancementFlow] Static threshold met: ${totalGain.toFixed(1)} >= ${threshold.toFixed(1)}`);
          setSuccessDialogData({
            gain: totalGain,
            summary: improvementsSummary || currentExplanation || ""
          });
          setShowSuccessDialog(true);
          setAnalyzing(false);
          return;
        }
      }

      // Update history (robust, without large payloads)
      const updateData: any = {
        chosen_improved_url: image.url,
        final_score: newScore,
        final_theme: newTheme,
        final_technical: newTechnical,
        final_aesthetic: newAesthetic,
        final_preservation: newPreservation,
        advice: newAdvice,
        explanation: newExplanation,
        selected_model: image.model,
        enhancement_iterations: newIteration,
        iteration_scores: newIterationScores,
      };

      if (improvementsSummary) {
        updateData.improvements_summary = improvementsSummary;
      }

      // Primary update with full data
      const { data: updatedRow, error: updateError } = await supabase
        .from('history')
        .update(updateData)
        .eq('id', historyId)
        .select('*')
        .maybeSingle();

      if (updateError) {
        console.error('History update failed (full payload):', updateError);
        // Fallback to minimal update to guarantee chosen image is saved
        const { error: minimalErr } = await supabase
          .from('history')
          .update({ chosen_improved_url: image.url, final_score: newScore, selected_model: image.model })
          .eq('id', historyId);
        if (minimalErr) {
          console.error('History minimal update also failed:', minimalErr);
          toast.error(t('beforeAfter.errors.loadFailed'));
        }
      }

      // Mettre à jour l'historique des scores
      const newScoreHistoryEntry = {
        iteration: iterationCount + 1,
        theme: newTheme || currentTheme || originalTheme || newScore,
        technical: newTechnical || currentTechnical || originalTechnical || newScore,
        aesthetic: newAesthetic || currentAesthetic || originalAesthetic || newScore,
        preservation: newPreservation || currentPreservation || originalPreservation || newScore,
        final: newScore,
        isExploration: false // sera true seulement si c'était une exploration
      };
      
      setScoreHistory(prev => [...prev, newScoreHistoryEntry]);

      // Recalculer les goals pour le logging A/B
      if (iterationCount > 0 && scoreHistory.length >= 1) {
        const updatedHistory = [...scoreHistory, newScoreHistoryEntry];
        const t = translations[language].scores;
        const labels = {
          theme: t.theme,
          technical: t.technical,
          aesthetic: t.aesthetic,
          preservation: t.preservation
        };

        const calculatedGoals = [
          calculateAdaptiveGoal(updatedHistory, 'theme', labels, undefined, undefined, contextWeights),
          calculateAdaptiveGoal(updatedHistory, 'technical', labels, undefined, undefined, contextWeights),
          calculateAdaptiveGoal(updatedHistory, 'aesthetic', labels, undefined, undefined, contextWeights),
          calculateAdaptiveGoal(updatedHistory, 'preservation', labels, undefined, undefined, contextWeights)
        ];

        // Logger pour A/B testing
        const iterationLog: IterationLog = {
          iteration: iterationCount + 1,
          zone: calculatedGoals[0].zone, // Zone du premier goal (représentatif)
          goals: calculatedGoals,
          actualDelta: newScore - currentScore,
          isExploration: false,
          confidence: calculatedGoals.reduce((sum, g) => sum + g.confidence, 0) / calculatedGoals.length,
          timestamp: Date.now()
        };
        
        setIterationLogs(prev => [...prev, iterationLog]);
        console.log('[AdaptiveSystem] Iteration logged:', iterationLog);
      }

      toast.success(`${t('upload.result.score')}: ${newScore}/10`);

      // Check if done
        if (newScore === 10 || newIteration >= MAX_ITERATIONS) {
          // Navigate immediately to ensure the Before/After page opens
          navigate(`/before-after?id=${historyId}`);
          onComplete({
            finalImage: image.url,
            finalScore: newScore,
            originalScore,
            iterations: newIteration,
            scores: [...iterationScores, newScore],
            historyId,
          });
        }
    } catch (error: any) {
      console.error('Analysis error:', error);
      toast.error(error.message || t('enhancement.errors.analysisFailed'));
    } finally {
      setAnalyzing(false);
    }
  };

  const validateImage = async () => {
    let fallbackData: any = null;
    try {
      const finalUrl = selectedImage || originalImageUrl;
      let finalHistoryId = historyId;

      // If we only have a temporary id, create a real history row now
      if (finalHistoryId.startsWith('temp-')) {
        const { data: userRes } = await supabase.auth.getUser();
        const userId = userRes?.user?.id;
        if (userId) {
          const { data: insertData, error: insertErr } = await supabase
            .from('history')
            .insert({
              user_id: userId,
              image_url: originalImageUrl,
              category,
              sub_category: subCategory,
              score_original: iterationScores?.[0] ?? currentScore,
              advice: currentAdvice,
              explanation: currentExplanation,
            })
            .select('*')
            .maybeSingle();
          if (!insertErr && insertData?.id) finalHistoryId = insertData.id;
        }
      }

      // Persist chosen image and scores
      if (!finalHistoryId.startsWith('temp-')) {
        const updateData: any = {
          chosen_improved_url: finalUrl,
          final_score: currentScore,
          final_theme: currentTheme,
          final_technical: currentTechnical,
          final_aesthetic: currentAesthetic,
          final_preservation: currentPreservation,
          advice: currentAdvice,
          explanation: currentExplanation,
          selected_model: selectedModel,
          enhancement_iterations: iterationCount,
          iteration_scores: iterationScores,
        };
        await supabase.from('history').update(updateData).eq('id', finalHistoryId);
      }

      // Build fallback data for BeforeAfter page in case DB read fails or ID is temporary
      fallbackData = {
        id: finalHistoryId,
        image_url: originalImageUrl,
        chosen_improved_url: finalUrl,
        score_original: iterationScores?.[0] ?? currentScore,
        final_score: currentScore,
        category,
        sub_category: subCategory,
        selected_model: selectedModel,
        explanation: currentExplanation,
        iteration_scores: iterationScores,
      };

      onComplete({
        finalImage: finalUrl,
        finalScore: currentScore,
        originalScore,
        iterations: iterationCount,
        scores: iterationScores,
        historyId: finalHistoryId,
      });
      
      // Persist fallback in sessionStorage to survive hard navigations or mobile browser quirks
      try {
        sessionStorage.setItem(`beforeAfterFallback:${finalHistoryId}`, JSON.stringify(fallbackData));
        sessionStorage.setItem('beforeAfterFallback:last', JSON.stringify(fallbackData));
      } catch {}
      
      // Ensure navigation even if parent handler changes
      navigate(`/before-after?id=${finalHistoryId}`, { state: { fallbackData } });
      // Hard fallback in case client-side routing is blocked for any reason
      setTimeout(() => {
        const isOnBeforeAfter = window.location.pathname.includes('/before-after');
        if (!isOnBeforeAfter) {
          window.location.assign(`/before-after?id=${finalHistoryId}`);
        }
      }, 150);
    } catch (e) {
      console.error('validateImage error:', e);
      onComplete({
        finalImage: selectedImage || originalImageUrl,
        finalScore: currentScore,
        originalScore,
        iterations: iterationCount,
        scores: iterationScores,
        historyId,
      });
      navigate(`/before-after?id=${historyId}`);
    }
  };

  const handleContinueAnyway = async () => {
    console.log("✅ User chose to continue anyway. Keeping credits deducted.");
    setShowRegressionDialog(false);
    
    if (!pendingRegressionData) return;
    
    // Handle "no_improvement_initial" case
    if (pendingRegressionData.type === 'no_improvement_initial') {
      console.log("🖼️ User chose to select from initial variants");
      setEnhancedImages(pendingRegressionData.allVariants);
      setVariantScores(pendingRegressionData.variantScores);
      setPendingRegressionData(null);
      toast.info(t('enhancement.noImprovementDialog.selectVariantToast'));
      return;
    }
    
    const { image, analysisData, newScore } = pendingRegressionData;
    const newAdvice = analysisData.advice || currentAdvice;
    const newExplanation = analysisData.explanation || "";
    const newIteration = iterationCount + 1;

    setCurrentScore(newScore);
    setCurrentAdvice(newAdvice);
    setCurrentExplanation(newExplanation);
    setSelectedImage(image.url);
    setSelectedModel(image.model);
    setIterationCount(newIteration);
    setIterationScores(prev => [...prev, newScore]);
    setEnhancedImages([]);

    // Generate improvements summary
    console.log("Generating improvements summary...");
    const { data: summaryData, error: summaryError } = await supabase.functions.invoke('summarize-improvements', {
      body: {
        originalImageUrl,
        enhancedImageUrl: image.url,
        category,
        language
      }
    });

    const improvementsSummary = summaryError ? null : summaryData?.summary;
    if (summaryError) {
      console.error("Error generating summary:", summaryError);
    } else {
      console.log("Improvements summary generated:", improvementsSummary);
    }

    // Update history
    const newIterationScores = [...iterationScores, newScore];
    const updateData: any = {
      chosen_improved_url: image.url,
      final_score: newScore,
      advice: newAdvice,
      explanation: newExplanation,
      selected_model: image.model,
      enhancement_iterations: newIteration,
      iteration_scores: newIterationScores,
    };

    if (improvementsSummary) {
      updateData.improvements_summary = improvementsSummary;
    }

    const { data: updatedRow, error: updateError } = await supabase
      .from('history')
      .update(updateData)
      .eq('id', historyId)
      .select('*')
      .maybeSingle();

    if (updateError) {
      console.error('History update failed (full payload):', updateError);
      const { error: minimalErr } = await supabase
        .from('history')
        .update({ chosen_improved_url: image.url, final_score: newScore, selected_model: image.model })
        .eq('id', historyId);
      if (minimalErr) {
        console.error('History minimal update also failed:', minimalErr);
        toast.error(t('beforeAfter.errors.loadFailed'));
      }
    }

    toast.success(`${t('upload.result.score')}: ${newScore}/10`);

    // Check if done
    if (newScore === 10 || newIteration >= MAX_ITERATIONS) {
      navigate(`/before-after?id=${historyId}`);
      onComplete({
        finalImage: image.url,
        finalScore: newScore,
        originalScore,
        iterations: newIteration,
        scores: [...iterationScores, newScore],
        historyId,
      });
    }

    setPendingRegressionData(null);
  };

  const handleRetryWithRefund = async () => {
    console.log("🔄 User chose to retry. Initiating refund...");
    
    try {
      const { data: refundData, error: refundError } = await supabase.functions.invoke('refund-credits', {
        body: { amount: 10 }
      });

      if (refundError) {
        console.error("❌ Refund error:", refundError);
        toast.error(t('enhancement.regressionDialog.options.retry.toastError'));
      } else {
        console.log("✅ Refund successful. New balance:", refundData.newBalance);
        toast.success(
          t('enhancement.regressionDialog.options.retry.toastSuccess'),
          {
            duration: 5000,
            description: t('enhancement.regressionDialog.options.retry.toastDescription')
          }
        );
      }
    } catch (refundErr) {
      console.error("❌ Refund exception:", refundErr);
      toast.error(t('enhancement.regressionDialog.options.retry.toastError'));
    }
    
    // Reset all states to allow clean retry
    console.log("🔄 Resetting states before retry:", {
      currentSelectedImage: selectedImage,
      enhancedImagesCount: enhancedImages.length,
      lastGeneratedVariantsCount: lastGeneratedVariants.length
    });
    
    setShowRegressionDialog(false);
    setPendingRegressionData(null);
    setEnhancedImages([]);
    setLastGeneratedVariants([]);
    setSelectedImage(null);
    setVariantScores(new Map());
    
    console.log("✅ All states reset for retry");
    
    // Relancer la génération immédiatement après le reset
    setTimeout(() => {
      generateEnhancements();
    }, 100);
  };

  const handleChooseAnotherVariant = () => {
    console.log("🖼️ User chose to select another variant");
    setShowRegressionDialog(false);
    
    // Handle "no_improvement_initial" case
    if (pendingRegressionData?.type === 'no_improvement_initial') {
      setEnhancedImages(pendingRegressionData.allVariants);
      setVariantScores(pendingRegressionData.variantScores);
      setPendingRegressionData(null);
      toast.info(t('enhancement.noImprovementDialog.selectVariantToast'));
      return;
    }
    
    setPendingRegressionData(null);
    
    // Restore the variants from the current iteration
    setEnhancedImages(lastGeneratedVariants);
    setSelectedImage(null);
    
    toast.info(t('enhancement.regressionDialog.options.chooseVariant.toast'));
  };
  
  // 🎯 PHASE 7: Analytics - Log final score on completion
  const handleFinish = () => {
    console.log('[Analytics] Enhancement completed:', {
      originalScore,
      finalScore: currentScore,
      gain: currentScore - originalScore,
      iterations: iterationCount,
      finalScoringMode: renderMode,
      category,
      timestamp: new Date().toISOString()
    });
    
    // Continue with existing finish logic
    onComplete({ 
      finalScore: currentScore,
      finalImage: selectedImage || originalImageUrl,
      iterations: iterationCount
    });
  };

  const canContinue = currentScore < 10 && iterationCount < MAX_ITERATIONS;

  // Vérifier si les scores des variantes sont prêts pour l'affichage
  // ✅ Robustesse : vérifier les scores inline OU dans variantScores
  const hasInlineScores = enhancedImages.length > 0 && 
    enhancedImages.every(img => {
      const inlineScore = (img as any)?.scores?.final_score ?? (img as any)?.scores?.score;
      return typeof inlineScore === 'number';
    });
  
  const hasVariantScores = variantScores.size >= enhancedImages.length || 
    (variantScores.size > 0 && Array.from(variantScores.values()).some(s => s && typeof (s.final_score ?? s.score) === 'number'));
  
  const scoresReady = enhancedImages.length > 0 && (hasInlineScores || hasVariantScores);
  
  console.log('[EnhancementFlow] Scores ready check:', {
    enhancedImagesCount: enhancedImages.length,
    hasInlineScores,
    variantScoresSize: variantScores.size,
    hasVariantScores,
    scoresReady
  });

  // Auto-scroll to variants when they appear + Highlight
  useEffect(() => {
    if (scoresReady && enhancedImages.length > 0 && variantsRef.current) {
      setTimeout(() => {
        variantsRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start',
          inline: 'nearest'
        });
        
        // 🎯 Activate highlight for 1500ms
        setNewVariantsHighlight(true);
        setTimeout(() => setNewVariantsHighlight(false), 1500);
      }, 400);
    }
  }, [scoresReady, enhancedImages.length]);

  // If required props are missing, show error
  if (!hasRequiredProps) {
    return (
      <Card className="max-w-2xl mx-auto">
        <div className="p-8 text-center space-y-4">
          <h3 className="text-xl font-semibold text-destructive">
            {language === 'fr' ? 'Données manquantes' : 'Missing Data'}
          </h3>
          <p className="text-muted-foreground">
            {language === 'fr' 
              ? "Les informations nécessaires pour lancer l'amélioration sont incomplètes."
              : "Required information to start enhancement is incomplete."}
          </p>
          <Button onClick={() => navigate('/history')} variant="outline">
            {language === 'fr' ? 'Retour à l\'historique' : 'Back to History'}
          </Button>
        </div>
      </Card>
    );
  }

  // If enhancement is done (validated), don't show anything
  if (enhancementDone) {
    return null;
  }

  return (
    <>
      <div className="space-y-6">
        {/* 🎯 Mode Selection Banner */}
        {(enhancementMode || autoModeInfo) && (
          <Card className="p-4 bg-primary/5 border-primary/20">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold">
                {language === 'fr' ? 'Mode appliqué' : 'Applied Mode'}:
              </span>
              {autoModeInfo ? (
                <div className="flex flex-col gap-1">
                  <span className="font-medium text-primary">
                    AUTO → {autoModeInfo.chosenMode?.toUpperCase()}
                  </span>
                  {autoModeInfo.reasoning && (
                    <span className="text-xs text-muted-foreground">
                      {autoModeInfo.reasoning}
                    </span>
                  )}
                </div>
              ) : (
                <span className="font-medium text-primary">
                  {enhancementMode?.toUpperCase()}
                </span>
              )}
            </div>
          </Card>
        )}

        <ProgressStepper
          currentStep={Math.min(Math.max(1, iterationCount + 4), 5) as 1 | 2 | 3 | 4 | 5}
          onStepClick={(step) => {
            // 🎯 PHASE 3: Bidirectional navigation
            if (step === 1) navigate('/');
            else if (step === 2) navigate('/upload');
            else if (step === 3) setActiveTab('details');
            else if (step === 4) setActiveTab('combis');
            else if (step === 5) setActiveTab('overview');
          }}
        />
      
        <div className="animate-fade-in space-y-6">
          {/* 🎯 NEW: ReinforcementInfoCard for N+1 iterations */}
          {reinforcementInfo && iterationCount > 0 && (
            <>
              <ReinforcementInfoCard 
                reinforcementInfo={reinforcementInfo} 
                selectedStrategy={selectedStrategy}
              />
            </>
          )}
          
          {/* 🎯 NEW: Iteration Explanation (N+1 Context) */}
          {iterationCount > 0 && selectedImage && currentStrategies.length > 0 && (
            <IterationExplanation
              iterationCount={iterationCount}
              selectedRecipe={currentStrategies[0]}
              reinforcementInfo={{
                primaryAxis: currentStrategies[0]?.primaryAxis || 'improvements',
                priorityGoals: currentIterationFocus.filter(g => g.priority === 'critical' || g.priority === 'high')
              }}
              currentScore={currentScore}
            />
          )}
          
          {currentIterationFocus && currentIterationFocus.length > 0 && (
            <Card className="p-4 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20 animate-scale-in">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                🎯 {language === 'fr' ? 'Améliorations recherchées' : 'Target Improvements'}
              </h4>
              <ul className="space-y-2 text-sm">
                {currentIterationFocus.map(goal => (
                  <li key={goal.factor} className="flex items-start gap-2">
                    <span className="text-muted-foreground">-</span>
                    <span className={goal.priority === 'critical' ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'}>
                      {goal.priority === 'critical' ? '🚨' : '⚡'} <strong>{goal.label}</strong>: {goal.current.toFixed(1)} → {goal.goal.toFixed(1)}
                      <span className="text-muted-foreground italic ml-2">({goal.rationale})</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

      {autoStart && enhancedImages.length === 0 && (
        <div className="space-y-4">
          {/* Récapitulatif des améliorations visées */}
          {currentIterationFocus && currentIterationFocus.length > 0 && (enhancing || generationProgress) && (
            <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
              <h4 className="font-semibold mb-4 text-center">
                🎯 {t('enhancement.targetImprovements')}
              </h4>
              <ul className="space-y-3">
                {currentIterationFocus.map(goal => (
                  <li key={goal.factor} className="flex items-start gap-3 p-3 bg-background/50 rounded-lg">
                    <span className={goal.priority === 'critical' ? 'text-red-500' : 'text-yellow-500'}>
                      {goal.priority === 'critical' ? '🚨' : '⚡'}
                    </span>
                    <div className="flex-1">
                      <div className="font-semibold">{goal.label}</div>
                      <div className="text-sm text-muted-foreground">
                        {goal.current.toFixed(1)} → {goal.goal.toFixed(1)}
                      </div>
                      <div className="text-xs text-muted-foreground italic mt-1">
                        {goal.rationale}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Loader et barre de progression pendant la génération */}
          {(enhancing || generationProgress) && (
            <Card className="p-6 text-center space-y-4">
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t('enhancement.generating')}</span>
              </div>
              {generationProgress && (
                <div className="space-y-2 mt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {generationMessage || t('enhancement.generatingProgress')}
                    </span>
                    <span className="font-semibold text-primary">
                      {generationProgress.current}/{generationProgress.total}
                    </span>
                  </div>
                  
                  {/* Visual progress bar */}
                  <Progress 
                    value={(generationProgress.current / generationProgress.total) * 100} 
                    className="h-2"
                  />
                  
                  {/* Additional message if progress is stuck at 0 */}
                  {generationProgress.current === 0 && generationMessage && (
                    <p className="text-xs text-center text-muted-foreground italic">
                      {generationMessage}
                    </p>
                  )}
                </div>
              )}
            </Card>
          )}
        </div>
      )}



      {/* Variantes affichées uniquement dans les onglets, pas ici */}

      {!scoresReady && enhancedImages.length > 0 && variantScores.size === 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-center gap-3 p-6 bg-muted/30 rounded-lg">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
            <p className="text-sm text-muted-foreground">
              {language === 'fr' ? 'Calcul des scores...' : 'Calculating scores...'}
            </p>
          </div>
        </Card>
      )}

      {(selectedImage || currentStrategies.length > 0 || scoresReady) && (
        <Card ref={selectedImageRef} className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="overview">🎯 {t('enhancement.tabOverview')}</TabsTrigger>
              <TabsTrigger value="combis">
                {iterationCount === 0 ? '🪄 4 Variantes' : '🪄 Progression'}
              </TabsTrigger>
              <TabsTrigger value="details">📊 {t('enhancement.tabDetails')}</TabsTrigger>
            </TabsList>
            
            {/* TAB 1: Vue d'ensemble */}
            <TabsContent value="overview" className="space-y-4">
              {/* Compteurs en haut */}
              <div className="flex justify-between items-center bg-muted/50 p-3 rounded-lg">
                <div>
                  <p className="text-xs text-muted-foreground">{t('enhancement.iteration')}</p>
                  <p className="text-xl font-bold">{iterationCount}/{MAX_ITERATIONS}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">{t('upload.result.score')}</p>
                  <p className="text-xl font-bold text-primary">{currentScore.toFixed(1)}/10</p>
                </div>
              </div>
              
              {/* Image sélectionnée */}
              <div>
                <h4 className="text-sm font-semibold mb-2 text-center">
                  {iterationCount === 0 ? t('upload.result.originalImage') : t('enhancement.selectedImage')}
                </h4>
                <img 
                  src={iterationCount === 0 ? originalImageUrl : selectedImage} 
                  alt="Selected" 
                  className="w-full rounded-lg border-2 border-primary"
                />
              </div>
              
              {/* Nouvelles variantes (itérations 2+) */}
              {iterationCount > 0 && scoresReady && enhancedImages.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-center">
                    🎨 {enhancedImages.length} nouvelles variantes
                  </h4>
                  <VariantCarousel
                    variants={enhancedImages}
                    variantScores={variantScores}
                    currentScore={currentScore}
                    onSelect={(idx) => selectImage(enhancedImages[idx], idx)}
                    isAnalyzing={analyzing}
                    highlight={newVariantsHighlight}
                    strategies={currentStrategies}
                    originalImageUrl={originalImageUrl}
                    onRefine={handleRefine}
                    refinedVariants={refinedVariants}
                    isRefining={isRefining}
                  />
                </div>
              )}

              {/* ZoneVisualization */}
              {iterationCount > 0 && (
              <ZoneVisualization
                currentScore={currentScore}
                originalScore={originalScore}
                currentTheme={currentTheme}
                currentTechnical={currentTechnical}
                currentAesthetic={currentAesthetic}
                currentPreservation={currentPreservation}
                goals={currentIterationFocus || []}
                enhancementMode={enhancementMode}
              />
              )}
              
              {/* Boutons d'action */}
              {canContinue && (
                <div className="space-y-2">
                  {enhancedImages.length > 0 && !selectedImage && (
                    <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                      <p className="text-sm text-yellow-800 dark:text-yellow-200 text-center">
                        {language === 'fr'
                          ? '⚠️ Veuillez sélectionner une variante dans l\'onglet "🪄 4 Variantes" pour continuer'
                          : '⚠️ Please select a variant in the "🪄 4 Variants" tab to continue'}
                      </p>
                    </div>
                  )}
                  <Button
                    onClick={() => generateEnhancements()}
                    disabled={enhancing || (enhancedImages.length > 0 && !selectedImage)}
                    className="w-full gradient-hero text-white"
                    title={
                      enhancedImages.length > 0 && !selectedImage
                        ? (language === 'fr'
                            ? 'Veuillez sélectionner une variante pour continuer'
                            : 'Please select a variant to continue')
                        : ''
                    }
                  >
                    {enhancing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        {t('enhancement.generating')}
                      </>
                    ) : (
                      `${t('enhancement.continueButton')} (${iterationCount}/${MAX_ITERATIONS})`
                    )}
                  </Button>
                </div>
              )}

              <Button
                onClick={validateImage}
                variant="outline"
                className="w-full"
              >
                {t('enhancement.validateButton')}
              </Button>
            </TabsContent>
            
            {/* TAB 2: Combis/Progression - Show variants initially, then progress flow */}
            <TabsContent value="combis" className="space-y-4" ref={variantsRef}>
              {iterationCount === 0 ? (
                <div className="space-y-4">
                  {/* 🎨 v8.0.11: Show generation progress indicator */}
                  {enhancing && enhancedImages.length < 4 && (
                    <div className="text-center py-6 space-y-4 animate-pulse">
                      <div className="flex justify-center">
                        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-semibold text-primary">
                          {generationMessage || (language === 'fr'
                            ? '⏳ Génération des variantes en cours...'
                            : '⏳ Generating variants...')}
                        </h3>
                        {generationProgress && (
                          <p className="text-sm text-muted-foreground">
                            {language === 'fr'
                              ? `Variante ${generationProgress.current}/${generationProgress.total}`
                              : `Variant ${generationProgress.current}/${generationProgress.total}`}
                          </p>
                        )}
                        {enhancedImages.length > 0 && (
                          <p className="text-xs text-muted-foreground">
                            {language === 'fr'
                              ? `${enhancedImages.length} variante(s) déjà générée(s)`
                              : `${enhancedImages.length} variant(s) already generated`}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Afficher les 4 variantes initiales */}
                  {enhancedImages.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="font-semibold text-center">
                        🪄 {enhancedImages.length} {t('enhancement.variantsGenerated')}
                        {enhancing && enhancedImages.length < 4 && (
                          <span className="text-sm text-muted-foreground ml-2">
                            ({language === 'fr' ? 'en cours...' : 'in progress...'})
                          </span>
                        )}
                      </h3>

                      <VariantCarousel
                        variants={enhancedImages}
                        variantScores={variantScores}
                        currentScore={currentScore}
                        onSelect={(idx) => selectImage(enhancedImages[idx], idx)}
                        isAnalyzing={analyzing}
                        highlight={newVariantsHighlight}
                        strategies={currentStrategies}
                        originalImageUrl={originalImageUrl}
                        onRefine={handleRefine}
                        refinedVariants={refinedVariants}
                        isRefining={isRefining}
                      />
                    </div>
                  )}

                  {/* Message si aucune variante et pas en cours de génération */}
                  {!enhancing && enhancedImages.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <p className="text-sm">
                        {language === 'fr'
                          ? 'Aucune variante générée pour le moment.'
                          : 'No variants generated yet.'}
                      </p>
                    </div>
                  )}
                </div>
              ) : iterationCount > 0 ? (
                <IterationProgressFlow 
                  currentIteration={iterationCount}
                  maxIterations={MAX_ITERATIONS}
                  enhancementMode={enhancementMode || 'balanced'}
                  currentScore={currentScore}
                  originalScore={originalScore}
                  selectedImage={selectedImage}
                  analyzing={analyzing}
                />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">
                    {language === 'fr' 
                      ? 'Aucune stratégie disponible pour le moment. Les stratégies seront affichées lors de la première amélioration.'
                      : 'No strategies available yet. Strategies will be displayed during the first enhancement.'}
                  </p>
                </div>
              )}
            </TabsContent>
            
            {/* TAB 3: Détails */}
            <TabsContent value="details" className="space-y-4">
              <Accordion type="single" collapsible defaultValue={iterationCount === 0 ? "initial" : "scores"}>
                {/* 🎯 NEW: Initial Analysis Summary (always visible) */}
                <AccordionItem value="initial">
                  <AccordionTrigger className="text-sm font-semibold">
                    📋 {language === 'fr' ? 'Analyse initiale' : 'Initial Analysis'}
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4 pt-3">
                    {/* Original Scores */}
                    <div className="space-y-2">
                      <h5 className="text-xs font-semibold text-muted-foreground uppercase">
                        {language === 'fr' ? 'Scores originaux' : 'Original Scores'}
                      </h5>
                      <ScoreBreakdown
                        themeScore={
                          originalTheme !== undefined &&
                          originalTheme >= 0 &&
                          originalTheme <= 10 &&
                          isFinite(originalTheme)
                            ? originalTheme
                            : undefined
                        }
                        technicalScore={
                          originalTechnical !== undefined &&
                          originalTechnical >= 0 &&
                          originalTechnical <= 10 &&
                          isFinite(originalTechnical)
                            ? originalTechnical
                            : undefined
                        }
                        aestheticScore={
                          originalAesthetic !== undefined &&
                          originalAesthetic >= 0 &&
                          originalAesthetic <= 10 &&
                          isFinite(originalAesthetic)
                            ? originalAesthetic
                            : undefined
                        }
                        preservationScore={
                          originalPreservation !== undefined &&
                          originalPreservation >= 0 &&
                          originalPreservation <= 10 &&
                          isFinite(originalPreservation)
                            ? originalPreservation
                            : undefined
                        }
                        finalScore={originalScore}
                        showLegacyScore={
                          !(originalTheme !== undefined && originalTheme >= 0 && originalTheme <= 10 && isFinite(originalTheme)) ||
                          !(originalTechnical !== undefined && originalTechnical >= 0 && originalTechnical <= 10 && isFinite(originalTechnical)) ||
                          !(originalAesthetic !== undefined && originalAesthetic >= 0 && originalAesthetic <= 10 && isFinite(originalAesthetic)) ||
                          !(originalPreservation !== undefined && originalPreservation >= 0 && originalPreservation <= 10 && isFinite(originalPreservation))
                        }
                        contextWeights={contextWeights}
                      />
                    </div>
                    
                    {/* Initial Explanation */}
                    {initialExplanation && (
                      <div className="space-y-2">
                        <h5 className="text-xs font-semibold text-muted-foreground uppercase">
                          {language === 'fr' ? 'Diagnostic' : 'Diagnosis'}
                        </h5>
                        <div className="text-sm text-muted-foreground space-y-1">
                          {initialExplanation.split('\n').filter(line => line.trim()).map((line, idx) => (
                            <p key={idx} className="leading-relaxed">
                              {line.trim().startsWith('-') || line.trim().startsWith('•') 
                                ? `• ${line.trim().replace(/^[-•]\s*/, '')}`
                                : line.trim()
                              }
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Initial Advice */}
                    {advice && (
                      <div className="space-y-2">
                        <h5 className="text-xs font-semibold text-muted-foreground uppercase">
                          {language === 'fr' ? 'Conseils d\'amélioration' : 'Improvement Advice'}
                        </h5>
                        <div className="text-sm space-y-1">
                          {advice.split('\n').filter(line => line.trim()).map((line, idx) => (
                            <div key={idx} className="flex gap-2 leading-relaxed">
                              <span className="text-primary font-semibold shrink-0">•</span>
                              <span>{line.trim().replace(/^[-•]\s*/, '')}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
                
                {/* Évolution des scores */}
                {iterationCount > 0 && (
                  <AccordionItem value="scores">
                    <AccordionTrigger className="text-sm font-semibold">
                      📊 {t('scores.evolution')}
                    </AccordionTrigger>
                    <AccordionContent className="space-y-3 pt-3">
                      <ScoreDelta 
                        label={t('scores.theme')}
                        before={iterationCount === 1 ? (originalTheme ?? originalScore) : (previousTheme ?? currentTheme ?? originalScore)}
                        after={currentTheme ?? originalScore}
                      />
                      <ScoreDelta 
                        label={t('scores.technical')}
                        before={iterationCount === 1 ? (originalTechnical ?? originalScore) : (previousTechnical ?? currentTechnical ?? originalScore)}
                        after={currentTechnical ?? originalScore}
                      />
                      <ScoreDelta 
                        label={t('scores.aesthetic')}
                        before={iterationCount === 1 ? (originalAesthetic ?? originalScore) : (previousAesthetic ?? currentAesthetic ?? originalScore)}
                        after={currentAesthetic ?? originalScore}
                      />
                      <ScoreDelta 
                        label={t('scores.preservation')}
                        before={iterationCount === 1 ? (originalPreservation ?? originalScore) : (previousPreservation ?? currentPreservation ?? originalScore)}
                        after={currentPreservation ?? originalScore}
                      />
                    </AccordionContent>
                  </AccordionItem>
                )}
                
                
                {/* Conseils */}
                {currentAdvice && (
                  <AccordionItem value="advice">
                    <AccordionTrigger className="text-sm font-semibold">
                      💡 {t('enhancement.nextAdviceTitle')}
                    </AccordionTrigger>
                    <AccordionContent>
                      <ScrollArea className="max-h-[50vh] overflow-y-auto pr-4">
                        <div className="text-sm space-y-1">
                          {(() => {
                            const parseAdvice = (advice: string): string[] => {
                              if (!advice) return [];
                              
                              const sanitized = sanitizeAiText(advice);
                              let lines = sanitized.split('\n').map(l => l.trim()).filter(l => l);
                              
                              if (lines.some(l => /^\d+\.\s/.test(l))) {
                                return lines.map(l => l.replace(/^\d+\.\s*/, '').trim());
                              }
                              
                              if (lines.some(l => /^[-•]\s/.test(l))) {
                                return lines.map(l => l.replace(/^[-•]\s*/, '').trim());
                              }
                              
                              if (lines.length === 1 && lines[0].length > 150) {
                                const sentences = lines[0]
                                  .split(/\.\s+(?=[A-ZÀÂÄÉÈÊËÏÎÔÖÙÛÜŸŒÆÇ])/)
                                  .map(s => s.trim())
                                  .filter(s => s.length > 10)
                                  .map(s => s.endsWith('.') ? s : s + '.');
                                
                                if (sentences.length > 1) {
                                  return sentences;
                                }
                              }
                              
                              return lines.length > 0 ? lines : [sanitized];
                            };
                            
                            const adviceItems = parseAdvice(currentAdvice);
                            
                            if (adviceItems.length === 0) {
                              return (
                                <div className="text-sm text-muted-foreground italic whitespace-pre-line">
                                  {currentAdvice}
                                </div>
                              );
                            }
                            
                            return adviceItems.map((item, idx) => (
                              <div key={idx} className="flex gap-2 leading-relaxed">
                                <span className="text-primary font-semibold shrink-0">{idx + 1}.</span>
                                <span>{item}</span>
                              </div>
                            ));
                          })()}
                        </div>
                      </ScrollArea>
                    </AccordionContent>
                  </AccordionItem>
                )}
              </Accordion>
            </TabsContent>
          </Tabs>
        </Card>
      )}

      {/* Enhancement Mode Dialog */}
      <EnhancementModeDialog 
        open={showModeDialog}
        onSelect={handleModeSelect}
        category={category}
      />

      {/* Success Confirmation Dialog */}
      {successDialogData && (
        <SuccessConfirmationDialog
          open={showSuccessDialog}
          gain={successDialogData.gain}
          summary={successDialogData.summary}
          mode={enhancementMode || 'balanced'}
          onContinue={() => {
            setShowSuccessDialog(false);
            setSuccessDialogData(null);
          }}
          onStop={() => {
            setShowSuccessDialog(false);
            setSuccessDialogData(null);
            validateImage();
          }}
        />
      )}

      {/* Regression/No Improvement Dialog */}
      {t && (
        <AlertDialog open={showRegressionDialog} onOpenChange={setShowRegressionDialog}>
          <AlertDialogContent className="max-w-md">
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                {pendingRegressionData?.type === 'no_improvement_initial' ? (
                  <>
                    <Minus className="w-5 h-5 text-warning" />
                    {t('enhancement.noImprovementDialog.title')}
                  </>
                ) : pendingRegressionData?.newScore < currentScore ? (
                  <>
                    <TrendingDown className="w-5 h-5 text-destructive" />
                    {t('enhancement.regressionDialog.titleRegression')}
                  </>
                ) : (
                  <>
                    <Minus className="w-5 h-5 text-warning" />
                    {t('enhancement.regressionDialog.titleStagnation')}
                  </>
                )}
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-3 text-left">
                {pendingRegressionData?.type === 'no_improvement_initial' ? (
                  <>
                    <div className="flex items-center justify-between py-2 px-3 bg-muted rounded-lg">
                      <span className="text-sm text-muted-foreground">{t('enhancement.noImprovementDialog.currentScore')}</span>
                      <span className="text-lg font-bold">{pendingRegressionData?.previousScore}/10</span>
                  </div>
                  <div className="flex items-center justify-between py-2 px-3 bg-muted rounded-lg">
                    <span className="text-sm text-muted-foreground">{t('enhancement.noImprovementDialog.bestVariantScore')}</span>
                    <span className="text-lg font-bold text-warning">
                      {pendingRegressionData?.bestScore}/10
                    </span>
                  </div>
                  <div className="pt-2 space-y-2">
                    <p className="text-sm">
                      {t('enhancement.noImprovementDialog.description')}
                    </p>
                    <p className="text-sm font-medium">
                      {t('enhancement.noImprovementDialog.optionsTitle')}
                    </p>
                    <ul className="text-sm space-y-1 list-disc list-inside">
                      <li><strong>{t('enhancement.noImprovementDialog.options.choose.button').replace('🖼️ ', '')}</strong> : {t('enhancement.noImprovementDialog.options.choose.description')}</li>
                      <li><strong>{t('enhancement.noImprovementDialog.options.retry.button').replace('🔄 ', '')}</strong> : {t('enhancement.noImprovementDialog.options.retry.description')}</li>
                    </ul>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between py-2 px-3 bg-muted rounded-lg">
                    <span className="text-sm text-muted-foreground">{t('enhancement.regressionDialog.previousScore')}</span>
                    <span className="text-lg font-bold">{currentScore.toFixed(1)}/10</span>
                  </div>
                  <div className="flex items-center justify-between py-2 px-3 bg-muted rounded-lg">
                    <span className="text-sm text-muted-foreground">{t('enhancement.regressionDialog.newScore')}</span>
                    <span className={`text-lg font-bold ${
                      pendingRegressionData?.newScore < currentScore 
                        ? 'text-destructive' 
                        : 'text-warning'
                    }`}>
                      {pendingRegressionData?.newScore.toFixed(1)}/10
                    </span>
                  </div>
                  <div className="pt-2 space-y-2">
                    <p className="text-sm">
                      {pendingRegressionData?.newScore < currentScore 
                        ? t('enhancement.regressionDialog.descriptionRegression')
                        : t('enhancement.regressionDialog.descriptionStagnation')
                      }
                    </p>
                    <p className="text-sm font-medium">
                      {t('enhancement.regressionDialog.optionsTitle')}
                    </p>
                    <ul className="text-sm space-y-1 list-disc list-inside">
                      <li><strong>{t('enhancement.regressionDialog.options.continue.button').replace('✅ ', '')}</strong> : {t('enhancement.regressionDialog.options.continue.description')}</li>
                      <li><strong>{t('enhancement.regressionDialog.options.chooseVariant.button').replace('🖼️ ', '')}</strong> : {t('enhancement.regressionDialog.options.chooseVariant.description')}</li>
                      <li><strong>{t('enhancement.regressionDialog.options.retry.button').replace('🔄 ', '')}</strong> : {t('enhancement.regressionDialog.options.retry.description')}</li>
                    </ul>
                  </div>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            {pendingRegressionData?.type === 'no_improvement_initial' ? (
              <>
                <AlertDialogCancel 
                  onClick={handleRetryWithRefund}
                  className="sm:w-full"
                >
                  {t('enhancement.noImprovementDialog.options.retry.button')}
                </AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleChooseAnotherVariant}
                  className="sm:w-full"
                >
                  {t('enhancement.noImprovementDialog.options.choose.button')}
                </AlertDialogAction>
              </>
            ) : (
              <>
                <AlertDialogCancel 
                  onClick={handleRetryWithRefund}
                  className="sm:w-full"
                >
                  {t('enhancement.regressionDialog.options.retry.button')}
                </AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleChooseAnotherVariant}
                  className="sm:w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground"
                >
                  {t('enhancement.regressionDialog.options.chooseVariant.button')}
                </AlertDialogAction>
                <AlertDialogAction 
                  onClick={handleContinueAnyway}
                  className="sm:w-full"
                >
                  {t('enhancement.regressionDialog.options.continue.button')}
                </AlertDialogAction>
              </>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      )}
      </div>
      </div>
    </>
  );
};