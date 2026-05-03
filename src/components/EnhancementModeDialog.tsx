import { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Flame, Scale, Leaf, Zap, Sparkles, Monitor, Image, Gem, Lock } from "lucide-react";
import { ScoringModeToggle } from "@/components/ScoringModeToggle";
import { BananaModelSelector, type BananaModel } from "@/components/BananaModelSelector";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCredits } from "@/hooks/useCredits";
import { useLanguage } from "@/contexts/LanguageContext";

interface EnhancementModeDialogProps {
  open: boolean;
  onSelect: (mode: 'intense' | 'balanced' | 'subtle' | 'auto', renderMode: 'faithful' | 'creative', bananaModel?: BananaModel) => void;
  onCancel?: () => void;
  category?: string;
  isCreativeLocked?: boolean; // v15.2: Lock Creative when Master Canvas is active (aspect ratio / removal points)
  isFaithfulLocked?: boolean; // C5 LOT 4: Lock Faithful in character-only mode (no source image to restore)
  // v16.2: Detail level selector for ESRGAN upscaling
  detailLevel?: 'standard' | 'high' | 'ultra';
  onDetailLevelChange?: (level: 'standard' | 'high' | 'ultra') => void;
}

export const EnhancementModeDialog = ({ open, onSelect, onCancel, category, isCreativeLocked = false, isFaithfulLocked = false, detailLevel = 'standard', onDetailLevelChange }: EnhancementModeDialogProps) => {
  const [renderMode, setRenderMode] = useState<'faithful' | 'creative'>('faithful');
  const [bananaModel, setBananaModel] = useState<BananaModel>('banana');
  const [recommendedMode, setRecommendedMode] = useState<string | null>(null);
  const [recommendedIntensity, setRecommendedIntensity] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number>(0);
  const { toast } = useToast();
  const { subscriptionStatus, isPremium } = useCredits();
  const { t } = useLanguage();
  // Pro access = all paid tiers (essential/pro/elite/trialing) — v10 pricing
  const hasProAccess = isPremium;

  // v15.2: Force faithful when creative is locked (Master Canvas active)
  useEffect(() => {
    if (isCreativeLocked && renderMode === 'creative') {
      setRenderMode('faithful');
    }
  }, [isCreativeLocked, open]);

  // C5 LOT 4: Force creative when faithful is locked (character-only mode)
  useEffect(() => {
    if (isFaithfulLocked && renderMode === 'faithful') {
      setRenderMode('creative');
    }
  }, [isFaithfulLocked, open]);

  // 🎯 PHASE 6C: Charger les préférences utilisateur au montage
  useEffect(() => {
    if (!open || !category) return;

    const loadPreferences = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('user_enhancement_preferences')
          .select('*')
          .eq('user_id', user.id)
          .eq('category', category)
          .maybeSingle();

        if (error) {
          console.error('[EnhancementModeDialog] Error loading preferences:', error);
          return;
        }

        if (data && data.total_enhancements >= 3) {
          setRecommendedMode(data.preferred_render_mode || null);
          setRecommendedIntensity(data.preferred_intensity || null);
          setConfidence(Math.min(data.total_enhancements / 10, 1.0));
          
          if (import.meta.env.DEV) console.log('[EnhancementModeDialog] Loaded preferences:', {
            mode: data.preferred_render_mode,
            intensity: data.preferred_intensity,
            enhancements: data.total_enhancements
          });

          // Auto-sélectionner le mode recommandé (informatif seulement)
          // Note: Ne PAS forcer renderMode ici — l'utilisateur choisit via le toggle
          // Le mode subtle forcera 'faithful' au moment du clic
        }
      } catch (error) {
        console.error('[EnhancementModeDialog] Unexpected error:', error);
      }
    };

    loadPreferences();
  }, [open, category]);

  return (
    <AlertDialog open={open} onOpenChange={(v) => { if (!v && onCancel) onCancel(); }}>
      <AlertDialogContent className="max-w-[85vw] sm:max-w-md mx-auto max-h-[75vh] overflow-y-auto p-3 sm:p-4 glass-card">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg sm:text-xl text-center mb-3 sm:mb-4">
            {t('enhancement.mode.dialog.title')}
          </AlertDialogTitle>
          <AlertDialogDescription className="sr-only">
            {t('enhancement.mode.dialog.description')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        {/* 🎯 PHASE 6C: Afficher recommandations basées sur historique */}
        {recommendedMode && recommendedIntensity && confidence > 0.3 && (
          <div className="mb-3 p-2 bg-info-bg dark:bg-info/10 border border-info/30 dark:border-info/50 rounded-lg flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-info shrink-0 mt-0.5" />
            <div className="text-xs text-foreground">
              <strong>{t('enhancement.mode.suggestions.header')}</strong> {recommendedMode === 'creative' ? t('scoring.creative') : t('scoring.faithful')} + {recommendedIntensity === 'intense' ? t('enhancement.mode.intense.label') : recommendedIntensity === 'balanced' ? t('enhancement.mode.balanced.label') : t('enhancement.mode.subtle.label')}
              <span className="text-info"> ({t('enhancement.mode.suggestions.confidence')}: {(confidence * 100).toFixed(0)}%)</span>
            </div>
          </div>
        )}
        
        {/* 🎯 PHASE 4: Type de rendu et notation */}
        <div className="mb-4">
          <ScoringModeToggle
            mode={renderMode}
            onToggle={(mode) => setRenderMode(mode)}
            isCreativeLocked={isCreativeLocked}
            isFaithfulLocked={isFaithfulLocked}
          />

          {/* 🍌 Modèle de génération (Banana / Banana Pro) */}
          <BananaModelSelector
            model={bananaModel}
            onSelect={(model) => setBananaModel(model)}
            subscriptionStatus={subscriptionStatus}
          />

          {/* A13/BU2: Upload tips for Creative mode */}
          {renderMode === 'creative' && (
            <div className="mt-2 p-3 bg-warning-bg dark:bg-warning/10 border border-warning/30 dark:border-warning/20 rounded-lg">
              <p className="text-xs text-foreground font-medium mb-1">{t('uploadTips.title')}</p>
              <ul className="text-[11px] text-muted-foreground space-y-0.5 list-disc pl-3">
                <li>{t('uploadTips.tip1')}</li>
                <li>{t('uploadTips.tip2')}</li>
              </ul>
            </div>
          )}

          {/* v16.2: Detail level selector for ESRGAN upscaling */}
          <div className="space-y-2 mt-4">
            <label className="text-sm font-medium">{t('detailLevel.label')}</label>
            <div className="grid grid-cols-3 gap-2 p-1 bg-muted/30 rounded-lg">
              <Button
                type="button"
                variant={detailLevel === 'standard' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onDetailLevelChange?.('standard')}
                className={`flex items-center justify-center gap-1.5 h-auto py-2 transition-all ${
                  detailLevel === 'standard'
                    ? 'bg-foreground text-background hover:bg-foreground/90'
                    : 'hover:bg-muted border border-transparent'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <div className="text-left">
                  <div className="text-xs font-semibold">{t('detailLevel.standard')}</div>
                  <div className="text-[10px] opacity-70">{t('detailLevel.standardTag')}</div>
                </div>
              </Button>

              <Button
                type="button"
                variant={detailLevel === 'high' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => {
                  if (hasProAccess) onDetailLevelChange?.('high');
                  else toast({ title: t('detailLevel.premiumRequired'), variant: 'destructive' });
                }}
                className={`flex items-center justify-center gap-1.5 h-auto py-2 transition-all ${
                  detailLevel === 'high'
                    ? 'bg-gradient-to-r from-primary to-info text-white border-transparent shadow-lg shadow-primary/20'
                    : hasProAccess
                      ? 'hover:bg-muted border border-transparent'
                      : 'opacity-60 cursor-pointer hover:bg-muted/50 border border-transparent'
                }`}
              >
                <Image className="w-3.5 h-3.5" />
                <div className="text-left flex items-center gap-1">
                  <div>
                    <div className="text-xs font-semibold">{t('detailLevel.high')}</div>
                    <div className="text-[10px] opacity-70">HD / 2K</div>
                  </div>
                  {!hasProAccess && <Lock className="w-3 h-3" />}
                </div>
              </Button>

              <Button
                type="button"
                variant={detailLevel === 'ultra' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => {
                  if (hasProAccess) onDetailLevelChange?.('ultra');
                  else toast({ title: t('detailLevel.premiumRequired'), variant: 'destructive' });
                }}
                className={`flex items-center justify-center gap-1.5 h-auto py-2 transition-all ${
                  detailLevel === 'ultra'
                    ? 'bg-gradient-to-r from-accent to-primary text-white border-transparent shadow-lg shadow-accent/20'
                    : hasProAccess
                      ? 'hover:bg-muted border border-transparent'
                      : 'opacity-60 cursor-pointer hover:bg-muted/50 border border-transparent'
                }`}
              >
                <Gem className="w-3.5 h-3.5" />
                <div className="text-left flex items-center gap-1">
                  <div>
                    <div className="text-xs font-semibold">{t('detailLevel.ultra')}</div>
                    <div className="text-[10px] opacity-70">Pro / 4K</div>
                  </div>
                  {!hasProAccess && <Lock className="w-3 h-3" />}
                </div>
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground leading-tight">
              {detailLevel === 'standard' ? t('detailLevel.standardDescription')
                : detailLevel === 'high' ? t('detailLevel.highDescription')
                : t('detailLevel.ultraDescription')}
            </p>
          </div>
        </div>
        
        <div className="space-y-2 sm:space-y-3">
          {/* MODE AUTOMATIQUE */}
          <Button
            variant="outline"
            className="w-full h-auto py-3 px-3 sm:py-4 sm:px-4 flex flex-col items-start gap-1.5 hover:bg-info/10 hover:border-info transition-all border-2 border-info/30 btn-interactive"
            onClick={() => onSelect('auto', renderMode, bananaModel)}
          >
            <div className="flex items-center gap-3 w-full">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-info shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm sm:text-base text-foreground flex items-center gap-2">
                  {t('enhancement.mode.auto.label')}
                  <span className="text-[10px] sm:text-xs bg-info/20 text-info px-1.5 py-0.5 rounded">{t('enhancement.mode.auto.badge')}</span>
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">{t('enhancement.mode.auto.description')}</div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-muted-foreground pl-7">
              → {t('enhancement.mode.auto.helper')}
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full h-auto py-3 px-3 sm:py-4 sm:px-4 flex flex-col items-start gap-1.5 hover:bg-destructive/10 hover:border-destructive transition-all btn-interactive"
            onClick={() => onSelect('intense', renderMode, bananaModel)}
          >
            <div className="flex items-center gap-3 w-full">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-destructive shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm sm:text-base text-foreground">{t('enhancement.mode.intense.label')}</div>
                <div className="text-xs sm:text-sm text-muted-foreground">{t('enhancement.mode.intense.description')}</div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-muted-foreground pl-7">
              → {t('enhancement.mode.intense.helper')}
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full h-auto py-3 px-3 sm:py-4 sm:px-4 flex flex-col items-start gap-1.5 hover:bg-primary/10 hover:border-primary transition-all border-2 border-primary/50 btn-interactive"
            onClick={() => onSelect('balanced', renderMode, bananaModel)}
          >
            <div className="flex items-center gap-3 w-full">
              <Scale className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm sm:text-base text-foreground flex items-center gap-2">
                  {t('enhancement.mode.balanced.label')}
                  <span className="text-[10px] sm:text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded">{t('enhancement.mode.balanced.badge')}</span>
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">{t('enhancement.mode.balanced.description')}</div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-muted-foreground pl-7">
              → {t('enhancement.mode.balanced.helper')}
            </div>
          </Button>

          <Button
            variant="outline"
            disabled={isFaithfulLocked}
            className={`w-full h-auto py-3 px-3 sm:py-4 sm:px-4 flex flex-col items-start gap-1.5 transition-all btn-interactive ${
              isFaithfulLocked
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:bg-secondary/10 hover:border-secondary'
            }`}
            onClick={() => !isFaithfulLocked && onSelect('subtle', 'faithful', bananaModel)}
          >
            <div className="flex items-center gap-3 w-full">
              <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-secondary shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm sm:text-base text-foreground flex items-center gap-1.5">
                  {t('enhancement.mode.subtle.label')}
                  {isFaithfulLocked && <Lock className="w-3 h-3 text-muted-foreground" />}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">{t('enhancement.mode.subtle.description')}</div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-muted-foreground pl-7">
              → {t('enhancement.mode.subtle.helper')}
            </div>
          </Button>
        </div>

        <AlertDialogFooter className="mt-3">
          <AlertDialogCancel className="w-full" onClick={() => onCancel?.()}>
            {t('common.cancel')}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
