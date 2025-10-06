import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Target, TrendingUp, CheckCircle2 } from "lucide-react";

interface IterationProgressFlowProps {
  currentIteration: number;
  maxIterations: number;
  enhancementMode?: 'intense' | 'balanced' | 'subtle';
  currentScore: number;
  originalScore: number;
  selectedImage?: string | null;
  analyzing?: boolean;
}

export const IterationProgressFlow = ({
  currentIteration,
  maxIterations,
  enhancementMode,
  currentScore,
  originalScore,
  selectedImage,
  analyzing = false
}: IterationProgressFlowProps) => {
  const progressPercentage = (currentIteration / maxIterations) * 100;
  const scoreGain = currentScore - originalScore;
  
  const modeConfig = {
    intense: {
      label: 'Intense 🔥',
      description: 'Transformations importantes pour un impact maximal',
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/30'
    },
    balanced: {
      label: 'Équilibré ⚖️',
      description: 'Améliorations progressives avec préservation optimale',
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30'
    },
    subtle: {
      label: 'Subtil 🌿',
      description: 'Ajustements délicats pour une évolution naturelle',
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30'
    }
  };

  const config = enhancementMode ? modeConfig[enhancementMode] : {
    label: 'Standard',
    description: 'Amélioration progressive',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    borderColor: 'border-primary/30'
  };

  return (
    <div className="space-y-6">
      {/* En-tête avec mode actif */}
      <Card className={`p-6 border-2 ${config.borderColor} ${config.bgColor}`}>
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-lg ${config.bgColor} border ${config.borderColor}`}>
            <Sparkles className={`w-6 h-6 ${config.color}`} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground mb-1">
              Mode d'amélioration : {config.label}
            </h3>
            <p className="text-sm text-muted-foreground">
              {config.description}
            </p>
          </div>
        </div>
      </Card>

      {/* Progression itérative */}
      <Card className="p-6 bg-card/50 backdrop-blur-sm">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              <h4 className="font-semibold text-foreground">Progression</h4>
            </div>
            <span className="text-sm font-medium text-muted-foreground">
              Itération {currentIteration} / {maxIterations}
            </span>
          </div>

          <Progress value={progressPercentage} className="h-3" />

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Score actuel</p>
              <p className="text-2xl font-bold text-foreground">
                {currentScore.toFixed(2)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Gain total</p>
              <p className={`text-2xl font-bold ${scoreGain >= 0 ? 'text-green-500' : 'text-orange-500'}`}>
                {scoreGain >= 0 ? '+' : ''}{scoreGain.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Étapes du processus */}
      <Card className="p-6 bg-card/50 backdrop-blur-sm">
        <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Processus d'amélioration
        </h4>
        
        <div className="space-y-3">
          <StepItem 
            number={1}
            title="Analyse adaptative"
            description="L'IA identifie les axes d'amélioration prioritaires"
            completed={currentIteration >= 1}
          />
          <StepItem 
            number={2}
            title="Génération de variantes"
            description="4 combinaisons alchimiques sur mesure, générées selon la photo, la thématique et l'intensité choisie"
            completed={currentIteration >= 1}
          />
          <StepItem 
            number={3}
            title="Sélection et validation"
            description="Vous choisissez la meilleure variante pour poursuivre"
            completed={currentIteration >= 1}
          />
          <StepItem 
            number={4}
            title="Itération intelligente"
            description="Affinage progressif jusqu'à la perfection"
            completed={currentIteration >= 2}
          />
          <StepItem 
            number={5}
            title="Finalisation"
            description="Validation et téléchargement de votre image optimale"
            completed={currentIteration >= maxIterations}
          />
        </div>
      </Card>

      {/* Prochaine étape - uniquement si pas de sélection et pas en cours d'analyse */}
      {currentIteration === 1 && !selectedImage && !analyzing && currentIteration < maxIterations && (
        <Card className="p-6 bg-primary/5 border-2 border-primary/20">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-1">
                Prochaine étape
              </h4>
              <p className="text-sm text-muted-foreground">
                Sélectionnez une variante ci-dessus pour lancer l'itération suivante. 
                L'IA analysera votre choix et générera de nouvelles améliorations ciblées.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

interface StepItemProps {
  number: number;
  title: string;
  description: string;
  completed: boolean;
}

const StepItem = ({ number, title, description, completed }: StepItemProps) => (
  <div className="flex items-start gap-3">
    <div className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-colors ${
      completed 
        ? 'bg-primary text-primary-foreground' 
        : 'bg-muted text-muted-foreground'
    }`}>
      {completed ? (
        <CheckCircle2 className="w-5 h-5" />
      ) : (
        <span className="text-sm font-semibold">{number}</span>
      )}
    </div>
    <div className="flex-1 pt-1">
      <p className={`text-sm font-medium ${completed ? 'text-foreground' : 'text-muted-foreground'}`}>
        {title}
      </p>
      <p className="text-xs text-muted-foreground mt-0.5">
        {description}
      </p>
    </div>
  </div>
);
