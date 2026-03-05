import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Target } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface PriorityGoal {
  label: string;
  current: number;
  goal: number;
}

interface IterationExplanationProps {
  iterationCount: number;
  selectedRecipe: { label?: string; primaryFocus?: string } | null;
  reinforcementInfo: { primaryAxis?: string; priorityGoals?: PriorityGoal[] } | null;
  currentScore: number;
}

export const IterationExplanation = ({ 
  iterationCount, 
  selectedRecipe, 
  reinforcementInfo, 
  currentScore 
}: IterationExplanationProps) => {
  const { t } = useLanguage();
  
  return (
    <Card className="w-full mb-6 bg-gradient-to-r from-info-bg to-secondary/50 dark:from-info/10 dark:to-secondary/10 border-info/30 dark:border-info/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <RefreshCw className="w-5 h-5" />
          {t('enhancement.iterationContext.title')} {iterationCount + 1}
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          {t('enhancement.iterationContext.subtitle')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* What was learned */}
        <div>
          <h4 className="text-sm font-semibold text-foreground mb-1">
            {t('enhancement.iterationContext.learned')}
          </h4>
          <p className="text-sm text-muted-foreground">
            <span dangerouslySetInnerHTML={{ __html: t('iterationExplanation.learnedText')
              .replace('{label}', selectedRecipe?.label || t('iterationExplanation.defaultVariant'))
              .replace('{focus}', selectedRecipe?.primaryFocus || t('iterationExplanation.defaultImprovements'))
            }} />
          </p>
        </div>

        {/* Reinforcement strategy */}
        {reinforcementInfo && (
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-1">
              {t('enhancement.iterationContext.strategy')}
            </h4>
            <p className="text-sm text-muted-foreground">
              <span dangerouslySetInnerHTML={{ __html: t('iterationExplanation.reinforcementText')
                .replace('{axis}', reinforcementInfo.primaryAxis || '')
              }} />
            </p>
            {reinforcementInfo.priorityGoals && reinforcementInfo.priorityGoals.length > 0 && (
              <div className="mt-2 space-y-1">
                {reinforcementInfo.priorityGoals.map((goal: PriorityGoal, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <Target className="w-3 h-3 text-info" />
                    <span className="text-muted-foreground">
                      {goal.label}: {goal.current.toFixed(1)} → {goal.goal.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Current progress */}
        <div className="pt-2 border-t border-info/30 dark:border-info/50">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {t('enhancement.iterationContext.currentScore')}
            </span>
            <Badge variant="secondary" className="bg-info/10 dark:bg-info/20 text-foreground">
              {currentScore.toFixed(1)}/10
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
