import { Check, Sun, Moon, Lock, RotateCcw } from "lucide-react";
import { useTheme, THEME_FAMILIES, type ThemeFamily } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCredits } from "@/hooks/useCredits";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

/** Premium themes require Basic+ subscription */
const PREMIUM_FAMILIES = new Set<ThemeFamily>(['neon', 'golden', 'arctic', 'sakura']);
const DEFAULT_THEME_FAMILY: ThemeFamily = 'coral';

export const ThemeSelector = () => {
  const { family, isDark, setFamily, toggleDarkMode } = useTheme();
  const { language } = useLanguage();
  const { subscriptionStatus, isAdmin } = useCredits();

  const canAccessPremium = isAdmin || subscriptionStatus !== 'freemium';

  const handleSelectFamily = (id: ThemeFamily) => {
    if (PREMIUM_FAMILIES.has(id) && !canAccessPremium) {
      toast.info(
        language === 'fr'
          ? 'Ce theme est reserve aux abonnes Basic+'
          : 'This theme requires a Basic+ subscription',
        { action: { label: language === 'fr' ? 'Voir les plans' : 'View plans', onClick: () => window.location.href = '/plans' } }
      );
      return;
    }
    setFamily(id);
  };

  const handleReset = () => {
    setFamily(DEFAULT_THEME_FAMILY);
    toast.success(
      language === 'fr' ? 'Theme reinitialise' : 'Theme reset to default'
    );
  };

  return (
    <div className="space-y-4">
      {/* Dark mode toggle */}
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          {isDark
            ? (language === 'fr' ? 'Mode sombre' : 'Dark mode')
            : (language === 'fr' ? 'Mode clair' : 'Light mode')
          }
        </Label>
        <Switch checked={isDark} onCheckedChange={toggleDarkMode} />
      </div>

      {/* Theme family grid */}
      <div className="grid grid-cols-3 gap-2">
        {THEME_FAMILIES.map((t) => {
          const isSelected = family === t.id;
          const isPremium = PREMIUM_FAMILIES.has(t.id);
          const isLocked = isPremium && !canAccessPremium;

          return (
            <button
              key={t.id}
              onClick={() => handleSelectFamily(t.id)}
              className={`relative flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                isSelected
                  ? 'border-primary bg-primary/10 shadow-md'
                  : isLocked
                    ? 'border-border/50 opacity-60 hover:opacity-80'
                    : 'border-border hover:border-primary/40'
              }`}
            >
              {/* Lock badge for premium themes */}
              {isLocked && (
                <Lock className="absolute top-1 right-1 w-3 h-3 text-muted-foreground" />
              )}

              {/* Check badge for selected */}
              {isSelected && !isLocked && (
                <Check className="absolute top-1 right-1 w-3.5 h-3.5 text-primary" />
              )}

              {/* Color swatch */}
              <div className="flex gap-1">
                <div
                  className="w-5 h-5 rounded-full border border-border/50"
                  style={{ backgroundColor: t.primary }}
                />
                <div
                  className="w-5 h-5 rounded-full border border-border/50"
                  style={{ backgroundColor: t.accent }}
                />
              </div>
              <span className="text-xs font-medium truncate w-full text-center">
                {language === 'fr' ? t.labelFr : t.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Reset to default */}
      {family !== DEFAULT_THEME_FAMILY && (
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="w-full text-muted-foreground"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
          {language === 'fr' ? 'Reinitialiser le theme' : 'Reset to default'}
        </Button>
      )}
    </div>
  );
};
