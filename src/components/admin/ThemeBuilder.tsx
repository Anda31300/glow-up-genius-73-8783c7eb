/**
 * Style Engine v2.0 — Theme Builder
 *
 * Inline builder panel for creating custom themes by mixing
 * 1 preset per pillar. Uses per-pillar descriptive labels.
 * On save, the theme is added to the unified Manager list.
 */
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme, THEME_FAMILIES } from '@/contexts/ThemeContext';
import { toast } from 'sonner';
import { Save, RotateCcw, Eye, X } from 'lucide-react';
import {
  type PillarPresetId,
  type CustomThemeDef,
  PRESET_IDS,
  PILLAR_SLOT_LABELS,
  PILLAR_INFO,
  applyCustomPillarOverrides,
  clearPillarOverrides,
} from '@/lib/themePresets';

interface ThemeBuilderProps {
  onSave: (theme: CustomThemeDef) => void;
  onCancel: () => void;
}

export default function ThemeBuilder({ onSave, onCancel }: ThemeBuilderProps) {
  const { language } = useLanguage();
  const { setFamily } = useTheme();
  const fr = language === 'fr';

  const [name, setName] = useState('');
  const [colorBase, setColorBase] = useState<PillarPresetId>('neon');
  const [selections, setSelections] = useState<Record<string, PillarPresetId>>({
    p1: 'neon', p2: 'neon', p3: 'neon', p4: 'neon', p5: 'neon',
  });
  const [previewing, setPreviewing] = useState(false);

  function handlePreview() {
    setFamily(colorBase);
    const def: CustomThemeDef = {
      id: 'preview', name: 'Preview', colorBase,
      p1: selections.p1, p2: selections.p2, p3: selections.p3,
      p4: selections.p4, p5: selections.p5,
      isEnabled: true, isPremium: false, isDefault: false,
    };
    applyCustomPillarOverrides(def);
    setPreviewing(true);
    toast.info(fr ? 'Aperçu activé' : 'Preview active');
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
      id, name: name.trim(), colorBase,
      p1: selections.p1, p2: selections.p2, p3: selections.p3,
      p4: selections.p4, p5: selections.p5,
      isEnabled: true, isPremium: false, isDefault: false,
    };
    clearPillarOverrides();
    setPreviewing(false);
    onSave(def);
    toast.success(fr ? `Thème "${name}" créé` : `Theme "${name}" created`);
  }

  function handleCancel() {
    clearPillarOverrides();
    setPreviewing(false);
    onCancel();
  }

  // Color base options from THEME_FAMILIES (only the 8 signature ones)
  const signatureFamilies = THEME_FAMILIES.filter((f) =>
    PRESET_IDS.includes(f.id as PillarPresetId)
  );

  return (
    <Card className="p-6 space-y-5 border-primary/30">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-base">
          {fr ? 'Créer un thème' : 'Create Theme'}
        </h3>
        <Button variant="ghost" size="sm" onClick={handleCancel}>
          <X className="w-4 h-4" />
        </Button>
      </div>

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
              aria-label={`Select ${f.label} color base`}
              aria-pressed={colorBase === f.id}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all text-xs ${
                colorBase === f.id
                  ? 'border-primary bg-primary/10 font-medium'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                style={{ background: f.primary }}
              />
              {fr ? f.labelFr : f.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5 Pillars with per-pillar labels */}
      {PILLAR_INFO.map((pillar) => (
        <div key={pillar.key}>
          <label className="text-sm font-medium mb-1.5 flex items-center gap-2">
            <span>{pillar.icon}</span>
            {fr ? pillar.labelFr : pillar.label}
            <span className="text-muted-foreground text-xs font-normal">— {pillar.description}</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_IDS.map((id) => {
              const slotLabel = PILLAR_SLOT_LABELS[pillar.key]?.[id];
              return (
                <button
                  key={id}
                  onClick={() => setSelections((prev) => ({ ...prev, [pillar.key]: id }))}
                  aria-label={`${pillar.label}: ${slotLabel ? slotLabel.en : id}`}
                  aria-pressed={selections[pillar.key] === id}
                  className={`px-3 py-1.5 rounded-full border transition-all text-xs ${
                    selections[pillar.key] === id
                      ? 'border-primary bg-primary/10 font-medium'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  {slotLabel ? (fr ? slotLabel.fr : slotLabel.en) : id}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Actions */}
      <div className="flex gap-3 pt-2 border-t">
        <Button onClick={handlePreview} variant="outline" size="sm" disabled={previewing}>
          <Eye className="w-4 h-4 mr-1" />
          {fr ? 'Aperçu' : 'Preview'}
        </Button>
        {previewing && (
          <Button onClick={handleStopPreview} variant="ghost" size="sm">
            <RotateCcw className="w-4 h-4 mr-1" />
            {fr ? 'Stop' : 'Stop'}
          </Button>
        )}
        <div className="flex-1" />
        <Button onClick={handleCancel} variant="ghost" size="sm">
          {fr ? 'Annuler' : 'Cancel'}
        </Button>
        <Button onClick={handleSave} size="sm">
          <Save className="w-4 h-4 mr-1" />
          {fr ? 'Sauvegarder' : 'Save'}
        </Button>
      </div>
    </Card>
  );
}
