import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, CheckCircle2, Target } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ReinforcementInfoCardProps {
  reinforcementInfo: {
    selectedRecipe: {
      primaryAxis: string;
      label: string;
      combinedAspects?: string[];
      technical_focus?: string[];
    };
    priorityGoals: Array<{
      factor: string;
      current: number;
      goal: number;
      description: string;
    }>;
    mode: string;
    breakthroughLevel: string;
  };
  selectedStrategy?: { name?: string; description?: string } | null;
}

export const ReinforcementInfoCard = ({ reinforcementInfo, selectedStrategy }: ReinforcementInfoCardProps) => {
  const { t } = useLanguage();
  return (
    <Card className="p-6 border-info/30 bg-gradient-to-br from-info-bg to-card dark:from-info/10 dark:to-background dark:border-info/50">
      <div className="flex items-start gap-4 mb-4">
        <Sparkles className="w-6 h-6 text-info mt-1" />
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-foreground mb-2">
            {t('reinforcement.title')}
          </h3>

          {selectedStrategy && (
            <div className="mb-4 p-3 bg-info/10 dark:bg-info/20 rounded-lg border border-info/40 dark:border-info/60">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle2 className="w-4 h-4 text-info" />
                <span className="text-sm font-medium text-foreground">{t('reinforcement.selectedStrategy')}</span>
              </div>
              <p className="text-sm text-foreground font-semibold">{selectedStrategy.name}</p>
              <p className="text-xs text-muted-foreground mt-1">{selectedStrategy.description}</p>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-muted-foreground">{t('reinforcement.primaryAxis')}</span>
              <p className="text-sm text-foreground mt-1">{reinforcementInfo.selectedRecipe.primaryAxis}</p>
            </div>

            <div>
              <span className="text-sm font-medium text-muted-foreground">{t('reinforcement.combinedAspects')}</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {(reinforcementInfo.selectedRecipe.technical_focus || reinforcementInfo.selectedRecipe.combinedAspects || []).map((aspect, i) => (
                  <Badge key={i} variant="outline" className="text-xs">{aspect}</Badge>
                ))}
              </div>
            </div>

            {reinforcementInfo.priorityGoals.length > 0 && (
              <div>
                <span className="text-sm font-medium text-muted-foreground">{t('reinforcement.priorityGoals')}</span>
                <div className="space-y-2 mt-2">
                  {reinforcementInfo.priorityGoals.map((goal, i) => (
                    <div key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                      <Target className="w-3 h-3 text-warning" />
                      <span>{goal.factor}: {goal.current.toFixed(1)} → {goal.goal.toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border">
              <span>{t('reinforcement.mode')} <strong>{reinforcementInfo.mode}</strong></span>
              <span>{t('reinforcement.level')} <strong>{reinforcementInfo.breakthroughLevel}</strong></span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
