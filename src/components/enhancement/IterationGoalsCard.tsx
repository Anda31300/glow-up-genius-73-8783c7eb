/**
 * v15.4 V3.1: IterationGoalsCard — displays target improvement goals for current iteration.
 * Extracted from EnhancementFlow inline JSX.
 */
import { Card } from "@/components/ui/card";
import { useEnhancement } from "@/contexts/EnhancementContext";

export const IterationGoalsCard = () => {
  const { currentIterationFocus, language } = useEnhancement();

  if (!currentIterationFocus || currentIterationFocus.length === 0) return null;

  return (
    <Card className="p-4 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20 animate-scale-in">
      <h4 className="font-semibold mb-3 flex items-center gap-2">
        🎯 {language === 'fr' ? 'Améliorations recherchées' : 'Target Improvements'}
      </h4>
      <ul className="space-y-2 text-sm">
        {currentIterationFocus.map(goal => (
          <li key={goal.factor} className="flex items-start gap-2">
            <span className="text-muted-foreground">-</span>
            <span className={goal.priority === 'critical' ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'}>
              {goal.priority === 'critical' ? '🚨' : '⚡'} <strong>{goal.label}</strong>: {goal.current.toFixed(1)} → {goal.goal.toFixed(1)}
              <span className="text-muted-foreground italic ml-2">({goal.description})</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
};
