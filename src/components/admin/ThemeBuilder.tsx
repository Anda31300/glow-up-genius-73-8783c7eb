/**
 * Style Engine v2.0 — Theme Builder
 *
 * Admin interface for creating custom themes by mixing
 * 1 preset per pillar from the 8 signature themes.
 * Includes name input, live preview, and save functionality.
 */
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme, THEME_FAMILIES } from '@/contexts/ThemeContext';
import { toast } from 'sonner';
import { Plus, Save, RotateCcw, Eye } from 'lucide-react';
import {
  type PillarPresetId,
  type CustomThemeDef,
  PRESET_IDS,
  PILLAR_PRESET_LABELS,
  PILLAR_INFO,
  applyCustomPillarOverrides,
  clearPillarOverrides,
} from '@/lib/themePresets';

interface ThemeBuilderProps {
  customThemes: CustomThemeDef[];
  onSave: (theme: CustomThemeDef) => void;
  onDelete: (id: string) => void;
}

export default function ThemeBuilder({ customThemes, onSave, onDelete }: ThemeBuilderProps) {
  const { language } = useLanguage();
  const { setFamily } = useTheme();
  const fr = language === 'fr';

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [colorBase, setColorBase] = useState<PillarPresetId>('neon');
  const [selections, setSelections] = useState<Record<string, PillarPresetId>>({
    p1: 'neon', p2: 'neon', p3: 'neon', p4: 'neon', p5: 'neon',
  });
  const [previewing, setPreviewing] = useState(false);

  function startNew() {
    setEditing(true);
    setName('');
    setColorBase('neon');
    setSelections({ p1: 'neon', p2: 'neon', p3: 'neon', p4: 'neon', p5: 'neon' });
    setPreviewing(false);
  }

  function handlePreview() {
    // Apply color base first
    setFamily(colorBase);
    // Then apply pillar overrides on top
    const def: CustomThemeDef = {
      id: 'preview',
      name: 'Preview',
      colorBase,
      p1: selections.p1,
      p2: selections.p2,
      p3: selections.p3,
      p4: selections.p4,
      p5: selections.p5,
      isEnabled: true,
      isPremium: false,
      isDefault: false,
    };
    applyCustomPillarOverrides(def);
    setPreviewing(true);
    toast.info(fr ? 'Apercu activé — naviguez pour voir le résultat' : 'Preview active — browse to see the result');
  }

  function handleStopPreview() {
    clearPillarOverrides();
    setPreviewing(false);
  }

  function handleSave() {
    if (!name.trim()) {
      toast.error(fr ? 'Donnez un nom au thème' : 'Give the theme a name');
      return;
    }
    const id = `custom-${Date.now()}`;
    const def: CustomThemeDef = {
      id,
      name: name.trim(),
      colorBase,
      p1: selections.p1,
      p2: selections.p2,
      p3: selections.p3,
      p4: selections.p4,
      p5: selections.p5,
      isEnabled: true,
      isPremium: false,
      isDefault: false,
    };
    clearPillarOverrides();
    setPreviewing(false);
    onSave(def);
    setEditing(false);
    toast.success(fr ? `Thème "${name}" sauvegardé` : `Theme "${name}" saved`);
  }

  function handleCancel() {
    clearPillarOverrides();
    setPreviewing(false);
    setEditing(false);
  }

  // Color base options from THEME_FAMILIES (only the 8 signature ones)
  const signatureFamilies = THEME_FAMILIES.filter((f) =>
    PRESET_IDS.includes(f.id as PillarPresetId)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          {fr ? 'Créateur de thèmes' : 'Theme Builder'}
        </h3>
        {!editing && (
          <Button onClick={startNew} size="sm">
            <Plus className="w-4 h-4 mr-1" />
            {fr ? 'Nouveau' : 'New'}
          </Button>
        )}
      </div>

      {/* Builder Panel */}
      {editing && (
        <Card className="p-6 space-y-6 border-primary/30">
          {/* Name */}
          <div>
            <label className="text-sm font-medium mb-1 block">
              {fr ? 'Nom du thème' : 'Theme name'}
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={fr ? 'Mon thème luxe...' : 'My luxury theme...'}
              maxLength={30}
            />
          </div>

          {/* Color Base */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              {fr ? 'Base de couleurs' : 'Color Base'}
            </label>
            <div className="flex flex-wrap gap-2">
              {signatureFamilies.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setColorBase(f.id as PillarPresetId)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all text-sm ${
                    colorBase === f.id
                      ? 'border-primary bg-primary/10 font-medium'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{ background: f.primary }}
                  />
                  {fr ? f.labelFr : f.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5 Pillars */}
          {PILLAR_INFO.map((pillar) => (
            <div key={pillar.key}>
              <label className="text-sm font-medium mb-2 flex items-center gap-2">
                <span>{pillar.icon}</span>
                {fr ? pillar.labelFr : pillar.label}
                <span className="text-muted-foreground text-xs">— {pillar.description}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {PRESET_IDS.map((id) => (
                  <button
                    key={id}
                    onClick={() => setSelections((prev) => ({ ...prev, [pillar.key]: id }))}
                    className={`px-3 py-1.5 rounded-full border transition-all text-sm ${
                      selections[pillar.key] === id
                        ? 'border-primary bg-primary/10 font-medium'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {fr ? PILLAR_PRESET_LABELS[id].fr : PILLAR_PRESET_LABELS[id].en}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button onClick={handlePreview} variant="outline" disabled={previewing}>
              <Eye className="w-4 h-4 mr-1" />
              {fr ? 'Apercu' : 'Preview'}
            </Button>
            {previewing && (
              <Button onClick={handleStopPreview} variant="ghost" size="sm">
                <RotateCcw className="w-4 h-4 mr-1" />
                {fr ? 'Annuler apercu' : 'Stop preview'}
              </Button>
            )}
            <div className="flex-1" />
            <Button onClick={handleCancel} variant="ghost">
              {fr ? 'Annuler' : 'Cancel'}
            </Button>
            <Button onClick={handleSave}>
              <Save className="w-4 h-4 mr-1" />
              {fr ? 'Sauvegarder' : 'Save'}
            </Button>
          </div>
        </Card>
      )}

      {/* Saved Custom Themes List */}
      {customThemes.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground">
            {fr ? 'Thèmes personnalisés' : 'Custom themes'}
          </h4>
          {customThemes.map((t) => {
            const baseInfo = THEME_FAMILIES.find((f) => f.id === t.colorBase);
            return (
              <Card key={t.id} className="p-4 flex items-center gap-4">
                <div
                  className="w-8 h-8 rounded-full flex-shrink-0 border border-border"
                  style={{ background: baseInfo?.primary || '#888' }}
                />
                <div className="flex-1">
                  <p className="font-medium text-sm">{t.name}</p>
                  <div className="flex gap-1 mt-0.5">
                    {(['p1', 'p2', 'p3', 'p4', 'p5'] as const).map((pk, i) => (
                      <Badge key={pk} variant="secondary" className="text-[9px] px-1 py-0">
                        {PILLAR_INFO[i].icon} {(t[pk] as string).slice(0, 3)}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(t.id)}
                  className="text-destructive hover:text-destructive"
                >
                  {fr ? 'Suppr.' : 'Delete'}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
