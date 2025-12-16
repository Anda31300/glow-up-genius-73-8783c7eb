import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sparkles, Lock, Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCredits } from "@/hooks/useCredits";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface MagicEditButtonProps {
  variantUrl: string;
  variantIndex: number;
  historyId?: string;
  onEditComplete?: (newVariant: {
    url: string;
    strategy: {
      name: string;
      description: string;
      type: string;
    };
    index: number;
  }) => void;
}

export const MagicEditButton = ({
  variantUrl,
  variantIndex,
  historyId,
  onEditComplete
}: MagicEditButtonProps) => {
  const { t, language } = useLanguage();
  const { isAdmin, isPremium } = useCredits();
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [strength, setStrength] = useState([0.65]);
  const [isLoading, setIsLoading] = useState(false);

  const hasAccess = isAdmin || isPremium;

  const handleLockedClick = () => {
    toast.error(
      language === 'fr'
        ? "Fonctionnalité Premium"
        : "Premium Feature",
      {
        description: language === 'fr'
          ? "Magic Edit est réservé aux utilisateurs Premium et Admin."
          : "Magic Edit is available for Premium and Admin users only.",
        action: {
          label: language === 'fr' ? "Voir les offres" : "View plans",
          onClick: () => window.location.href = '/plans'
        }
      }
    );
  };

  const handleSubmit = async (e?: React.MouseEvent | React.KeyboardEvent) => {
    // Prevent any form submission or navigation
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!prompt.trim()) {
      toast.error(
        language === 'fr'
          ? "Veuillez décrire la modification souhaitée"
          : "Please describe the desired modification"
      );
      return;
    }

    setIsLoading(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;

      if (!token) {
        throw new Error("Not authenticated");
      }

      const response = await supabase.functions.invoke('magic-edit', {
        body: {
          sourceImageUrl: variantUrl,
          prompt: prompt.trim(),
          promptStrength: strength[0],
          historyId: historyId
        }
      });

      if (response.error) {
        throw new Error(response.error.message || "Magic Edit failed");
      }

      const result = response.data;

      if (!result.success || !result.url) {
        throw new Error(result.error || "No image generated");
      }

      toast.success(
        language === 'fr'
          ? "Retouche terminée !"
          : "Edit complete!",
        {
          description: language === 'fr'
            ? `Génération en ${Math.round(result.generationTime / 1000)}s`
            : `Generated in ${Math.round(result.generationTime / 1000)}s`
        }
      );

      // Callback with new variant
      if (onEditComplete) {
        onEditComplete({
          url: result.url,
          strategy: result.strategy,
          index: variantIndex + 100 // Offset to distinguish from original variants
        });
      }

      // Reset and close
      setPrompt("");
      setStrength([0.65]);
      setIsOpen(false);

    } catch (error: any) {
      console.error("[MagicEditButton] Error:", error);
      toast.error(
        language === 'fr'
          ? "Erreur lors de la retouche"
          : "Edit failed",
        {
          description: error.message || "Unknown error"
        }
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Button for non-premium users (locked)
  if (!hasAccess) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5 opacity-70"
        onClick={handleLockedClick}
      >
        <Lock className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Magic Edit</span>
        <Sparkles className="h-3.5 w-3.5 sm:hidden" />
      </Button>
    );
  }

  // Full Magic Edit interface for premium/admin users
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 hover:bg-primary/10 hover:border-primary"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Magic Edit</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="start">
        <div className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              {language === 'fr' ? "Retouche Magique" : "Magic Edit"}
            </h4>
            <p className="text-sm text-muted-foreground">
              {language === 'fr'
                ? "Décrivez la modification souhaitée"
                : "Describe the desired modification"}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-prompt">
              {language === 'fr' ? "Modification" : "Edit"}
            </Label>
            <Input
              id="edit-prompt"
              placeholder={
                language === 'fr'
                  ? "Ex: Ajouter des lunettes de soleil..."
                  : "Ex: Add sunglasses..."
              }
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isLoading}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="edit-strength">
                {language === 'fr' ? "Force du changement" : "Change strength"}
              </Label>
              <span className="text-sm text-muted-foreground">
                {Math.round(strength[0] * 100)}%
              </span>
            </div>
            <Slider
              id="edit-strength"
              min={0.4}
              max={0.70}
              step={0.05}
              value={strength}
              onValueChange={setStrength}
              disabled={isLoading}
              className="py-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{language === 'fr' ? "Subtil" : "Subtle"}</span>
              <span>{language === 'fr' ? "Fort" : "Strong"}</span>
            </div>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={isLoading || !prompt.trim()}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {language === 'fr' ? "Génération..." : "Generating..."}
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                {language === 'fr' ? "Générer la retouche" : "Generate edit"}
              </>
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            {language === 'fr'
              ? "Propulsé par FLUX.1 Dev"
              : "Powered by FLUX.1 Dev"}
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
};
