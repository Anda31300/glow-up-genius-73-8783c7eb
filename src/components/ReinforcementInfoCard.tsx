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
    <Card className="p-6 border-blue-200 bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/20 dark:to-background dark:border-blue-800">
      <div className="flex items-start gap-4 mb-4">
        <Sparkles className="w-6 h-6 text-blue-500 mt-1" />
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
            {t('reinforcement.title')}
          </h3>
          
          {selectedStrategy && (
            <div className="mb-4 p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg border border-blue-300 dark:border-blue-700">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-medium text-blue-900 dark:text-blue-100">{t('reinforcement.selectedStrategy')}</span>
              </div>
              <p className="text-sm text-blue-800 dark:text-blue-200 font-semibold">{selectedStrategy.name}</p>
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">{selectedStrategy.description}</p>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('reinforcement.primaryAxis')}</span>
              <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">{reinforcementInfo.selectedRecipe.primaryAxis}</p>
            </div>

            <div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('reinforcement.combinedAspects')}</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {(reinforcementInfo.selectedRecipe.technical_focus || reinforcementInfo.selectedRecipe.combinedAspects || []).map((aspect, i) => (
                  <Badge key={i} variant="outline" className="text-xs">{aspect}</Badge>
                ))}
              </div>
            </div>

            {reinforcementInfo.priorityGoals.length > 0 && (
              <div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('reinforcement.priorityGoals')}</span>
                <div className="space-y-2 mt-2">
                  {reinforcementInfo.priorityGoals.map((goal, i) => (
                    <div key={i} className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-2">
                      <Target className="w-3 h-3 text-orange-500" />
                      <span>{goal.factor}: {goal.current.toFixed(1)} → {goal.goal.toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 pt-2 border-t dark:border-gray-700">
              <span>{t('reinforcement.mode')} <strong>{reinforcementInfo.mode}</strong></span>
              <span>{t('reinforcement.level')} <strong>{reinforcementInfo.breakthroughLevel}</strong></span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
