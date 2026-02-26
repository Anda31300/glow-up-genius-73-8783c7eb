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
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  const modes = [
    {
      id: 'auto' as const,
      icon: Sparkles,
      title: t('modeSelector.auto.title'),
      description: t('modeSelector.auto.description'),
      badge: t('modeSelector.auto.badge'),
      color: 'from-blue-500 to-cyan-500',
    },
    {
      id: 'subtle' as const,
      icon: Wind,
      title: t('modeSelector.subtle.title'),
      description: t('modeSelector.subtle.description'),
      color: 'from-green-500 to-emerald-500',
    },
    {
      id: 'balanced' as const,
      icon: Sparkles,
      title: t('modeSelector.balanced.title'),
      description: t('modeSelector.balanced.description'),
      color: 'from-purple-500 to-pink-500',
    },
    {
      id: 'intense' as const,
      icon: Zap,
      title: t('modeSelector.intense.title'),
      description: t('modeSelector.intense.description'),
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
            {t('modeSelector.mode')}: {currentModeData?.title}
          </span>
          <span className="text-xs text-muted-foreground">
            {t('modeSelector.change')}
          </span>
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            {t('modeSelector.title')}
          </DrawerTitle>
          <DrawerDescription>
            {t('modeSelector.description')}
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
                        {t('modeSelector.recommended')}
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
              {t('modeSelector.close')}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};
