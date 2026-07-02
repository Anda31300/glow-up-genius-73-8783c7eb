import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import UploadZone from "@/components/UploadZone";
import CategorySelector from "@/components/CategorySelector";
// ModeSelector and ScoringModeToggle replaced by DualModeSelector in v9.6.13
import { DualModeSelector } from "@/components/DualModeSelector";
import { BananaModelSelector, type BananaModel } from "@/components/BananaModelSelector";
import MobileNav from "@/components/MobileNav";
import ProgressStepper from "@/components/ProgressStepper";
import CreditsCounter from "@/components/CreditsCounter";
import { ScoreBreakdown } from "@/components/ScoreBreakdown";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { useCredits } from "@/hooks/useCredits";
import { useBackendStatus } from "@/hooks/useBackendStatus";
import { useImageCompression } from "@/hooks/useImageCompression";
import { useImageAnalysis } from "@/hooks/useImageAnalysis";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Zap, Image as ImageIconLucide, User as UserIcon, Layers } from "lucide-react";
import { ImageViewer } from "@/components/ImageViewer";
import { CompactScoreCard } from "@/components/CompactScoreCard";
import { AnalyticalBlocksDisplay } from "@/components/AnalyticalBlocksDisplay";
import { generateAnalyticalBlocks } from "@/lib/utils";
// v16.3: FaithfulModePopup removed — focus filtering now inline in CategorySelector
import { AspectRatioSelector, type AspectRatio } from "@/components/AspectRatioSelector";
import { RemovalTool, type RemovalPoint } from "@/components/RemovalTool";
import { PrestigeLoader } from "@/components/PrestigeLoader";
import { convertLegacyToEvaluationScores } from "@/lib/enhancementScoring";
import { DEFAULT_WEIGHTS } from "@/lib/scoringConstants";
import { LocalErrorBoundary } from "@/components/LocalErrorBoundary";
import CharacterSelector from "@/components/CharacterSelector";
import CharacterLockProgress from "@/components/CharacterLockProgress";
import CharacterCreatePromptDialog from "@/components/CharacterCreatePromptDialog";
import { useCharacterCreatePrompt } from "@/hooks/useCharacterCreatePrompt";
import CharacterTrainingResult from "@/components/CharacterTrainingResult";
import { cn } from "@/lib/utils";
import {
  type TechnicianSlug,
  type TechnicianSlot,
  type TechnicianSelectionSlug,
  TECHNICIAN_LABELS,
  TECHNICIAN_CATEGORY_LABEL,
  DEFAULT_SLOT_TECHNICIANS,
  ENABLE_AUTO_TECHNICIAN_UI,
  buildDefaultSlots,
} from "@/lib/technicianSlots";
import { getTechnicianExplanation } from "@/lib/technicianExplanations";
import TrialActiveBanner from "@/components/TrialActiveBanner";
import { FreemiumPaywallDialog } from "@/components/FreemiumPaywallDialog";
import { isMobileDebugEnabled, getDebugReport } from "@/lib/mobileDebug";

const MobileDebugBar = () => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    const report = getDebugReport();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(report).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }).catch(() => window.prompt('Copy trace:', report));
    } else {
      window.prompt('Copy trace:', report);
    }
  };
  return (
    <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#111', color: '#4ade80', padding: '6px 12px', zIndex: 9999, fontSize: '11px', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'monospace' }}>
      <span>🔍 debug:mobile</span>
      <button onClick={handleCopy} style={{ padding: '3px 8px', background: copied ? '#4ade80' : '#1a1a1a', color: copied ? '#111' : '#4ade80', border: '1px solid #4ade80', borderRadius: '3px', cursor: 'pointer', fontSize: '11px' }}>
        {copied ? '✓ copied' : 'copy trace'}
      </button>
    </div>
  );
};

