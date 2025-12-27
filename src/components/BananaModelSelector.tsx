import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";

export type BananaModel = 'banana' | 'banana-pro';

interface BananaModelSelectorProps {
  model: BananaModel;
  onSelect: (model: BananaModel) => void;
  subscriptionStatus: string; // 'freemium' | 'basic' | 'standard' | 'pro'
}

/**
 * Selector for image generation model
 * - Nano Banana: Standard model (available to all)
 * - FLUX 2 MAX: Premium next-gen model via Replicate (Standard/Pro only)
 *
 * v9.10.2: Restored Nano Banana as standard, FLUX 2 MAX as premium
 */
export const BananaModelSelector = ({
  model,
  onSelect,
  subscriptionStatus
}: BananaModelSelectorProps) => {
  const navigate = useNavigate();

  // Check if user has access to FLUX 2 MAX (Standard or Pro subscription)
  const hasFluxAccess = ['standard', 'pro', 'admin'].includes(subscriptionStatus?.toLowerCase() || '');

  const handleFluxMaxClick = () => {
    if (hasFluxAccess) {
      onSelect('banana-pro'); // Internal value stays 'banana-pro' for state compatibility
    } else {
      // Redirect to plans page for upgrade
      navigate('/plans');
    }
  };

  return (
    <div className="space-y-2 mt-4">
      <Label className="text-sm font-medium">Modèle de génération</Label>

      <div className="grid grid-cols-2 gap-2 p-1 bg-muted/30 rounded-lg">
        {/* Nano Banana (Standard) */}
        <Button
          type="button"
          variant={model === 'banana' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onSelect('banana')}
          className={`flex items-center justify-center gap-2 h-auto py-2 transition-all ${
            model === 'banana'
              ? 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white'
              : 'hover:bg-muted'
          }`}
        >
          <span className="text-lg">🍌</span>
          <div className="text-left">
            <div className="text-xs font-semibold">Nano Banana</div>
          </div>
        </Button>

        {/* FLUX 2 MAX (Premium) */}
        <Button
          type="button"
          variant={model === 'banana-pro' ? 'default' : 'ghost'}
          size="sm"
          onClick={handleFluxMaxClick}
          className={`flex items-center justify-center gap-2 h-auto py-2 transition-all ${
            model === 'banana-pro'
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : hasFluxAccess
                ? 'hover:bg-muted'
                : 'opacity-60 cursor-pointer hover:bg-muted/50'
          }`}
        >
          <span className="text-lg">🌲🌲</span>
          <div className="text-left flex items-center gap-1">
            <div className="text-xs font-semibold">FLUX 2 MAX</div>
            {!hasFluxAccess && <Lock className="w-3 h-3" />}
          </div>
        </Button>
      </div>

      {/* Explanatory text */}
      <p className="text-[10px] text-muted-foreground leading-tight">
        {model === 'banana'
          ? '🍌 Nano Banana - Modèle standard fiable'
          : hasFluxAccess
            ? '🌲🌲 FLUX 2 MAX - Modèle next-gen haute qualité'
            : '🔒 Passez à Standard ou Pro pour débloquer FLUX 2 MAX'
        }
      </p>
    </div>
  );
};
