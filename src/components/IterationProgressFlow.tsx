import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Target, TrendingUp, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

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
  const { t } = useLanguage();
  const progressPercentage = (currentIteration / maxIterations) * 100;
  const scoreGain = currentScore - originalScore;

  const modeConfig = {
    intense: {
      label: `${t('iteration.modeIntense')} 🔥`,
      description: t('iteration.descIntense'),
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/30'
    },
    balanced: {
      label: `${t('iteration.modeBalanced')} ⚖️`,
      description: t('iteration.descBalanced'),
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30'
    },
    subtle: {
      label: `${t('iteration.modeSubtle')} 🌿`,
      description: t('iteration.descSubtle'),
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30'
    }
  };

  const config = enhancementMode ? modeConfig[enhancementMode] : {
    label: t('iteration.modeStandard'),
    description: t('iteration.descStandard'),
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
              {t('iteration.modeLabel')} {config.label}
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
              <h4 className="font-semibold text-foreground">{t('iteration.progress')}</h4>
            </div>
            <span className="text-sm font-medium text-muted-foreground">
              {t('iteration.iterationOf').replace('{current}', String(currentIteration)).replace('{max}', String(maxIterations))}
            </span>
          </div>

          <Progress value={progressPercentage} className="h-3" />

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">{t('iteration.currentScore')}</p>
              <p className="text-2xl font-bold text-foreground">
                {currentScore.toFixed(2)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">{t('iteration.totalGain')}</p>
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
          {t('iteration.processTitle')}
        </h4>

        <div className="space-y-3">
          <StepItem
            number={1}
            title={t('iteration.step1Title')}
            description={t('iteration.step1Desc')}
            completed={currentIteration >= 1}
          />
          <StepItem
            number={2}
            title={t('iteration.step2Title')}
            description={t('iteration.step2Desc')}
            completed={currentIteration >= 1}
          />
          <StepItem
            number={3}
            title={t('iteration.step3Title')}
            description={t('iteration.step3Desc')}
            completed={currentIteration >= 1}
          />
          <StepItem
            number={4}
            title={t('iteration.step4Title')}
            description={t('iteration.step4Desc')}
            completed={currentIteration >= 2}
          />
          <StepItem
            number={5}
            title={t('iteration.step5Title')}
            description={t('iteration.step5Desc')}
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
                {t('iteration.nextStep')}
              </h4>
              <p className="text-sm text-muted-foreground">
                {t('iteration.nextStepDesc')}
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