const Upload = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { credits, isAdmin, subscriptionStatus, isTrial, creditsPeriodStartAt, creditsIncludedPerMonth, loading: creditsLoading } = useCredits();
  const { backendUp } = useBackendStatus();
  const { compressImage } = useImageCompression();
  const [step, setStep] = useState<'upload' | 'category' | 'mode' | 'analyzing' | 'result'>('upload');
  // P0.8 Case B: paywall shown BEFORE generation when user has insufficient credits
  const [showEarlyPaywall, setShowEarlyPaywall] = useState(false);
  const [imageData, setImageData] = useState<string>("");
  const [imageConsentChecked, setImageConsentChecked] = useState(false);

  // Per-character consent — persisted in localStorage, asked only once per character
  const CHAR_CONSENT_KEY = 'gug_character_consents_v1';
  const [characterConsentGiven, setCharacterConsentGiven] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem(CHAR_CONSENT_KEY) || '[]')); } catch { return new Set(); }
  });
  const [pendingCharacterConsentChecked, setPendingCharacterConsentChecked] = useState(false);

  const saveCharacterConsents = (ids: string[]) => {
    const next = new Set([...characterConsentGiven, ...ids]);
    setCharacterConsentGiven(next);
    try { localStorage.setItem(CHAR_CONSENT_KEY, JSON.stringify([...next])); } catch {}
  };

  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [derivatives, setDerivatives] = useState<string[]>([]);
  const [derivativeWeights, setDerivativeWeights] = useState<Record<string, number> | undefined>(undefined);
  const [enhancementMode, setEnhancementMode] = useState<'auto' | 'subtle' | 'balanced' | 'intense'>('balanced');
  const [renderMode, setRenderMode] = useState<'faithful' | 'creative'>('faithful');
  const [bananaModel, setBananaModel] = useState<BananaModel>('banana');
  const [requestedVariants, setRequestedVariants] = useState<number>(() => {
    const stored = localStorage.getItem('glowrate_requested_variants');
    const n = stored ? parseInt(stored, 10) : 4;
    return n >= 1 && n <= 4 ? n : 4;
  });
  const handleRequestedVariantsChange = (n: number) => {
    setRequestedVariants(n);
    localStorage.setItem('glowrate_requested_variants', String(n));
  };
  // Slot Picker: user-assigned technician per generation slot (Faithful mode only, v28.x)
  const [technicianSlots, setTechnicianSlots] = useState<TechnicianSlot[]>(() => buildDefaultSlots(4));
  // Pro Tools: Aspect Ratio & Magic Eraser
  const [targetAspectRatio, setTargetAspectRatio] = useState<AspectRatio>('original');
  const [removalPoints, setRemovalPoints] = useState<RemovalPoint[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // V32.10 (Plan A v3) — Source mode strict gating :
  //  - 'image' = pure photo upload, character NOT used at generation
  //  - 'character' = character profile + reference photo as anchor (Creative-only)
  //  - 'character_training' (was 'synergy') = photo + character — markers training only,
  //     character NOT injected at generation. User trains character upload after upload.
  const [sourceMode, setSourceMode] = useState<'image' | 'character' | 'character_training'>('image');
  // v35.5: ordered array — [0] is primary (receives full biometric + style injection)
  const [selectedCharacterIds, setSelectedCharacterIds] = useState<string[]>([]);
  const [characterLoading, setCharacterLoading] = useState(false);
  const isFaithfulLocked = sourceMode === 'character'; // No source image to "restore" → lock Studio Restore

  // Characters selected but not yet consented (must be AFTER selectedCharacterIds declaration)
  const characterIdsNeedingConsent = selectedCharacterIds.filter(id => !characterConsentGiven.has(id));
  const allSelectedCharactersConsented = characterIdsNeedingConsent.length === 0 || pendingCharacterConsentChecked;
  // V32.8 wire-up — post-analyze onboarding nudge
  const characterCreatePrompt = useCharacterCreatePrompt();
  const promptCheckedRef = useRef<boolean>(false);

  // Admin mock mode — persisted in localStorage so EnhancementFlow can read it
  const MOCK_KEY = 'glow-admin-mock';
  const [mockMode, setMockMode] = useState(() => localStorage.getItem(MOCK_KEY) === '1');
  const toggleMockMode = (val: boolean) => {
    setMockMode(val);
    if (val) localStorage.setItem(MOCK_KEY, '1');
    else localStorage.removeItem(MOCK_KEY);
  };

  const {
    result,
    setResult,
    analyzing,
    analysisProgress,
    dynamicStrategies,
    setDynamicStrategies,
    suggestedMode,
    setSuggestedMode,
    loadingStrategies,
    analyzeImage,
    resetAnalysis,
  } = useImageAnalysis({
    user,
    imageData,
    renderMode,
    targetAspectRatio,
    removalPoints,
    language,
    backendUp,
    credits,
    creditsLoading,
    isAdmin,
    compressImage,
    navigate,
    t,
    setStep: (s: string) => setStep(s as typeof step),
    setOriginalImageUrl: (url: string) => setOriginalImageUrl(url),
    setEnhancementMode: (mode: string) => setEnhancementMode(mode as typeof enhancementMode),
    setImageData: (data: string | null) => setImageData(data || ''),
  });

  const handleImageUpload = (base64: string) => {
    setImageData(base64);
    setImageConsentChecked(false); // reset consent on every new photo
    // image mode: wait for consent checkbox before advancing (see consent gate below)
    // character_training mode: wait for character selection
    // character mode: CTA button handles the advance
    if (sourceMode === 'image') return;
    if (sourceMode === 'character_training' && selectedCharacterIds.length === 0) return;
    setStep('mode');
  };

  // V32.10: Source mode change → reset state to avoid stale combinations.
  // V33.0 PERSONA SOVEREIGNTY — Faille D "Ghost Derivative" fix : when the user
  // switches to Character mode, any derivativeWeights / derivatives chosen
  // previously must be cleared, otherwise the backend applies them silently
  // (e.g. Wedding 80% leaks into a Character mode generation that was meant
  // to be standalone). Same logic when switching FROM Character — the stale
  // derivative selection of a previous Image session must not bleed across.
  const handleSourceModeChange = (mode: 'image' | 'character' | 'character_training') => {
    // Order matters : clear identifiers FIRST so that any in-flight queries
    // (useCharacterContext useEffect) re-fire with the new sourceMode AFTER
    // the related state has been nulled. Avoids a transient flash.
    setSelectedCharacterIds([]);
    setImageData('');
    // V33.0 Ghost Derivative fix
    setDerivatives([]);
    setDerivativeWeights(undefined);
    setCategory('');
    setSubCategory('');
    setSourceMode(mode);
    if (mode === 'character') {
      // V32.10 UX edge case T2.3 — Faithful unavailable in Character mode (no source image to restore).
      setRenderMode('creative');
    }
  };

  // V32.10 / v35.5: Character toggle handler.
  // Single-character mode (character_training): just stores the id.
  // Multi-character mode (character, max 3):
  //   - Primary (first added): fetches reference photo via signed URL → sets source image.
  //   - Secondary (2nd/3rd): added to array without API call (ref URLs loaded by CharacterSelector).
  //   - Deselect: removes from array; if primary removed, next char becomes primary → re-fetch.
  //   - Deselect all: clears source image.
  const handleCharacterSelect = async (characterId: string, characterName: string) => {
    setPendingCharacterConsentChecked(false); // reset pending consent on any selection change
    if (sourceMode === 'character_training') {
      // Training mode: single-select — update state FIRST so CharacterLockProgress + CharacterTrainingResult conditions pass
      setSelectedCharacterIds([characterId]);
      if (imageData) handleCharacterTrainingStart(imageData, characterId);
      return;
    }

    // character mode: multi-select toggle
    const currentIds = selectedCharacterIds;
    const isAlreadySelected = currentIds.includes(characterId);

    if (isAlreadySelected) {
      // Deselect: remove from array
      const newIds = currentIds.filter(id => id !== characterId);
      setSelectedCharacterIds(newIds);
      if (newIds.length === 0) {
        // All deselected → clear source image
        setImageData('');
      } else if (currentIds[0] === characterId) {
        // Primary was removed → new primary = newIds[0], reload reference photo
        await loadPrimaryCharacterPhoto(newIds[0], newIds[0]);
      }
      return;
    }

    if (currentIds.length >= 3) return; // hard cap (UI also disables, defense in depth)

    const newIds = [...currentIds, characterId];
    setSelectedCharacterIds(newIds);

    // Only primary (first ever selected) triggers generate-from-character
    if (currentIds.length === 0) {
      await loadPrimaryCharacterPhoto(characterId, characterName);
    }
    // Secondary characters: their reference photo is displayed in CharacterSelector
    // but not loaded as source image — the primary's ref photo is the source.
  };

  // Loads the reference photo for the primary character (index 0) as the source image.
  const loadPrimaryCharacterPhoto = async (characterId: string, characterName: string) => {
    setCharacterLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-from-character', {
        body: { characterId },
      });

      // V32.9 — extract the actual error code from Supabase invoke.
      let code = 'unknown';
      if (data && typeof data === 'object' && 'error' in data && (data as { error?: string }).error) {
        code = String((data as { error: string }).error);
      } else if (error) {
        try {
          const ctx = (error as unknown as { context?: Response }).context;
          if (ctx && typeof ctx.json === 'function') {
            const cloned = typeof ctx.clone === 'function' ? ctx.clone() : ctx;
            const body = await cloned.json();
            if (body?.error) code = String(body.error);
          }
        } catch { /* fallthrough */ }
        if (code === 'unknown' && error.message) {
          const m = error.message.match(/"error":"([A-Z_]+)"/);
          if (m) code = m[1];
        }
      }
      if (import.meta.env.DEV) console.log('[Upload] generate-from-character', { code, error, data });

      if (error || !data?.signedUrl) {
        let message: string;
        if (code === 'REFERENCE_PHOTO_MISSING') {
          message = language === 'fr'
            ? `${characterName} n'a pas encore de photo de référence. Définis-en une dans Réglages, ou utilise le mode Synergie en uploadant une photo.`
            : `${characterName} has no reference photo yet. Set one in Settings, or use Synergy mode by uploading a photo.`;
        } else if (code === 'CHARACTER_LOCK_DISABLED') {
          message = language === 'fr'
            ? `Character Lock est désactivé pour ${characterName}.`
            : `Character Lock is disabled for ${characterName}.`;
        } else if (code === 'GDPR_CONSENT_MISSING') {
          message = language === 'fr'
            ? `Consentement RGPD manquant pour ${characterName}. Active-le dans Réglages.`
            : `GDPR consent missing for ${characterName}. Enable it in Settings.`;
        } else if (code === 'STORAGE_SIGN_FAILED') {
          message = language === 'fr'
            ? `Erreur Storage. Réessaie dans un instant.`
            : `Storage error. Please retry shortly.`;
        } else {
          message = language === 'fr'
            ? `Impossible d'utiliser ${characterName} (${code})`
            : `Cannot use ${characterName} (${code})`;
        }
        toast.error(message);
        // Remove this character from selection since reference photo failed
        setSelectedCharacterIds(prev => prev.filter(id => id !== characterId));
        return;
      }
      const resp = await fetch(data.signedUrl);
      if (!resp.ok) throw new Error(`fetch_${resp.status}`);
      const blob = await resp.blob();
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error('reader_failed'));
        reader.readAsDataURL(blob);
      });
      setImageData(base64);
      // v35.5: Don't auto-advance — user must confirm character selection via CTA button
      // (allows adding 2nd/3rd character before proceeding)
    } catch (err) {
      toast.error(
        language === 'fr'
          ? 'Erreur lors du chargement du personnage'
          : 'Error loading character reference photo'
      );
      if (import.meta.env.DEV) console.error('[Upload] character select error', err);
      setSelectedCharacterIds(prev => prev.filter(id => id !== characterId));
    } finally {
      setCharacterLoading(false);
    }
  };

  // P0.4 — Direct training submit: skip mode/category, call analyzeImage with defaults.
  // character_training only needs biometric extraction — Creative/Faithful is irrelevant.
  const handleCharacterTrainingStart = async (imgData: string, charId: string) => {
    if (!imgData || !charId) return;
    setStep('analyzing');
    await analyzeImage({
      cat: 'Selfie/Portrait',
      subCat: 'Solo',
      derivs: [],
      mode: 'balanced',
      derivativeWeights: undefined,
      characterId: charId,
      sourceMode: 'character_training',
    });
  };

  // v16.3: Category is now the LAST step before analysis (after mode selection)
  const handleCategorySelect = async (cat: string, subCat: string, derivs: string[], weights?: Record<string, number>) => {
    // S03 Fix 3A — auth check BEFORE credits gate (iOS Safari ITP can clear session → user=null → credits=null → wrong error)
    if (!user) {
      toast.error(
        language === 'fr'
          ? 'Session expirée. Veuillez vous reconnecter.'
          : 'Session expired. Please log in.',
        {
          duration: 6000,
          action: {
            label: language === 'fr' ? 'Se connecter' : 'Log in',
            onClick: () => navigate('/auth'),
          },
        }
      );
      return;
    }
    // S01 Fix 1A — safe credits gate: mirrors useImageAnalysis.ts:157 pattern
    // credits ?? 0 was treating null (network/auth failure) as zero → false "insufficient credits"
    const requiredCredits = 1;
    if (creditsLoading) {
      toast.info(
        language === 'fr'
          ? 'Chargement des crédits… Veuillez patienter.'
          : 'Loading credits… Please wait.',
        { duration: 3000 }
      );
      return;
    }
    if (!isAdmin && credits === null) {
      toast.error(
        language === 'fr'
          ? 'Crédits non chargés. Vérifiez votre connexion et réessayez.'
          : 'Credits could not be loaded. Check your connection and try again.',
        {
          duration: 6000,
          action: {
            label: language === 'fr' ? 'Réessayer' : 'Retry',
            onClick: () => window.location.reload(),
          },
        }
      );
      return;
    }
    if (!isAdmin && credits !== null && credits < requiredCredits) {
      toast.error(
        language === 'fr'
          ? `Crédits insuffisants : ${credits}/${requiredCredits} requis.`
          : `Not enough credits: ${credits}/${requiredCredits} required.`,
        {
          duration: 6000,
          action: {
            label: language === 'fr' ? 'Recharger' : 'Top up',
            onClick: () => navigate('/plans'),
          },
        }
      );
      return;
    }
    setCategory(cat);
    setSubCategory(subCat);
    setDerivatives(derivs);
    setDerivativeWeights(weights);
    setDrawerOpen(false);
    if (import.meta.env.DEV) console.log('[Upload] Category confirmed, starting analysis:', enhancementMode);
    setStep('analyzing');
    await analyzeImage({
      cat,
      subCat,
      derivs,
      mode: enhancementMode,
      derivativeWeights: weights,
      // V32.10/v35.5: primary character for analysis (always [0] of the array)
      characterId: selectedCharacterIds[0] ?? null,
      // V32.10 (Plan A v3) — sourceMode strict gating ; backend uses it to gate persona extraction
      sourceMode,
    });
  };

  // Met à jour le mode sélectionné (sans changer le step)
  const handleModeChange = (mode: 'auto' | 'subtle' | 'balanced' | 'intense') => {
    if (import.meta.env.DEV) console.log('[Upload] Mode changed:', mode);
    setEnhancementMode(mode);
  };

  // v16.3: Mode confirmed → proceed to category/zone selection
  const handleModeConfirm = () => {
    if (import.meta.env.DEV) console.log('[Upload] Mode confirmed:', renderMode, enhancementMode, '→ proceeding to category');
    setStep('category');
  };

  const handleReset = () => {
    setStep('upload');
    setImageData("");
    setCategory("");
    setSubCategory("");
    setDerivatives([]);
    setDerivativeWeights(undefined);
    setSourceMode('image'); // C5 LOT 4: reset source mode
    setSelectedCharacterIds([]);
    promptCheckedRef.current = false;
    resetAnalysis();
  };

  // P0.1 — "Upload another photo" loop: reset image only, keep character selected
  const handleTrainMore = () => {
    setStep('upload');
    setImageData("");
    resetAnalysis();
    // Keep sourceMode + selectedCharacterIds so the user doesn't re-select
  };

  // P0.3 — Toast confirmation when character training analysis completes
  useEffect(() => {
    if (step !== 'result') return;
    if (sourceMode !== 'character_training') return;
    toast.success(
      language === 'fr'
        ? '✓ Photo analysée — ton personnage progresse !'
        : '✓ Photo analysed — your character is improving!',
      { duration: 4000 }
    );
  }, [step, sourceMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // V32.8 wire-up — Post-analyze nudge : after a successful image-only
  // analyze-image, propose to create a character from this photo if user
  // has no mature character yet. One-shot per user (localStorage flag).
  useEffect(() => {
    if (step !== 'result') return;
    if (!result) return;
    if (promptCheckedRef.current) return;
    if (sourceMode !== 'image') return;
    promptCheckedRef.current = true;
    void characterCreatePrompt.maybeShow(sourceMode);
  }, [step, result, sourceMode, characterCreatePrompt]);

  // V32.8 wire-up — Onboarding nudge : create a character from current upload.
  // Sets imageData (base64) as reference_photo on user's default character.
  const handleCreateCharacterFromPrompt = async () => {
    try {
      // Find user's default character.
      const { data: defaultChar } = await supabase
        .from('characters')
        .select('id, name')
        .eq('user_id', user!.id)
        .eq('is_default', true)
        .maybeSingle();
      if (!defaultChar) {
        toast.error(language === 'fr' ? 'Aucun personnage par défaut trouvé' : 'No default character found');
        characterCreatePrompt.dismiss(true);
        return;
      }
      // Set the just-uploaded photo as the reference for the default character.
      const { data, error } = await supabase.functions.invoke('manage-character', {
        body: {
          action: 'set_reference_photo',
          characterId: defaultChar.id,
          imageBase64: imageData,
          mime: 'image/jpeg', // base64 from FileReader carries dataURL prefix; backend parses
        },
      });
      if (error || !data?.success) {
        const code = (data && typeof data === 'object' && 'error' in data) ? String(data.error) : 'unknown';
        if (code === 'GDPR_CONSENT_MISSING') {
          toast.error(language === 'fr' ? 'Activez Character Lock dans les Réglages' : 'Enable Character Lock in Settings');
        } else {
          toast.error(language === 'fr' ? 'Échec de la création' : 'Creation failed');
        }
        characterCreatePrompt.dismiss(true);
        return;
      }
      toast.success(language === 'fr' ? `Personnage "${defaultChar.name}" mis à jour avec cette photo` : `Character "${defaultChar.name}" updated with this photo`);
    } catch {
      toast.error(language === 'fr' ? 'Erreur inattendue' : 'Unexpected error');
    } finally {
      characterCreatePrompt.dismiss(true);
    }
  };

  // v16.3: Inverted — Style (mode) is step 2, Zone (category) is step 3
  const getStepperStep = (): 1 | 2 | 3 | 4 | 5 => {
    if (step === 'upload') return 1;
    if (step === 'mode') return 2;
    if (step === 'category') return 3;
    if (step === 'analyzing') return 4;
    return 4;
  };

  // V32.9 — extract the navigate-to-enhance logic so it can be reused by the
  // manual "Générer les Améliorations" button AND the auto-skip useEffect
  // for character mode (where the result page would only show a confusing
  // score on the reference photo, which isn't the user's source intent).
  const navigateToEnhance = (r: NonNullable<typeof result>) => {
    navigate('/enhance/' + r.historyId, {
      state: {
        historyId: r.historyId,
        originalImageUrl: originalImageUrl || imageData,
        category, subCategory, derivatives, derivativeWeights,
        advice: r.advice,
        dynamicStrategies, precomputedStrategies: dynamicStrategies,
        originalScore: r.final_score || r.score,
        analysisData: r.detected_skin_tone || r.lighting_conditions || r.technical_diagnosis ? {
          detected_skin_tone: r.detected_skin_tone,
          lighting_conditions: r.lighting_conditions,
          technical_diagnosis: r.technical_diagnosis,
        } : undefined,
        originalTheme: r.theme_relevance,
        originalTechnical: r.technical_quality,
        originalAesthetic: r.aesthetic_appeal,
        originalPreservation: r.identity_preservation,
        initialQuantumScores: r.quantum_scores || convertLegacyToEvaluationScores({
          theme_relevance: r.theme_relevance,
          technical_quality: r.technical_quality,
          aesthetic_appeal: r.aesthetic_appeal,
          identity_preservation: r.identity_preservation,
          final_score: r.final_score ?? r.score,
        }),
        enhancementMode, renderMode, bananaModel,
        targetAspectRatio, removalPoints,
        sourceMode,
        characterId: selectedCharacterIds[0] ?? undefined,
        characterIds: selectedCharacterIds.length > 1 ? selectedCharacterIds : undefined,
        autoStart: true,
        // Slot Picker: forward user-selected technician assignments (Faithful only, v28.x)
        ...(renderMode === 'faithful' ? { technicianSlots: technicianSlots.slice(0, requestedVariants) } : {}),
      },
    });
  };

  // V32.9 — directive utilisateur : en mode character-only, l'utilisateur ne
  // veut PAS voir le score /10 ni la preview de la ref photo (qui ne sont
  // qu'un anchor interne, pas une "source" qu'il a uploadée). On auto-skip
  // la step='result' dès que l'analyze réussit. Le ref photo reste utilisé
  // par le pipeline en arrière-plan (Identity Pass) — juste invisible UX.
  const characterAutoSkipRef = useRef<boolean>(false);
  useEffect(() => {
    if (sourceMode !== 'character') {
      characterAutoSkipRef.current = false;
      return;
    }
    if (step !== 'result' || !result) return;
    if (characterAutoSkipRef.current) return;
    characterAutoSkipRef.current = true;
    navigateToEnhance(result);
    // navigate is stable, navigateToEnhance reads fresh state via closure
  }, [step, result, sourceMode]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-dvh pb-28 lg:pb-8 lg:pr-14">
      <LocalErrorBoundary name="Header">
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {step !== 'upload' && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Go back"
                onClick={() => {
                  // v16.3: Inverted flow — mode comes before category
                  if (step === 'mode') setStep('upload');
                  else if (step === 'category') setStep('mode');
                  else if (step === 'result') setStep('category');
                  else setStep('mode');
                }}
                disabled={analyzing}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            )}
            <Logo />
          </div>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <div className="flex items-center gap-2 px-2 py-1 rounded-lg border border-amber-500/30 bg-amber-500/5">
                <span className="text-amber-400 text-xs font-mono font-semibold">🧪</span>
                <Switch
                  checked={mockMode}
                  onCheckedChange={toggleMockMode}
                  aria-label="Admin mock mode"
                />
              </div>
            )}
            <CreditsCounter />
          </div>
        </div>
      </header>
      </LocalErrorBoundary>

      {step !== 'upload' && <ProgressStepper currentStep={getStepperStep()} />}

      {/* P1-4: Trial banner — shown when trialing with low/no credits */}
      {isTrial && (
        <TrialActiveBanner
          credits={credits ?? 0}
          creditsPeriodStartAt={creditsPeriodStartAt}
          creditsIncludedPerMonth={creditsIncludedPerMonth}
        />
      )}

      <LocalErrorBoundary name="MainContent">
      <main className="container py-8 lg:py-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-heading font-bold tracking-tight mb-2">
            {step === 'upload' && t('upload.title.upload')}
            {step === 'mode' && t('upload.title.style')}
            {step === 'category' && t('upload.title.zone')}
            {step === 'analyzing' && t('upload.title.analyzing')}
            {step === 'result' && t('upload.title.result')}
          </h1>
          <p className="text-muted-foreground">
            {step === 'upload' && t('upload.subtitle.upload')}
            {step === 'mode' && t('upload.subtitle.style')}
            {step === 'category' && t('upload.subtitle.zone')}
            {step === 'analyzing' && <span role="status" aria-live="polite">{t('upload.subtitle.analyzing')}</span>}
            {step === 'result' && sourceMode !== 'character_training' && `${t('upload.result.score') || 'Score'}: ${((result?.final_score ?? result?.score) ?? 0).toFixed(1)}/10`}
          </p>
        </div>

        <LocalErrorBoundary name="UploadZone">
        {step === 'upload' && (
          <div className="animate-fade-in space-y-4 max-w-2xl mx-auto">
            {/* V32.10: Source mode toggle (Image / Character / Character Training) */}
            <div className="rounded-2xl border border-border bg-card p-1.5 shadow-sm">
              <div className="grid grid-cols-3 gap-1">
                {([
                  { id: 'image' as const, icon: ImageIconLucide, labelKey: 'upload.source.image.label', descKey: 'upload.source.image.desc' },
                  { id: 'character' as const, icon: UserIcon, labelKey: 'upload.source.character.label', descKey: 'upload.source.character.desc' },
                  { id: 'character_training' as const, icon: Layers, labelKey: 'upload.source.characterTraining.label', descKey: 'upload.source.characterTraining.desc' },
                ]).map(({ id, icon: Icon, labelKey, descKey }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSourceModeChange(id)}
                    aria-pressed={sourceMode === id}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-xl transition-all duration-instant min-h-[80px]",
                      sourceMode === id
                        ? "bg-secondary text-primary border border-primary/30 shadow-lg shadow-primary/10"
                        : "bg-transparent text-muted-foreground hover:bg-muted/30 hover:text-foreground border border-transparent"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-xs font-semibold">{t(labelKey)}</span>
                    <span className="text-[9px] text-muted-foreground leading-tight text-center">
                      {t(descKey)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mode-specific content */}
            {sourceMode === 'image' && (
              <div className="space-y-3">
                <UploadZone onUpload={handleImageUpload} value={imageData || undefined} />
                {imageData && (
                  <>
                    <label className="flex items-start gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={imageConsentChecked}
                        onChange={e => setImageConsentChecked(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-border accent-primary cursor-pointer"
                      />
                      <span className="text-xs text-muted-foreground leading-snug group-hover:text-foreground transition-colors">
                        {t('upload.source.imageConsent')}
                      </span>
                    </label>
                    <div className="flex justify-center">
                      <Button
                        onClick={() => setStep('mode')}
                        disabled={!imageConsentChecked}
                        size="lg"
                        className="gradient-hero text-white font-semibold min-w-[200px] disabled:opacity-40"
                      >
                        {t('common.continue')}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}

            {sourceMode === 'character' && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground text-center">
                  {t('upload.source.character.hint')}
                </p>
                {characterLoading ? (
                  <div className="rounded-xl border border-border p-6 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    <span className="text-sm text-muted-foreground">{t('upload.source.character.loading')}</span>
                  </div>
                ) : (
                  // v35.5: multi-select mode — onToggle + selectedIds
                  <CharacterSelector
                    onToggle={handleCharacterSelect}
                    selectedIds={selectedCharacterIds}
                    mode="character"
                  />
                )}
                {/* v35.5 — Explicit CTA + per-character consent (once per character, localStorage) */}
                {selectedCharacterIds.length > 0 && imageData && !characterLoading && (
                  <div className="space-y-2 pt-1">
                    {characterIdsNeedingConsent.length > 0 && (
                      <label className="flex items-start gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={pendingCharacterConsentChecked}
                          onChange={e => setPendingCharacterConsentChecked(e.target.checked)}
                          className="mt-0.5 h-4 w-4 rounded border-border accent-primary cursor-pointer"
                        />
                        <span className="text-xs text-muted-foreground leading-snug group-hover:text-foreground transition-colors">
                          {t('upload.source.characterConsent')}
                        </span>
                      </label>
                    )}
                    <div className="flex justify-center">
                      <Button
                        onClick={() => { saveCharacterConsents(selectedCharacterIds); setStep('mode'); }}
                        disabled={!allSelectedCharactersConsented}
                        size="lg"
                        className="gradient-hero text-white font-semibold min-w-[220px] disabled:opacity-40"
                      >
                        {selectedCharacterIds.length > 1
                          ? t('upload.source.character.ctaGroup').replace('{{count}}', String(selectedCharacterIds.length))
                          : t('upload.source.character.cta')}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {sourceMode === 'character_training' && (
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground text-center">
                  {t('upload.source.characterTraining.hint')}
                </p>
                <div className="space-y-1">
                  <span className="text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
                    {t('upload.source.characterTraining.step1')}
                  </span>
                  {imageData ? (
                    <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 flex items-center gap-3">
                      <img src={imageData} alt="" className="w-12 h-12 object-cover rounded-lg" />
                      <span className="text-sm text-foreground flex-1">{t('upload.source.characterTraining.imageReady')}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setImageData('')}
                        className="text-xs"
                      >
                        {t('common.change')}
                      </Button>
                    </div>
                  ) : (
                    <UploadZone onUpload={(base64) => setImageData(base64)} value={imageData || undefined} />
                  )}
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
                    {t('upload.source.characterTraining.step2')}
                  </span>
                  {/* Training mode: single-select (onSelect, selectedId) — unchanged */}
                  <CharacterSelector
                    onSelect={handleCharacterSelect}
                    selectedId={selectedCharacterIds[0] ?? undefined}
                    mode="character_training"
                  />
                  {/* Progress gauge for selected character */}
                  {selectedCharacterIds[0] && (
                    <div className="mt-2">
                      <CharacterLockProgress characterId={selectedCharacterIds[0]} showHint compact={false} />
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  {imageData && characterIdsNeedingConsent.length > 0 && (
                    <label className="flex items-start gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={pendingCharacterConsentChecked}
                        onChange={e => setPendingCharacterConsentChecked(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-border accent-primary cursor-pointer"
                      />
                      <span className="text-xs text-muted-foreground leading-snug group-hover:text-foreground transition-colors">
                        {t('upload.source.characterConsent')}
                      </span>
                    </label>
                  )}
                  <div className="flex justify-center">
                    <Button
                      onClick={() => {
                        if (!imageData || !selectedCharacterIds[0]) return;
                        saveCharacterConsents(selectedCharacterIds);
                        handleCharacterTrainingStart(imageData, selectedCharacterIds[0]);
                      }}
                      disabled={!imageData || selectedCharacterIds.length === 0 || !allSelectedCharactersConsented}
                      size="lg"
                      className="gradient-hero text-white font-semibold min-w-[200px] disabled:opacity-40"
                    >
                      {t('upload.source.characterTraining.cta')}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        </LocalErrorBoundary>

        {/* v16.3: Mode/Style step (step 2) — BEFORE Category/Zone */}
        <LocalErrorBoundary name="ModeStep">
        {step === 'mode' && imageData && (
          <div className="max-w-2xl mx-auto space-y-4 animate-fade-in">
            {/* V32.9 — In character-only mode, hide the ref-photo preview
                (the user didn't upload anything; the ref photo is an internal
                anchor only). Show a persona badge instead. */}
            {sourceMode === 'character' ? (
              <div className="max-w-sm mx-auto rounded-2xl border border-primary/30 bg-primary/5 p-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <UserIcon className="w-5 h-5 text-primary" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {t('upload.characterMode.title') || 'Generating from this character'}
                  </p>
                  <p className="text-xs text-muted-foreground leading-tight mt-0.5">
                    {t('upload.characterMode.hint') || 'Identity + style come from the character profile. No source image scoring needed.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="max-w-xs mx-auto relative">
                <div className="absolute top-2 left-2 z-10 bg-secondary/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-secondary-foreground/20">
                  <span className="text-xs font-semibold uppercase">
                    {t('upload.before')}
                  </span>
                </div>
                <div className="mx-auto aspect-square w-full max-w-[260px] sm:max-w-[300px] md:max-w-[340px] overflow-hidden rounded-2xl shadow-elegant">
                  <img
                    src={imageData}
                    alt="Preview"
                    className="w-full h-full object-contain"
                  />
                </div>
                <ImageViewer src={imageData} alt="Preview" />
              </div>
            )}

            {/* Pro Tools: Aspect Ratio & Magic Eraser — kept for character mode
                too (output dimensions still matter; Magic Eraser is no-op when
                no source image is shown but harmless). */}
            <div className="max-w-sm mx-auto space-y-4 p-4 bg-muted/20 rounded-xl border border-border/50">
              <h3 className="text-sm font-semibold text-center mb-3">
                {t('upload.proTools')}
              </h3>
              <AspectRatioSelector
                value={targetAspectRatio}
                onChange={setTargetAspectRatio}
              />
              {sourceMode !== 'character' && (
                <>
                  <div className="border-t border-border/50" />
                  <RemovalTool
                    imageUrl={imageData}
                    removalPoints={removalPoints}
                    onPointsChange={(points) => {
                      setRemovalPoints(points);
                      if (points.length > 0) {
                        setRenderMode('faithful');
                      }
                    }}
                  />
                </>
              )}
            </div>

            {/* DualModeSelector — Mode + Intensity selection */}
            <div>
              <DualModeSelector
                currentMode={renderMode}
                currentIntensity={enhancementMode === 'auto' ? 'balanced' : enhancementMode}
                isCreativeLocked={false} // v28.1: Master Canvas + Creative unlocked — backend handles OUTPAINTING_MIN_STRENGTH independently
                isFaithfulLocked={isFaithfulLocked} // C5 LOT 4: locked in character-only mode (no source image)
                onModeSelect={(mode, intensity) => {
                  setRenderMode(mode);
                  setEnhancementMode(intensity);
                }}
              />
              <BananaModelSelector
                model={bananaModel}
                onSelect={(model) => setBananaModel(model)}
                subscriptionStatus={subscriptionStatus}
              />
            </div>

            {/* P1-14: Variant count selector — before clicking Continue */}
            <div className="flex flex-col items-center gap-2 py-2">
              <p className="text-xs text-muted-foreground">
                {t('enhancementFlow.numberOfResults')}
              </p>
              <div className="flex gap-2">
                {([1, 2, 3, 4] as const).map((n) => (
                  <button
                    key={n}
                    onClick={() => handleRequestedVariantsChange(n)}
                    className={`w-10 h-10 rounded-lg text-sm font-semibold border transition-colors ${
                      requestedVariants === n
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground/70">
                {(() => {
                  const costPerVariant = bananaModel === 'banana-pro' ? 10 : 5; // NB2 pricing 2026-06-12 (BE mirror: enhance-image costPerVariantUnit)
                  const total = costPerVariant * requestedVariants;
                  return `${total} ${t('enhancementFlow.credits')} (${costPerVariant} ${t('enhancementFlow.crPerResult')} × ${requestedVariants})`;
                })()}
              </p>
            </div>

            {/* Slot Picker — Faithful mode only, assign technician per variant slot (v28.x) */}
            {renderMode === 'faithful' && (
              <div className="space-y-2 border border-border/50 rounded-xl p-4 bg-muted/20">
                <p className="text-xs font-medium text-muted-foreground">
                  {language === 'fr' ? 'Techniciens assignés aux variantes' : 'Technicians assigned to variants'}
                </p>
                <div className="space-y-2">
                  {Array.from({ length: requestedVariants }, (_, slotIdx) => {
                    const currentTech: TechnicianSelectionSlug = technicianSlots[slotIdx]?.technician ?? DEFAULT_SLOT_TECHNICIANS[slotIdx];
                    return (
                      <div key={slotIdx} className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground w-6 shrink-0">V{slotIdx + 1}</span>
                        <div className="flex gap-1 flex-wrap">
                          {(Object.keys(TECHNICIAN_LABELS) as TechnicianSlug[]).map(slug => (
                            <button
                              key={slug}
                              type="button"
                              onClick={() => setTechnicianSlots(prev => {
                                const next = buildDefaultSlots(4).map((d, i2) => prev[i2] ?? d);
                                next[slotIdx] = { slotIndex: slotIdx, technician: slug };
                                return next;
                              })}
                              className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
                                currentTech === slug
                                  ? 'bg-primary text-primary-foreground border-primary'
                                  : 'bg-transparent text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                              }`}
                            >
                              {TECHNICIAN_LABELS[slug][language as import('@/lib/translations').Language] ?? TECHNICIAN_LABELS[slug]['en']}
                            </button>
                          ))}
                          {ENABLE_AUTO_TECHNICIAN_UI && (
                            <button
                              key="auto"
                              type="button"
                              onClick={() => setTechnicianSlots(prev => {
                                const next = buildDefaultSlots(4).map((d, i2) => prev[i2] ?? d);
                                next[slotIdx] = { slotIndex: slotIdx, technician: 'auto' };
                                return next;
                              })}
                              className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
                                currentTech === 'auto'
                                  ? 'bg-primary text-primary-foreground border-primary'
                                  : 'bg-transparent text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                              }`}
                            >
                              Auto
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Continue → Category/Zone step */}
            <div className="flex justify-center">
              <Button
                onClick={handleModeConfirm}
                size="lg"
                className="gradient-hero text-white font-semibold min-w-[200px]"
              >
                {t('upload.continue')}
              </Button>
            </div>
          </div>
        )}
        </LocalErrorBoundary>

        {/* v16.3: Category/Zone step (step 3) — AFTER Mode selection */}
        <LocalErrorBoundary name="CategoryStep">
        {step === 'category' && imageData && (
          <div className="space-y-6 animate-fade-in">
            {/* Drawer pour CategorySelector sur mobile */}
            <div className="mx-auto w-full max-w-[320px] sm:max-w-[360px] md:max-w-[420px] lg:max-w-[480px]">
            <div className="block">
              <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
                <DrawerTrigger asChild>
                  <Button
                    className="w-full gradient-hero text-white"
                    size="lg"
                    onClick={() => setDrawerOpen(true)}
                    disabled={creditsLoading}
                  >
                    {creditsLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        {t('common.loading')}
                      </>
                    ) : (
                      t('upload.category.select')
                    )}
                  </Button>
                </DrawerTrigger>
                <DrawerContent className="max-h-[90vh]">
                  {/* P0.10 — sr-only DrawerTitle satisfies Radix a11y requirement without altering mobile UX */}
                  <DrawerTitle className="sr-only">
                    {t('upload.title.zone')}
                  </DrawerTitle>
                  <div className="h-[70vh] overflow-y-auto px-4 py-6">
                    <CategorySelector onSelect={handleCategorySelect} renderMode={renderMode} lockedToGroup={selectedCharacterIds.length > 1} />
                  </div>
                </DrawerContent>
              </Drawer>
            </div>
            </div>

            {/* CategorySelector normal sur desktop */}
            <div className="hidden">
              <CategorySelector onSelect={handleCategorySelect} renderMode={renderMode} lockedToGroup={selectedCharacterIds.length > 1} />
            </div>
          </div>
        )}
        </LocalErrorBoundary>

        <LocalErrorBoundary name="AnalyzingStep">
        {step === 'analyzing' && (
          <Card className="max-w-2xl mx-auto p-4 sm:p-8 md:p-12 space-y-6 animate-fade-in">
            {/* 3.17: Cinematic AI loading sequence */}
            <PrestigeLoader
              category={category}
              elapsedSeconds={analysisProgress.elapsedSeconds}
              status={analysisProgress.status as 'analyzing' | 'retrying' | 'compressing'}
              attempt={analysisProgress.attempt}
              maxAttempts={analysisProgress.maxAttempts}
            />
          </Card>
        )}
        </LocalErrorBoundary>

        <LocalErrorBoundary name="Results">
        {step === 'result' && result && sourceMode === 'character' && (
          // V32.10 — render-level gate to suppress the brief flash of the ref photo
          // before the auto-skip useEffect fires. In Character mode, show only a
          // discreet loader (the navigation will fire on the same render cycle).
          <div className="max-w-2xl mx-auto p-8 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">{t('upload.source.character.loading') || 'Préparation...'}</p>
          </div>
        )}
        {step === 'result' && result && sourceMode === 'character_training' && selectedCharacterIds[0] && (
          <CharacterTrainingResult
            characterId={selectedCharacterIds[0]}
            onTrainMore={handleTrainMore}
            onDone={handleReset}
          />
        )}
        {step === 'result' && result && sourceMode !== 'character' && sourceMode !== 'character_training' && (
          <div className="max-w-2xl mx-auto space-y-6 p-4">
            <Card className="p-6">
              <Tabs defaultValue="summary" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-6">
                  <TabsTrigger value="summary">📸 {t('upload.result.tabs.summary')}</TabsTrigger>
                  <TabsTrigger value="scores">📊 {t('upload.result.tabs.scores')}</TabsTrigger>
                  <TabsTrigger value="advice">✨ {t('upload.result.combisTab')}</TabsTrigger>
                </TabsList>

                <TabsContent value="summary" className="space-y-4">
                  <div className="relative w-full max-w-[300px] mx-auto overflow-hidden rounded-lg border-2 border-border">
                    <img
                      src={imageData}
                      alt="Original"
                      className="w-full max-h-[32dvh] sm:max-h-[36dvh] md:max-h-[40dvh] object-contain"
                    />
                    <ImageViewer src={imageData} alt="Original" />
                  </div>

                  <div className="flex justify-center py-4">
                    <CompactScoreCard
                      score={result.final_score || result.score || 0}
                      label={t('upload.result.score') || 'Score'}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="scores" className="space-y-4">
                  <ScoreBreakdown
                    themeScore={result.theme_relevance}
                    technicalScore={result.technical_quality}
                    aestheticScore={result.aesthetic_appeal}
                    preservationScore={result.identity_preservation}
                    finalScore={result.final_score || result.score || 0}
                    showLegacyScore={
                      !Number.isFinite(result.theme_relevance) ||
                      !Number.isFinite(result.technical_quality) ||
                      !Number.isFinite(result.aesthetic_appeal) ||
                      !Number.isFinite(result.identity_preservation)
                    }
                    quantumScores={result.quantum_scores || null}
                    contextWeights={result.contextualWeights}
                    sourceMode={sourceMode}
                  />
                </TabsContent>

                <TabsContent value="advice" className="space-y-4">
                  {renderMode === 'faithful' ? (
                    /* Faithful mode: show selected technician plans, never Creative recipe names */
                    <div className="space-y-3">
                      <p className="text-xs font-medium text-muted-foreground">
                        {language === 'fr' ? 'Techniciens sélectionnés' : language === 'de' ? 'Ausgewählte Techniker' : language === 'es' ? 'Técnicos seleccionados' : language === 'it' ? 'Tecnici selezionati' : language === 'pt' ? 'Técnicos selecionados' : 'Selected technicians'}
                      </p>
                      {Array.from({ length: requestedVariants }, (_, slotIdx) => {
                        const slugRaw: TechnicianSelectionSlug = technicianSlots[slotIdx]?.technician ?? DEFAULT_SLOT_TECHNICIANS[slotIdx];
                        const lang = language as import('@/lib/translations').Language;
                        // B3 Card/Label Truth Invariant: auto slot → show "Auto", never fall back to default technician
                        const techName = slugRaw === 'auto'
                          ? 'Auto'
                          : (TECHNICIAN_LABELS[slugRaw]?.[lang] ?? TECHNICIAN_LABELS[slugRaw]?.['en'] ?? slugRaw);
                        const catLabel = TECHNICIAN_CATEGORY_LABEL[lang] ?? TECHNICIAN_CATEGORY_LABEL['en'];
                        // UI Directive Explanation (2026-07-02): display-only line derived
                        // from quantum_scores — zero generation impact, B3 Auto invariant kept.
                        const explanation = getTechnicianExplanation(result.quantum_scores, slugRaw, lang, techName);
                        return (
                          <div key={slotIdx} className="flex flex-col gap-1.5 p-3 rounded-lg border bg-muted/30">
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-muted-foreground w-6 shrink-0 font-mono">V{slotIdx + 1}</span>
                              <span className="text-sm font-medium">{catLabel} — {techName}</span>
                            </div>
                            <p className="text-xs text-muted-foreground leading-snug pl-9">{explanation}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : dynamicStrategies && dynamicStrategies.length > 0 ? (
                    <>
                      <p className="text-xs text-muted-foreground">{t('upload.result.analysisSuggestionsHint')}</p>
                      <AnalyticalBlocksDisplay
                        blocks={generateAnalyticalBlocks(
                          dynamicStrategies,
                          result?.contextualWeights || DEFAULT_WEIGHTS,
                          category,
                          subCategory,
                          derivatives[0],
                          result.auto_chosen_mode || enhancementMode,
                          {
                            theme: result.theme_relevance,
                            technical: result.technical_quality,
                            aesthetic: result.aesthetic_appeal,
                            preservation: result.identity_preservation,
                            final: result.final_score || result.score
                          }
                        )}
                      />
                    </>
                  ) : (
                    <p className="text-center text-muted-foreground">{t('upload.result.noStrategy')}</p>
                  )}
                </TabsContent>
              </Tabs>

              <Button
                onClick={() => {
                  // P0.8 Case B: if user cannot afford the generation, show paywall before any GPU call
                  if (!isAdmin && credits !== null) {
                    const costPerVariant = bananaModel === 'banana-pro' ? 10 : 5; // NB2 pricing 2026-06-12 (BE mirror: enhance-image costPerVariantUnit)
                    const totalCost = costPerVariant * requestedVariants;
                    if (credits < totalCost) {
                      setShowEarlyPaywall(true);
                      return;
                    }
                  }
                  navigate('/enhance/' + result.historyId, {
                    state: {
                      historyId: result.historyId,
                      originalImageUrl: originalImageUrl || imageData,
                      category: category,
                      subCategory: subCategory,
                      derivatives: derivatives,
                      derivativeWeights: derivativeWeights,
                      advice: result.advice,
                      dynamicStrategies: dynamicStrategies,
                      precomputedStrategies: dynamicStrategies,
                      originalScore: result.final_score || result.score,
                      // 🔌 v19.0: Pass full analysisData bridge — technical_diagnosis → isBlurrySource in backend
                      analysisData: result.detected_skin_tone || result.lighting_conditions || result.technical_diagnosis ? {
                        detected_skin_tone: result.detected_skin_tone,
                        lighting_conditions: result.lighting_conditions,
                        technical_diagnosis: result.technical_diagnosis,
                      } : undefined,
                      // 🔬 v12.9.4: Pass legacy scores for fallback
                      originalTheme: result.theme_relevance,
                      originalTechnical: result.technical_quality,
                      originalAesthetic: result.aesthetic_appeal,
                      originalPreservation: result.identity_preservation,
                      // 🔬 v12.9.4: Pass Quantum Scores (16 atomic sub-criteria) for accurate refinement
                      // Fallback: if quantum scoring failed in analyze-image, build from legacy 4 scores
                      initialQuantumScores: result.quantum_scores || convertLegacyToEvaluationScores({
                        theme_relevance: result.theme_relevance,
                        technical_quality: result.technical_quality,
                        aesthetic_appeal: result.aesthetic_appeal,
                        identity_preservation: result.identity_preservation,
                        final_score: result.final_score ?? result.score,
                      }),
                      enhancementMode: enhancementMode,
                      renderMode: renderMode,
                      bananaModel: bananaModel, // 🍌 Pass banana model to EnhancementFlow
                      // Pro Tools v9.6
                      targetAspectRatio: targetAspectRatio,
                      removalPoints: removalPoints,
                      // C5 LOT 4: Character Lock B.2 hybrid context
                      sourceMode: sourceMode,
                      characterId: selectedCharacterIds[0] ?? undefined,
                      characterIds: selectedCharacterIds.length > 1 ? selectedCharacterIds : undefined,
                      autoStart: true,
                      // Slot Picker: forward user-selected technician assignments (Faithful only, v28.x)
                      ...(renderMode === 'faithful' ? { technicianSlots: technicianSlots.slice(0, requestedVariants) } : {}),
                    }
                  });
                }}
                className="w-full mt-4"
                size="lg"
              >
                {t('upload.result.enhanceButton') || '🚀 Générer les Améliorations'}
              </Button>
            </Card>

            <Button
              onClick={handleReset}
              variant="outline"
              className="w-full"
              size="lg"
            >
              {t('upload.analyzeAnother')}
            </Button>
          </div>
        )}
        </LocalErrorBoundary>
      </main>
      </LocalErrorBoundary>

      <LocalErrorBoundary name="MobileNav">
        <MobileNav />
      </LocalErrorBoundary>

      {/* V32.8 wire-up — Onboarding nudge post-analyze image-only */}
      <CharacterCreatePromptDialog
        open={characterCreatePrompt.open}
        onCreate={handleCreateCharacterFromPrompt}
        onLater={() => characterCreatePrompt.dismiss(true)}
      />

      {/* P0.8 Case B: early paywall when credits insufficient before generation */}
      <FreemiumPaywallDialog
        open={showEarlyPaywall}
        onOpenChange={setShowEarlyPaywall}
        variant="caseB"
      />
      {isMobileDebugEnabled() && <MobileDebugBar />}
    </div>
  );
};

export default Upload;
