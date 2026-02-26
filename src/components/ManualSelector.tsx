import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ZoomIn, Move, Droplet, Palette, Sun } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ManualSelectorProps {
  onSelect: (selection: { areas: string[]; focus: string[] }) => void;
  imageUrl: string;
}

const ManualSelector = ({ onSelect, imageUrl }: ManualSelectorProps) => {
  const { t } = useLanguage();
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedFocus, setSelectedFocus] = useState<string[]>([]);

  const focusOptions = [
    { id: "lighting", label: t('manual.focus.lighting'), icon: Sun },
    { id: "colors", label: t('manual.focus.colors'), icon: Palette },
    { id: "sharpness", label: t('manual.focus.sharpness'), icon: ZoomIn },
    { id: "composition", label: t('manual.focus.composition'), icon: Move },
    { id: "saturation", label: t('manual.focus.saturation'), icon: Droplet },
  ];

  const areaOptions = [
    { id: "background", label: t('manual.areas.background') },
    { id: "foreground", label: t('manual.areas.foreground') },
    { id: "subject", label: t('manual.areas.subject') },
    { id: "leftSide", label: t('manual.areas.leftSide') },
    { id: "rightSide", label: t('manual.areas.rightSide') },
    { id: "center", label: t('manual.areas.center') },
  ];

  const toggleArea = (area: string) => {
    setSelectedAreas(prev =>
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    );
  };

  const toggleFocus = (focus: string) => {
    setSelectedFocus(prev =>
      prev.includes(focus) ? prev.filter(f => f !== focus) : [...prev, focus]
    );
  };

  const handleConfirm = () => {
    onSelect({
      areas: selectedAreas,
      focus: selectedFocus
    });
  };

  return (
    <div className="space-y-6">
      <div className="max-w-2xl mx-auto">
        <img 
          src={imageUrl} 
          alt="Image to enhance" 
          className="w-full rounded-lg border-2 border-border"
        />
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">{t('manual.areasToEnhance')}</Label>
        <div className="flex flex-wrap gap-2">
          {areaOptions.map((area) => (
            <Badge
              key={area.id}
              variant={selectedAreas.includes(area.id) ? "default" : "outline"}
              className={`cursor-pointer transition-smooth hover:scale-105 ${
                selectedAreas.includes(area.id) ? "bg-primary" : ""
              }`}
              role="checkbox"
              aria-checked={selectedAreas.includes(area.id)}
              aria-label={area.label}
              tabIndex={0}
              onClick={() => toggleArea(area.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleArea(area.id); } }}
            >
              {area.label}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">{t('manual.whatToImprove')}</Label>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {focusOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = selectedFocus.includes(option.id);
            
            return (
              <Button
                key={option.id}
                variant={isSelected ? "default" : "outline"}
                className={`h-auto py-4 flex flex-col gap-2 transition-smooth ${
                  isSelected ? "gradient-hero text-white" : ""
                }`}
                onClick={() => toggleFocus(option.id)}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs">{option.label}</span>
              </Button>
            );
          })}
        </div>
      </div>

      <Button
        className="w-full gradient-hero text-white font-semibold"
        onClick={handleConfirm}
        disabled={selectedFocus.length === 0}
      >
        {t('manual.applyButton')} (15 {t('profile.credits').toLowerCase()})
      </Button>
    </div>
  );
};

export default ManualSelector;