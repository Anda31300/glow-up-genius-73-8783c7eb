import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ZoomIn, Move, Droplet, Palette, Sun } from "lucide-react";

interface ManualSelectorProps {
  onSelect: (selection: any) => void;
  imageUrl: string;
}

const focusOptions = [
  { id: "lighting", label: "Lighting", icon: Sun },
  { id: "colors", label: "Colors", icon: Palette },
  { id: "sharpness", label: "Sharpness", icon: ZoomIn },
  { id: "composition", label: "Composition", icon: Move },
  { id: "saturation", label: "Saturation", icon: Droplet },
];

const ManualSelector = ({ onSelect, imageUrl }: ManualSelectorProps) => {
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedFocus, setSelectedFocus] = useState<string[]>([]);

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
        <Label className="text-base font-semibold">Areas to Enhance (Optional)</Label>
        <div className="flex flex-wrap gap-2">
          {["Background", "Foreground", "Subject", "Left Side", "Right Side", "Center"].map((area) => (
            <Badge
              key={area}
              variant={selectedAreas.includes(area) ? "default" : "outline"}
              className={`cursor-pointer transition-smooth hover:scale-105 ${
                selectedAreas.includes(area) ? "bg-primary" : ""
              }`}
              onClick={() => toggleArea(area)}
            >
              {area}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">What to Improve</Label>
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
        Apply Manual Enhancements (15 crédits)
      </Button>
    </div>
  );
};

export default ManualSelector;