import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AdaptiveGoal, detectZone, getZoneInfo } from "@/lib/adaptivePrompts";
import { TrendingUp, Target } from "lucide-react";

interface ZoneVisualizationProps {
  currentScore: number;
  currentTheme?: number;
  currentTechnical?: number;
  currentAesthetic?: number;
  currentPreservation?: number;
  goals: AdaptiveGoal[];
}

export const ZoneVisualization = ({
  currentScore,
  currentTheme,
  currentTechnical,
  currentAesthetic,
  currentPreservation,
  goals
}: ZoneVisualizationProps) => {
  // Validation du score (défaut à 0 si undefined/null)
  const validScore = currentScore ?? 0;
  const zone = detectZone(validScore);
  const zoneInfo = getZoneInfo(zone);
  
  // Protection contre zoneInfo invalide
  if (!zoneInfo) {
    return null;
  }
  
  // Calculer le score moyen des facteurs si disponibles
  const factorScores = [currentTheme, currentTechnical, currentAesthetic, currentPreservation].filter(s => s !== undefined) as number[];
  const avgFactorScore = factorScores.length > 0 
    ? factorScores.reduce((sum, s) => sum + s, 0) / factorScores.length
    : validScore;

  // Filtrer les goals critiques et high priority
  const priorityGoals = goals.filter(g => g.priority === 'critical' || g.priority === 'high');
  
  // Calculer les projections moyennes
  const avgProjectedIterations = priorityGoals.length > 0
    ? Math.round(priorityGoals.reduce((sum, g) => sum + (g.projectedIterations || 0), 0) / priorityGoals.length)
    : 0;

  // Couleurs de la barre de progression par zone
  const getProgressBarColor = (score: number): string => {
    if (score < 5) return 'bg-destructive';
    if (score < 6.5) return 'bg-accent';
    if (score < 8) return 'bg-primary';
    if (score < 9.5) return 'bg-secondary';
    return 'bg-primary';
  };

  return (
    <Card className="p-6 bg-card/50 backdrop-blur-sm border-border/50">
      {/* En-tête de zone */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{zoneInfo.emoji}</span>
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Zone {zoneInfo.name}
            </h3>
            <p className="text-sm text-muted-foreground">
              {zoneInfo.min.toFixed(1)} - {zoneInfo.max.toFixed(1)} / 10
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-foreground">
            {avgFactorScore.toFixed(2)}
          </div>
          <p className="text-xs text-muted-foreground">Score actuel</p>
        </div>
      </div>

      {/* Stratégie */}
      <div className="mb-4 p-3 bg-muted/30 rounded-lg border border-border/30">
        <p className="text-sm font-medium text-foreground flex items-center gap-2">
          <Target className="w-4 h-4" />
          Stratégie : <span className="text-primary">{zoneInfo.strategy}</span>
        </p>
      </div>

      {/* Barre de progression visuelle 0-10 */}
      <div className="mb-6">
        <div className="relative h-8 bg-muted/50 rounded-full overflow-hidden border border-border/30">
          {/* Segments de zones en arrière-plan */}
          <div className="absolute inset-0 flex">
            <div className="w-[50%] bg-destructive/20" />
            <div className="w-[15%] bg-accent/20" />
            <div className="w-[15%] bg-primary/20" />
            <div className="w-[15%] bg-secondary/20" />
            <div className="w-[5%] bg-foreground/30" />
          </div>
          
          {/* Curseur de score actuel */}
          <div 
            className="absolute top-0 bottom-0 w-1 bg-foreground shadow-lg transition-all duration-500"
            style={{ left: `${(avgFactorScore / 10) * 100}%` }}
          >
            <div className="absolute -top-1 -left-2 w-5 h-5 bg-foreground rounded-full border-2 border-background shadow-lg" />
          </div>
        </div>
        
        {/* Légende des zones */}
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>0</span>
          <span>5</span>
          <span>6.5</span>
          <span>8</span>
          <span>9.5</span>
          <span>10</span>
        </div>
      </div>

      {/* Projections et objectifs */}
      {priorityGoals.length > 0 && (
        <div className="space-y-3">
          {avgProjectedIterations > 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span>
                Projection : <strong className="text-foreground">{avgProjectedIterations}</strong> itération{avgProjectedIterations > 1 ? 's' : ''} estimée{avgProjectedIterations > 1 ? 's' : ''}
              </span>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Objectifs prioritaires :</p>
            {priorityGoals.map((goal, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 bg-muted/20 rounded-lg border border-border/20">
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{goal.label}</p>
                  <p className="text-xs text-muted-foreground">{goal.rationale}</p>
                </div>
                <div className="text-right ml-4">
                  <p className="text-sm font-bold text-foreground">
                    {goal.current.toFixed(1)} → {goal.goal.toFixed(1)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {goal.priority === 'critical' ? '🚨 Critique' : '⚡ Haute'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
