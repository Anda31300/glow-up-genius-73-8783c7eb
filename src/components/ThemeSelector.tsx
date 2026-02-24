import { useState, useEffect } from "react";
import { Check, Sun, Moon, Lock, RotateCcw, Sparkles } from "lucide-react";
import { useTheme, THEME_FAMILIES, type ThemeFamily } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCredits } from "@/hooks/useCredits";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

/** Fallback premium families (used if admin hasn't configured) */
const FALLBACK_PREMIUM: ThemeFamily[] = ['neon', 'golden', 'arctic', 'sakura'];
const DEFAULT_THEME_FAMILY: ThemeFamily = 'coral';
const PALETTE_CONFIG_KEY = 'gug-palette-config';

/** Map colorBase → primary color for custom theme swatches */
const COLOR_BASE_MAP: Record<string, { primary: string; accent: string }> = {};
for (const f of THEME_FAMILIES) {
  COLOR_BASE_MAP[f.id] = { primary: f.primary, accent: f.accent };
}

/** Read admin palette config from localStorage */
function readPaletteConfig(): { enabled: Set<ThemeFamily>; premium: Set<ThemeFamily> } {
  try {
    const raw = localStorage.getItem(PALETTE_CONFIG_KEY);
    if (raw) {
      const cfg = JSON.parse(raw);
      return {
        enabled: new Set<ThemeFamily>(cfg.enabled_families || THEME_FAMILIES.map(f => f.id)),
        premium: new Set<ThemeFamily>(cfg.premium_families || FALLBACK_PREMIUM),
      };
    }
  } catch { /* ignore */ }
  return {
    enabled: new Set<ThemeFamily>(THEME_FAMILIES.map(f => f.id)),
    premium: new Set<ThemeFamily>(FALLBACK_PREMIUM),
  };
}

export const ThemeSelector = () => {
  const {
    family, isDark, setFamily, toggleDarkMode,
    activeCustomTheme, enabledCustomThemes, setCustomTheme, clearCustomTheme,
  } = useTheme();
  const { language } = useLanguage();
  const { subscriptionStatus, isAdmin } = useCredits();
  const fr = language === 'fr';

  // Read admin-configured palette settings
  const [paletteConfig, setPaletteConfig] = useState(readPaletteConfig);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PALETTE_CONFIG_KEY) setPaletteConfig(readPaletteConfig());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const canAccessPremium = isAdmin || subscriptionStatus !== 'freemium';

  // Filter families based on admin config (admins see all)
  const visibleFamilies = isAdmin
    ? THEME_FAMILIES
    : THEME_FAMILIES.filter(f => paletteConfig.enabled.has(f.id));

  const handleSelectFamily = (id: ThemeFamily) => {
    if (paletteConfig.premium.has(id) && !canAccessPremium) {
      toast.info(
        fr
          ? 'Ce thème est réservé aux abonnés Basic+'
          : 'This theme requires a Basic+ subscription',
        { action: { label: fr ? 'Voir les plans' : 'View plans', onClick: () => window.location.href = '/plans' } }
      );
      return;
    }
    // Selecting a base family clears any active custom theme
    setFamily(id);
  };

  const handleSelectCustom = (def: typeof enabledCustomThemes[0]) => {
    if (def.isPremium && !canAccessPremium) {
      toast.info(
        fr
          ? 'Ce thème est réservé aux abonnés Basic+'
          : 'This theme requires a Basic+ subscription',
        { action: { label: fr ? 'Voir les plans' : 'View plans', onClick: () => window.location.href = '/plans' } }
      );
      return;
    }
    setCustomTheme(def);
  };

  const handleReset = () => {
    clearCustomTheme();
    setFamily(DEFAULT_THEME_FAMILY);
    toast.success(fr ? 'Thème réinitialisé' : 'Theme reset to default');
  };

  const isCustomActive = activeCustomTheme !== null;

  return (
    <div className="space-y-4">
      {/* Dark mode toggle */}
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          {isDark
            ? (fr ? 'Mode sombre' : 'Dark mode')
            : (fr ? 'Mode clair' : 'Light mode')
          }
        </Label>
        <Switch checked={isDark} onCheckedChange={toggleDarkMode} />
      </div>

      {/* Section: Color Palettes (base families) */}
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-2">
          {fr ? 'Palettes de couleurs' : 'Color Palettes'}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {visibleFamilies.map((t) => {
            const isSelected = family === t.id && !isCustomActive;
            const isPremium = paletteConfig.premium.has(t.id);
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
                {isLocked && (
                  <Lock className="absolute top-1 right-1 w-3 h-3 text-muted-foreground" />
                )}
                {isSelected && !isLocked && (
                  <Check className="absolute top-1 right-1 w-3.5 h-3.5 text-primary" />
                )}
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
                  {fr ? t.labelFr : t.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section: Composed Themes (custom + signature) */}
      {enabledCustomThemes.length > 0 && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {fr ? 'Thèmes composés' : 'Composed Themes'}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {enabledCustomThemes.map((ct) => {
              const isSelected = activeCustomTheme?.id === ct.id;
              const isLocked = ct.isPremium && !canAccessPremium;
              const colors = COLOR_BASE_MAP[ct.colorBase] || { primary: '#888', accent: '#aaa' };

              return (
                <button
                  key={ct.id}
                  onClick={() => handleSelectCustom(ct)}
                  className={`relative flex items-center gap-2.5 p-2.5 rounded-xl border-2 transition-all text-left ${
                    isSelected
                      ? 'border-primary bg-primary/10 shadow-md'
                      : isLocked
                        ? 'border-border/50 opacity-60 hover:opacity-80'
                        : 'border-border hover:border-primary/40'
                  }`}
                >
                  {isLocked && (
                    <Lock className="absolute top-1.5 right-1.5 w-3 h-3 text-muted-foreground" />
                  )}
                  {isSelected && !isLocked && (
                    <Check className="absolute top-1.5 right-1.5 w-3.5 h-3.5 text-primary" />
                  )}

                  {/* Color swatch */}
                  <div
                    className="w-8 h-8 rounded-lg flex-shrink-0 border border-border/30"
                    style={{
                      background: `linear-gradient(135deg, ${colors.primary} 50%, ${colors.accent} 50%)`,
                    }}
                  />

                  <div className="min-w-0">
                    <span className="text-xs font-medium block truncate">
                      {ct.name}
                    </span>
                    {ct.isPremium && (
                      <span className="text-[10px] text-amber-600 dark:text-amber-400">Premium</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Reset to default */}
      {(family !== DEFAULT_THEME_FAMILY || isCustomActive) && (
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="w-full text-muted-foreground"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
          {fr ? 'Réinitialiser le thème' : 'Reset to default'}
        </Button>
      )}
    </div>
  );
};
