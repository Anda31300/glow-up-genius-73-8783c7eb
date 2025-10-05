import { Card } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { Sparkles, Wind, Zap } from "lucide-react";

interface ModeSelectorProps {
  onSelect: (mode: 'subtle' | 'balanced' | 'intense') => void;
  suggestedMode?: 'subtle' | 'balanced' | 'intense';
}

export const ModeSelector = ({ onSelect, suggestedMode }: ModeSelectorProps) => {
  const { language } = useLanguage();

  const modes = [
    {
      id: 'subtle' as const,
      icon: Wind,
      title: language === 'fr' ? 'Subtil' : 'Subtle',
      description: language === 'fr' 
        ? 'Améliorations légères et naturelles. Idéal pour garder un style authentique.' 
        : 'Light and natural improvements. Ideal for keeping an authentic style.',
      impact: language === 'fr' ? 'Impact : 10-30%' : 'Impact: 10-30%',
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-500/10 hover:bg-blue-500/20',
      borderColor: 'border-blue-500/30 hover:border-blue-500',
    },
    {
      id: 'balanced' as const,
      icon: Sparkles,
      title: language === 'fr' ? 'Équilibré' : 'Balanced',
      description: language === 'fr'
        ? 'Améliorations visibles mais harmonieuses. Le meilleur compromis qualité/naturel.'
        : 'Visible but harmonious improvements. The best quality/natural compromise.',
      impact: language === 'fr' ? 'Impact : 35-60%' : 'Impact: 35-60%',
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-500/10 hover:bg-purple-500/20',
      borderColor: 'border-purple-500/30 hover:border-purple-500',
    },
    {
      id: 'intense' as const,
      icon: Zap,
      title: language === 'fr' ? 'Intense' : 'Intense',
      description: language === 'fr'
        ? 'Transformations audacieuses et visibles. Pour un résultat professionnel marqué.'
        : 'Bold and visible transformations. For a marked professional result.',
      impact: language === 'fr' ? 'Impact : 70-95%' : 'Impact: 70-95%',
      color: 'from-orange-500 to-red-500',
      bgColor: 'bg-orange-500/10 hover:bg-orange-500/20',
      borderColor: 'border-orange-500/30 hover:border-orange-500',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold mb-2">
          {language === 'fr' 
            ? 'Choisissez l\'intensité des améliorations' 
            : 'Choose enhancement intensity'
          }
        </h3>
        <p className="text-sm text-muted-foreground">
          {language === 'fr'
            ? 'Ce choix définit comment les 4 variantes seront générées'
            : 'This choice defines how the 4 variants will be generated'
          }
        </p>
      </div>

      <div className="grid gap-4">
        {modes.map((mode) => (
          <Card
            key={mode.id}
            className={`p-6 cursor-pointer transition-all ${mode.bgColor} ${mode.borderColor} border-2 ${
              suggestedMode === mode.id ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => onSelect(mode.id)}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg bg-gradient-to-br ${mode.color}`}>
                <mode.icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-lg">{mode.title}</h4>
                  {suggestedMode === mode.id && (
                    <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                      {language === 'fr' ? 'Recommandé' : 'Recommended'}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  {mode.description}
                </p>
                <p className="text-xs font-medium text-muted-foreground">
                  {mode.impact}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {suggestedMode && (
        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            {language === 'fr'
              ? '💡 L\'IA recommande le mode basé sur l\'analyse de votre image'
              : '💡 AI recommends the mode based on your image analysis'
            }
          </p>
        </div>
      )}
    </div>
  );
};
