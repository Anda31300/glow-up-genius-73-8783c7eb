import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Lock, Cpu, Layers } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

export type BananaModel = 'banana' | 'banana-pro';

interface BananaModelSelectorProps {
  model: BananaModel;
  onSelect: (model: BananaModel) => void;
  subscriptionStatus: string;
}

/**
 * BananaModelSelector - v16.3 Theme-Aware
 * Emojis replaced by Lucide icons. Colors use CSS vars only.
 */
export const BananaModelSelector = ({
  model,
  onSelect,
  subscriptionStatus
}: BananaModelSelectorProps) => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  // Nano Banana 2 = Pro+ tiers (not Essential/trial/freemium) — NB2 pricing 2026-06-12
  // Mirror of the backend NB2_ALLOWED_TIERS gate in enhance-image (server is authoritative).
  // 'ultra' added: highest tier was missing from the legacy v10 gate.
  const hasFluxAccess = ['pro', 'elite', 'standard', 'ultra'].includes(subscriptionStatus?.toLowerCase() || '');

  const handleFluxMaxClick = () => {
    if (hasFluxAccess) {
      onSelect('banana-pro');
    } else {
      navigate('/plans');
    }
  };

  return (
    <div className="space-y-2 mt-4">
      <Label className="text-sm font-medium">{t('bananaModel.label')}</Label>

      <div className="grid grid-cols-2 gap-2 p-1 bg-muted/30 rounded-lg">
        {/* Nano Banana (Standard) */}
        <Button
          type="button"
          variant={model === 'banana' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onSelect('banana')}
          className={`flex items-center justify-center gap-2 h-auto py-2 transition-all ${
            model === 'banana'
              ? 'bg-foreground text-background hover:bg-foreground/90 border border-border/20'
              : 'hover:bg-muted border border-transparent'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <div className="text-left">
            <div className="text-xs font-semibold">Nano Banana</div>
            <div className="text-[9px] opacity-70">5 cr</div>
          </div>
        </Button>

        {/* Nano Banana 2 (Premium — internal value stays 'banana-pro') */}
        <Button
          type="button"
          variant={model === 'banana-pro' ? 'default' : 'ghost'}
          size="sm"
          onClick={handleFluxMaxClick}
          className={`flex items-center justify-center gap-2 h-auto py-2 transition-all ${
            model === 'banana-pro'
              ? 'bg-gradient-to-r from-primary to-accent text-white border-transparent shadow-lg shadow-primary/20'
              : hasFluxAccess
                ? 'hover:bg-muted border border-transparent'
                : 'opacity-60 cursor-pointer hover:bg-muted/50 border border-transparent'
          }`}
        >
          <Layers className="w-4 h-4" />
          <div className="text-left">
            <div className="flex items-center gap-1">
              <div className="text-xs font-semibold">Nano Banana 2</div>
              {!hasFluxAccess && <Lock className="w-3 h-3" />}
            </div>
            <div className="text-[9px] opacity-70">10 cr</div>
          </div>
        </Button>
      </div>

      <p className="text-[10px] text-muted-foreground leading-tight">
        {model === 'banana'
          ? t('bananaModel.nanoBananaDescription')
          : hasFluxAccess
            ? t('bananaModel.fluxMaxDescription')
            : t('bananaModel.fluxMaxLocked')
        }
      </p>
    </div>
  );
};
