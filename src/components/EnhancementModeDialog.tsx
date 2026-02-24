import { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Flame, Scale, Leaf, Zap, Sparkles } from "lucide-react";
import { ScoringModeToggle } from "@/components/ScoringModeToggle";
import { BananaModelSelector, type BananaModel } from "@/components/BananaModelSelector";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCredits } from "@/hooks/useCredits";

interface EnhancementModeDialogProps {
  open: boolean;
  onSelect: (mode: 'intense' | 'balanced' | 'subtle' | 'auto', renderMode: 'faithful' | 'creative', bananaModel?: BananaModel) => void;
  category?: string;
  isCreativeLocked?: boolean; // v15.2: Lock Creative when Master Canvas is active (aspect ratio / removal points)
}

export const EnhancementModeDialog = ({ open, onSelect, category, isCreativeLocked = false }: EnhancementModeDialogProps) => {
  const [renderMode, setRenderMode] = useState<'faithful' | 'creative'>('faithful');
  const [bananaModel, setBananaModel] = useState<BananaModel>('banana');
  const [recommendedMode, setRecommendedMode] = useState<string | null>(null);
  const [recommendedIntensity, setRecommendedIntensity] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number>(0);
  const { toast } = useToast();
  const { subscriptionStatus } = useCredits();

  // v15.2: Force faithful when creative is locked (Master Canvas active)
  useEffect(() => {
    if (isCreativeLocked && renderMode === 'creative') {
      setRenderMode('faithful');
    }
  }, [isCreativeLocked, open]);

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
          
          console.log('[EnhancementModeDialog] ✅ Loaded preferences:', {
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
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-[85vw] sm:max-w-md mx-auto max-h-[75vh] overflow-y-auto p-3 sm:p-4">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg sm:text-xl text-center mb-3 sm:mb-4">
            Quel style d'amélioration préférez-vous ?
          </AlertDialogTitle>
          <AlertDialogDescription className="sr-only">
            Choisissez le mode d'amélioration adapté à vos besoins
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        {/* 🎯 PHASE 6C: Afficher recommandations basées sur historique */}
        {recommendedMode && recommendedIntensity && confidence > 0.3 && (
          <div className="mb-3 p-2 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <div className="text-xs text-blue-900 dark:text-blue-100">
              <strong>Suggestion basée sur votre historique :</strong> Mode {recommendedMode === 'creative' ? 'Créatif' : 'Fidèle'} + {recommendedIntensity === 'intense' ? 'Intense' : recommendedIntensity === 'balanced' ? 'Équilibré' : 'Subtil'} 
              <span className="text-blue-600 dark:text-blue-400"> (confiance: {(confidence * 100).toFixed(0)}%)</span>
            </div>
          </div>
        )}
        
        {/* 🎯 PHASE 4: Type de rendu et notation */}
        <div className="mb-4">
          <ScoringModeToggle
            mode={renderMode}
            onToggle={(mode) => setRenderMode(mode)}
            isCreativeLocked={isCreativeLocked}
          />

          {/* 🍌 Modèle de génération (Banana / Banana Pro) */}
          <BananaModelSelector
            model={bananaModel}
            onSelect={(model) => setBananaModel(model)}
            subscriptionStatus={subscriptionStatus}
          />
        </div>
        
        <div className="space-y-2 sm:space-y-3">
          {/* MODE AUTOMATIQUE */}
          <Button
            variant="outline"
            className="w-full h-auto py-3 px-3 sm:py-4 sm:px-4 flex flex-col items-start gap-1.5 hover:bg-blue-500/10 hover:border-blue-500 transition-all border-2 border-blue-500/30"
            onClick={() => onSelect('auto', renderMode, bananaModel)}
          >
            <div className="flex items-center gap-3 w-full">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm sm:text-base text-foreground flex items-center gap-2">
                  AUTOMATIQUE
                  <span className="text-[10px] sm:text-xs bg-blue-500/20 text-blue-500 px-1.5 py-0.5 rounded">IA adaptative</span>
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">Le système choisit le meilleur mode</div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-muted-foreground pl-7">
              → Analyse le score et adapte automatiquement
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full h-auto py-3 px-3 sm:py-4 sm:px-4 flex flex-col items-start gap-1.5 hover:bg-destructive/10 hover:border-destructive transition-all"
            onClick={() => onSelect('intense', renderMode, bananaModel)}
          >
            <div className="flex items-center gap-3 w-full">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-destructive shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm sm:text-base text-foreground">INTENSE</div>
                <div className="text-xs sm:text-sm text-muted-foreground">Transformations audacieuses et visibles</div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-muted-foreground pl-7">
              → Gains significatifs (+1.75 à +2.5 pts attendus)
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full h-auto py-3 px-3 sm:py-4 sm:px-4 flex flex-col items-start gap-1.5 hover:bg-primary/10 hover:border-primary transition-all border-2 border-primary/50"
            onClick={() => onSelect('balanced', renderMode, bananaModel)}
          >
            <div className="flex items-center gap-3 w-full">
              <Scale className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm sm:text-base text-foreground flex items-center gap-2">
                  ÉQUILIBRÉ
                  <span className="text-[10px] sm:text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded">Recommandé</span>
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">Juste milieu entre qualité et fidélité</div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-muted-foreground pl-7">
              → Gains modérés (+1.25 à +2 pts attendus)
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full h-auto py-3 px-3 sm:py-4 sm:px-4 flex flex-col items-start gap-1.5 hover:bg-secondary/10 hover:border-secondary transition-all"
            onClick={() => onSelect('subtle', 'faithful', bananaModel)}
          >
            <div className="flex items-center gap-3 w-full">
              <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-secondary shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm sm:text-base text-foreground">SUBTIL</div>
                <div className="text-xs sm:text-sm text-muted-foreground">Améliorations discrètes, proche de l'original</div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-muted-foreground pl-7">
              → Gains discrets (+0.75 à +1.5 pts attendus)
            </div>
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};
