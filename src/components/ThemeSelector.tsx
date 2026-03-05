import { useState, useEffect } from "react";
import { Check, Sun, Moon, Lock, RotateCcw, Sparkles } from "lucide-react";
import { useTheme, THEME_FAMILIES, type ThemeFamily } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCredits } from "@/hooks/useCredits";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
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
  const { t, language } = useLanguage();
  const { subscriptionStatus, isAdmin } = useCredits();
  const { user } = useAuth();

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
        t('theme.premiumRequired') as string,
        { action: { label: t('theme.viewPlans') as string, onClick: () => window.location.href = '/plans' } }
      );
      return;
    }
    // Selecting a base family clears any active custom theme
    setFamily(id);
    // A11: Sync theme preference to DB (non-blocking)
    if (user?.id) {
      supabase.from('profiles').update({ preferred_theme: id }).eq('id', user.id).then(() => {});
    }
  };

  const handleSelectCustom = (def: typeof enabledCustomThemes[0]) => {
    if (def.isPremium && !canAccessPremium) {
      toast.info(
        t('theme.premiumRequired') as string,
        { action: { label: t('theme.viewPlans') as string, onClick: () => window.location.href = '/plans' } }
      );
      return;
    }
    setCustomTheme(def);
  };

  const handleReset = () => {
    clearCustomTheme();
    setFamily(DEFAULT_THEME_FAMILY);
    toast.success(t('theme.resetSuccess') as string);
  };

  const isCustomActive = activeCustomTheme !== null;

  return (
    <div className="space-y-4">
      {/* Dark mode toggle */}
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          {isDark ? t('theme.darkMode') : t('theme.lightMode')}
        </Label>
        <Switch checked={isDark} onCheckedChange={toggleDarkMode} />
      </div>

      {/* Theme palettes & composed themes temporarily hidden — only default (coral) active */}
    </div>
  );
};
