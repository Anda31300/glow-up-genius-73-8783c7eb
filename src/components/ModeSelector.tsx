import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useLanguage } from "@/contexts/LanguageContext";
import { Sparkles, Wind, Zap, Settings2 } from "lucide-react";
import { useState } from "react";

interface ModeSelectorProps {
  onSelect: (mode: 'auto' | 'subtle' | 'balanced' | 'intense') => void;
  suggestedMode?: 'auto' | 'subtle' | 'balanced' | 'intense';
  currentMode: 'auto' | 'subtle' | 'balanced' | 'intense';
}

export const ModeSelector = ({ onSelect, suggestedMode, currentMode }: ModeSelectorProps) => {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);

  const modes = [
    {
      id: 'auto' as const,
      icon: Sparkles,
      title: language === 'fr' ? 'Automatique' : 'Automatic',
      description: language === 'fr' 
        ? 'L\'IA choisit automatiquement le meilleur mode selon votre image' 
        : 'AI automatically chooses the best mode for your image',
      badge: language === 'fr' ? 'IA adaptative' : 'Adaptive AI',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      id: 'subtle' as const,
      icon: Wind,
      title: language === 'fr' ? 'Subtil' : 'Subtle',
      description: language === 'fr' 
        ? 'Améliorations légères et naturelles' 
        : 'Light and natural improvements',
      color: 'from-green-500 to-emerald-500',
    },
    {
      id: 'balanced' as const,
      icon: Sparkles,
      title: language === 'fr' ? 'Équilibré' : 'Balanced',
      description: language === 'fr'
        ? 'Améliorations visibles et harmonieuses'
        : 'Visible and harmonious improvements',
      color: 'from-purple-500 to-pink-500',
    },
    {
      id: 'intense' as const,
      icon: Zap,
      title: language === 'fr' ? 'Intense' : 'Intense',
      description: language === 'fr'
        ? 'Transformations audacieuses et marquées'
        : 'Bold and striking transformations',
      color: 'from-orange-500 to-red-500',
    },
  ];

  const currentModeData = modes.find(m => m.id === currentMode);

  const handleSelect = (mode: 'auto' | 'subtle' | 'balanced' | 'intense') => {
    onSelect(mode);
    setOpen(false);
  };

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="outline" className="w-full justify-between">
          <span className="flex items-center gap-2">
            <Settings2 className="w-4 h-4" />
            {language === 'fr' ? 'Mode' : 'Mode'}: {currentModeData?.title}
          </span>
          <span className="text-xs text-muted-foreground">
            {language === 'fr' ? 'Changer' : 'Change'}
          </span>
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            {language === 'fr' 
              ? 'Choisissez l\'intensité' 
              : 'Choose intensity'
            }
          </DrawerTitle>
          <DrawerDescription>
            {language === 'fr'
              ? 'Ce choix définit comment les 4 variantes seront générées'
              : 'This defines how the 4 variants will be generated'
            }
          </DrawerDescription>
        </DrawerHeader>
        
        <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
          {modes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => handleSelect(mode.id)}
              className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                currentMode === mode.id 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border hover:border-primary/50 hover:bg-accent/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg bg-gradient-to-br ${mode.color} shrink-0`}>
                  <mode.icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold">{mode.title}</h4>
                    {mode.id === 'auto' && (
                      <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full shrink-0">
                        {mode.badge}
                      </span>
                    )}
                    {suggestedMode === mode.id && mode.id !== 'auto' && (
                      <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full shrink-0">
                        {language === 'fr' ? 'Recommandé' : 'Recommended'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {mode.description}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>

        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="outline">
              {language === 'fr' ? 'Fermer' : 'Close'}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};
