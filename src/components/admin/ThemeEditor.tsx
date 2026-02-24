/**
 * Style Engine v2.0 — Theme Editor (Admin)
 *
 * Unified view with two categories:
 * 1. Color Palettes — enable/disable/premium/default for the 11 base color families
 * 2. Composed Themes — custom themes (signature + user-created) with same controls
 *    + Builder to create new composed themes from pillar presets
 */
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { THEME_FAMILIES, type ThemeFamily } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Palette, Crown, Check, Loader2, Layers, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import ThemeBuilder from './ThemeBuilder';
import {
  type CustomThemeDef,
  type PillarPresetId,
  SIGNATURE_MODELS,
  PILLAR_INFO,
  PILLAR_SLOT_LABELS,
  PILLAR_PRESET_LABELS,
  P2_PRESETS,
  P3_PRESETS,
} from '@/lib/themePresets';

const CUSTOM_THEMES_KEY = 'gug-custom-themes';
const PALETTE_CONFIG_KEY = 'gug-palette-config';

interface ThemeConfig {
  default_family: ThemeFamily;
  enabled_families: ThemeFamily[];
  premium_families: ThemeFamily[];
}

const DEFAULT_CONFIG: ThemeConfig = {
  default_family: 'coral',
  enabled_families: THEME_FAMILIES.map((f) => f.id),
  premium_families: ['neon', 'golden', 'arctic', 'sakura'],
};

