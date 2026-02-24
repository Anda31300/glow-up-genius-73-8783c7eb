/**
 * 3.2: ThemeEditor — Admin panel for managing app-wide theme configuration.
 * - Set default theme family for new users
 * - Enable/disable theme families
 * - Mark families as premium
 * - Live preview of each theme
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
import { Palette, Crown, Check, Loader2 } from 'lucide-react';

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
  const [config, setConfig] = useState<ThemeConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadConfig();
  }, []);

  async function loadConfig() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('theme_config' as string)
        .select('config_key, config_value');

      if (error) {
        console.warn('[ThemeEditor] Could not load config (table may not exist yet):', error.message);
        setLoading(false);
        return;
      }

      if (data && Array.isArray(data)) {
        const cfg = { ...DEFAULT_CONFIG };
        for (const row of data as Array<{ config_key: string; config_value: unknown }>) {
          if (row.config_key === 'default_family') cfg.default_family = row.config_value as ThemeFamily;
          if (row.config_key === 'enabled_families') cfg.enabled_families = row.config_value as ThemeFamily[];
          if (row.config_key === 'premium_families') cfg.premium_families = row.config_value as ThemeFamily[];
        }
        setConfig(cfg);
      }
    } catch (err) {
      console.error('[ThemeEditor] Load error:', err);
    }
    setLoading(false);
  }

  async function saveConfig() {
    setSaving(true);
    try {
      const updates = [
        { config_key: 'default_family', config_value: config.default_family },
        { config_key: 'enabled_families', config_value: config.enabled_families },
        { config_key: 'premium_families', config_value: config.premium_families },
      ];

      for (const u of updates) {
        const { error } = await supabase
          .from('theme_config' as string)
          .upsert(u, { onConflict: 'config_key' });
        if (error) throw error;
      }

      toast.success(language === 'fr' ? 'Configuration sauvegardée' : 'Configuration saved');
    } catch (err) {
      console.error('[ThemeEditor] Save error:', err);
      toast.error(language === 'fr' ? 'Erreur de sauvegarde' : 'Save error');
    }
    setSaving(false);
  }

  function toggleEnabled(id: ThemeFamily) {
    setConfig((prev) => {
      const enabled = prev.enabled_families.includes(id)
        ? prev.enabled_families.filter((f) => f !== id)
        : [...prev.enabled_families, id];
      // If disabling the default, reset default to coral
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
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Palette className="w-5 h-5" />
          {language === 'fr' ? 'Gestion des thèmes' : 'Theme Management'}
        </h2>
        <Button onClick={saveConfig} disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {language === 'fr' ? 'Sauvegarder' : 'Save'}
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {THEME_FAMILIES.map((family) => {
          const isEnabled = config.enabled_families.includes(family.id);
          const isPremium = config.premium_families.includes(family.id);
          const isDefault = config.default_family === family.id;

          return (
            <Card key={family.id} className={`p-4 space-y-3 ${!isEnabled ? 'opacity-50' : ''}`}>
              {/* Header: swatch + name */}
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full border-2 border-border flex-shrink-0"
                  style={{ background: `linear-gradient(135deg, ${family.primary}, ${family.accent})` }}
                />
                <div className="flex-1">
                  <p className="font-medium">{language === 'fr' ? family.labelFr : family.label}</p>
                  <div className="flex gap-1 mt-1">
                    {isDefault && (
                      <Badge variant="default" className="text-[10px] px-1.5 py-0">
                        {language === 'fr' ? 'Défaut' : 'Default'}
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

              {/* Controls */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">{language === 'fr' ? 'Activé' : 'Enabled'}</span>
                  <Switch checked={isEnabled} onCheckedChange={() => toggleEnabled(family.id)} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Premium</span>
                  <Switch
                    checked={isPremium}
                    onCheckedChange={() => togglePremium(family.id)}
                    disabled={!isEnabled}
                  />
                </div>
                <Button
                  variant={isDefault ? 'default' : 'outline'}
                  size="sm"
                  className="w-full"
                  disabled={!isEnabled || isDefault}
                  onClick={() => setDefault(family.id)}
                >
                  {isDefault ? (
                    <><Check className="w-3 h-3 mr-1" /> {language === 'fr' ? 'Thème par défaut' : 'Default theme'}</>
                  ) : (
                    language === 'fr' ? 'Définir par défaut' : 'Set as default'
                  )}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