export default function ThemeEditor() {
  const { language } = useLanguage();
  const fr = language === 'fr';
  const [config, setConfig] = useState<ThemeConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [customThemes, setCustomThemes] = useState<CustomThemeDef[]>([]);
  const [showBuilder, setShowBuilder] = useState(false);
  const [expandedTheme, setExpandedTheme] = useState<string | null>(null);

  useEffect(() => {
    loadConfig();
    loadCustomThemes();
  }, []);

  async function loadConfig() {
    setLoading(true);
    try {
      // Primary: load from localStorage (always available)
      const stored = localStorage.getItem(PALETTE_CONFIG_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as ThemeConfig;
        if (parsed.enabled_families && parsed.premium_families) {
          setConfig(parsed);
          setLoading(false);
          return;
        }
      }

      // Fallback: try Supabase if localStorage is empty
      try {
        const { data, error } = await supabase
          .from('theme_config' as string)
          .select('config_key, config_value');

        if (!error && data && Array.isArray(data)) {
          const cfg = { ...DEFAULT_CONFIG };
          for (const row of data as Array<{ config_key: string; config_value: unknown }>) {
            if (row.config_key === 'default_family') cfg.default_family = row.config_value as ThemeFamily;
            if (row.config_key === 'enabled_families') cfg.enabled_families = row.config_value as ThemeFamily[];
            if (row.config_key === 'premium_families') cfg.premium_families = row.config_value as ThemeFamily[];
          }
          setConfig(cfg);
          // Sync to localStorage for future loads
          localStorage.setItem(PALETTE_CONFIG_KEY, JSON.stringify(cfg));
        }
      } catch {
        // Supabase unavailable — use defaults (already set)
      }
    } catch (err) {
      console.error('[ThemeEditor] Load error:', err);
    }
    setLoading(false);
  }

  function loadCustomThemes() {
    try {
      const stored = localStorage.getItem(CUSTOM_THEMES_KEY);
      if (stored) {
        setCustomThemes(JSON.parse(stored));
      } else {
        setCustomThemes(SIGNATURE_MODELS);
        localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(SIGNATURE_MODELS));
      }
    } catch {
      setCustomThemes(SIGNATURE_MODELS);
    }
  }

  function persistCustomThemes(themes: CustomThemeDef[]) {
    localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(themes));
  }

  function addCustomTheme(theme: CustomThemeDef) {
    setCustomThemes((prev) => {
      const next = [...prev, theme];
      persistCustomThemes(next);
      return next;
    });
    setShowBuilder(false);
  }

  function deleteCustomTheme(id: string) {
    setCustomThemes((prev) => {
      const next = prev.filter((t) => t.id !== id);
      persistCustomThemes(next);
      return next;
    });
  }

  function toggleCustomEnabled(id: string) {
    setCustomThemes((prev) => {
      const next = prev.map((t) =>
        t.id === id ? { ...t, isEnabled: !t.isEnabled } : t
      );
      persistCustomThemes(next);
      return next;
    });
  }

  function toggleCustomPremium(id: string) {
    setCustomThemes((prev) => {
      const next = prev.map((t) =>
        t.id === id ? { ...t, isPremium: !t.isPremium } : t
      );
      persistCustomThemes(next);
      return next;
    });
  }

  function setCustomDefault(id: string) {
    setCustomThemes((prev) => {
      const next = prev.map((t) => ({ ...t, isDefault: t.id === id }));
      persistCustomThemes(next);
      return next;
    });
    // Also clear any color palette default
    setConfig((prev) => ({ ...prev, default_family: '' as ThemeFamily }));
  }

  async function saveConfig() {
    setSaving(true);
    try {
      // Primary: save to localStorage (always works)
      localStorage.setItem(PALETTE_CONFIG_KEY, JSON.stringify(config));

      // Secondary: try to sync to Supabase (non-blocking)
      try {
        const updates = [
          { config_key: 'default_family', config_value: config.default_family },
          { config_key: 'enabled_families', config_value: config.enabled_families },
          { config_key: 'premium_families', config_value: config.premium_families },
        ];
        for (const u of updates) {
          await supabase
            .from('theme_config' as string)
            .upsert(u, { onConflict: 'config_key' });
        }
      } catch {
        // Supabase sync failed — localStorage save is sufficient
        console.warn('[ThemeEditor] Supabase sync skipped (table may not exist)');
      }

      toast.success(fr ? 'Configuration sauvegardée' : 'Configuration saved');
    } catch (err) {
      console.error('[ThemeEditor] Save error:', err);
      toast.error(fr ? 'Erreur de sauvegarde' : 'Save error');
    }
    setSaving(false);
  }

  function toggleEnabled(id: ThemeFamily) {
    setConfig((prev) => {
      const enabled = prev.enabled_families.includes(id)
        ? prev.enabled_families.filter((f) => f !== id)
        : [...prev.enabled_families, id];
      const defaultF = enabled.includes(prev.default_family) ? prev.default_family : 'coral';
      return { ...prev, enabled_families: enabled, default_family: defaultF };
    });
  }

  function togglePremium(id: ThemeFamily) {
    setConfig((prev) => {
      const premium = prev.premium_families.includes(id)
        ? prev.premium_families.filter((f) => f !== id)
        : [...prev.premium_families, id];
      return { ...prev, premium_families: premium };
    });
  }

  function setDefault(id: ThemeFamily) {
    setConfig((prev) => ({ ...prev, default_family: id }));
    // Clear any custom theme default
    setCustomThemes((prev) => {
      const next = prev.map((t) => ({ ...t, isDefault: false }));
      persistCustomThemes(next);
      return next;
    });
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  const anyCustomDefault = customThemes.some((t) => t.isDefault);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Palette className="w-5 h-5" />
          Style Engine v2.0
        </h2>
        <Button onClick={saveConfig} disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {fr ? 'Sauvegarder' : 'Save'}
        </Button>
      </div>

      {/* ═══ SECTION 1: Color Palettes ═══ */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold">
            {fr ? 'Palettes de couleurs' : 'Color Palettes'}
          </h3>
          <Badge variant="secondary" className="text-xs">
            {THEME_FAMILIES.length}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground -mt-2">
          {fr ? 'Les familles de couleurs de base de l\'application.' : 'Base color families for the app.'}
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {THEME_FAMILIES.map((family) => {
            const isEnabled = config.enabled_families.includes(family.id);
            const isPremium = config.premium_families.includes(family.id);
            const isDefault = config.default_family === family.id && !anyCustomDefault;

            return (
              <Card key={family.id} className={`p-3 space-y-2.5 ${!isEnabled ? 'opacity-50' : ''}`}>
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full border-2 border-border flex-shrink-0"
                    style={{ background: `linear-gradient(135deg, ${family.primary}, ${family.accent})` }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{fr ? family.labelFr : family.label}</p>
                    <div className="flex gap-1 mt-0.5">
                      {isDefault && (
                        <Badge variant="default" className="text-[10px] px-1.5 py-0">
                          {fr ? 'Défaut' : 'Default'}
                        </Badge>
                      )}
                      {isPremium && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          <Crown className="w-3 h-3 mr-0.5" /> Premium
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs">{fr ? 'Activé' : 'Enabled'}</span>
                    <Switch checked={isEnabled} onCheckedChange={() => toggleEnabled(family.id)} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs">Premium</span>
                    <Switch
                      checked={isPremium}
                      onCheckedChange={() => togglePremium(family.id)}
                      disabled={!isEnabled}
                    />
                  </div>
                  <Button
                    variant={isDefault ? 'default' : 'outline'}
                    size="sm"
                    className="w-full text-xs h-7"
                    disabled={!isEnabled || isDefault}
                    onClick={() => setDefault(family.id)}
                  >
                    {isDefault ? (
                      <><Check className="w-3 h-3 mr-1" /> {fr ? 'Thème par défaut' : 'Default theme'}</>
                    ) : (
                      fr ? 'Définir par défaut' : 'Set as default'
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* ═══ SECTION 2: Composed Themes ═══ */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold">
              {fr ? 'Thèmes composés' : 'Composed Themes'}
            </h3>
            <Badge variant="secondary" className="text-xs">
              {customThemes.length}
            </Badge>
          </div>
          {!showBuilder && (
            <Button onClick={() => setShowBuilder(true)} size="sm">
              <Plus className="w-4 h-4 mr-1" />
              {fr ? 'Nouveau' : 'New'}
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground -mt-2">
          {fr
            ? 'Thèmes construits à partir des 5 piliers (couleurs + typo + structure + animation + photo).'
            : 'Themes built from the 5 pillars (colors + typo + structure + animation + photo).'}
        </p>

        {/* Builder inline */}
        {showBuilder && (
          <ThemeBuilder
            onSave={addCustomTheme}
            onCancel={() => setShowBuilder(false)}
          />
        )}

        {/* Custom themes list */}
        {customThemes.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-3">
            {customThemes.map((t) => {
              const baseFamily = THEME_FAMILIES.find((f) => f.id === t.colorBase);
              const isSignature = t.id.startsWith('sig-');
              const isExpanded = expandedTheme === t.id;
              const struct = P2_PRESETS[t.p2 as PillarPresetId];
              const typo = P3_PRESETS[t.p3 as PillarPresetId];
              const radius = struct?.['--struct-radius'] || '8px';
              const fontH = typo?.['--font-heading'] || 'sans-serif';
              const fontB = typo?.['--font-body'] || 'sans-serif';
              const colorBaseName = PILLAR_PRESET_LABELS[t.colorBase]
                ? (fr ? PILLAR_PRESET_LABELS[t.colorBase].fr : PILLAR_PRESET_LABELS[t.colorBase].en)
                : t.colorBase;

              return (
                <Card key={t.id} className={`overflow-hidden ${!t.isEnabled ? 'opacity-50' : ''}`}>
                  {/* Mini visual preview strip */}
                  <div
                    className="h-16 relative flex items-end p-2"
                    style={{
                      background: `linear-gradient(135deg, ${baseFamily?.primary || '#888'}, ${baseFamily?.accent || '#666'})`,
                    }}
                  >
                    {/* Mini mockup card */}
                    <div
                      className="absolute right-3 top-2 w-20 h-11 bg-white/90 dark:bg-black/60 shadow-md flex flex-col items-center justify-center"
                      style={{ borderRadius: radius }}
                    >
                      <span
                        className="text-[8px] font-semibold text-foreground/80 leading-none"
                        style={{ fontFamily: fontH }}
                      >
                        Aa
                      </span>
                      <span
                        className="text-[6px] text-foreground/50 mt-0.5"
                        style={{ fontFamily: fontB }}
                      >
                        {t.name}
                      </span>
                      <div className="flex gap-0.5 mt-1">
                        <span className="w-2 h-1 rounded-sm" style={{ background: baseFamily?.primary, opacity: 0.7 }} />
                        <span className="w-2 h-1 rounded-sm" style={{ background: baseFamily?.accent, opacity: 0.7 }} />
                        <span className="w-2 h-1 rounded-sm bg-muted-foreground/30" />
                      </div>
                    </div>
                    {/* Name overlay */}
                    <div className="flex items-center gap-2">
                      <span className="text-white font-semibold text-sm drop-shadow-md">{t.name}</span>
                      {isSignature && (
                        <Badge className="bg-white/20 text-white border-white/30 text-[9px] px-1 py-0">
                          Signature
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="p-3 space-y-2">
                    {/* Color base + expand toggle */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-3.5 h-3.5 rounded-full flex-shrink-0 border border-border"
                          style={{ background: baseFamily?.primary || '#888' }}
                        />
                        <span className="text-xs text-muted-foreground">{colorBaseName}</span>
                        {t.isDefault && (
                          <Badge variant="default" className="text-[9px] px-1 py-0">
                            {fr ? 'Défaut' : 'Default'}
                          </Badge>
                        )}
                        {t.isPremium && (
                          <Badge variant="secondary" className="text-[9px] px-1 py-0">
                            <Crown className="w-2.5 h-2.5" />
                          </Badge>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => setExpandedTheme(isExpanded ? null : t.id)}
                      >
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </Button>
                    </div>

                    {/* Expanded: 5 pillar details */}
                    {isExpanded && (
                      <div className="space-y-1 pt-1 border-t">
                        {(['p1', 'p2', 'p3', 'p4', 'p5'] as const).map((pk, idx) => {
                          const slotLabels = PILLAR_SLOT_LABELS[pk]?.[t[pk]];
                          const label = slotLabels ? (fr ? slotLabels.fr : slotLabels.en) : t[pk];
                          return (
                            <div key={pk} className="flex items-center justify-between text-xs">
                              <span className="text-muted-foreground flex items-center gap-1.5">
                                <span>{PILLAR_INFO[idx].icon}</span>
                                {fr ? PILLAR_INFO[idx].labelFr : PILLAR_INFO[idx].label}
                              </span>
                              <span className="font-medium">{label}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Controls */}
                    <div className="flex items-center gap-3 pt-1 border-t">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-muted-foreground">{fr ? 'Activé' : 'On'}</span>
                        <Switch
                          checked={t.isEnabled}
                          onCheckedChange={() => toggleCustomEnabled(t.id)}
                        />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-muted-foreground">
                          <Crown className="w-3 h-3 inline" />
                        </span>
                        <Switch
                          checked={t.isPremium}
                          onCheckedChange={() => toggleCustomPremium(t.id)}
                          disabled={!t.isEnabled}
                        />
                      </div>
                      <div className="flex-1" />
                      <Button
                        variant={t.isDefault ? 'default' : 'outline'}
                        size="sm"
                        className="text-[10px] h-6 px-2"
                        disabled={!t.isEnabled || t.isDefault}
                        onClick={() => setCustomDefault(t.id)}
                      >
                        {t.isDefault ? (
                          <><Check className="w-3 h-3 mr-0.5" />{fr ? 'Défaut' : 'Default'}</>
                        ) : (
                          fr ? 'Défaut' : 'Default'
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteCustomTheme(t.id)}
                        className="text-destructive hover:text-destructive h-6 w-6 p-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
