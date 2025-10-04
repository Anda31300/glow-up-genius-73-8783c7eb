import { Card } from "@/components/ui/card";
import { AdaptiveGoal, detectZone, getZoneInfo } from "@/lib/adaptivePrompts";
import { TrendingUp, Target, Award } from "lucide-react";

interface ZoneVisualizationProps {
  currentScore: number;
  originalScore?: number;
  currentTheme?: number;
  currentTechnical?: number;
  currentAesthetic?: number;
  currentPreservation?: number;
  goals: AdaptiveGoal[];
  enhancementMode?: 'intense' | 'balanced' | 'subtle';
}

export const ZoneVisualization = ({
  currentScore,
  originalScore,
  currentTheme,
  currentTechnical,
  currentAesthetic,
  currentPreservation,
  goals,
  enhancementMode
}: ZoneVisualizationProps) => {
  // Validation du score (défaut à 0 si undefined/null)
  const validScore = currentScore ?? 0;
  const zone = detectZone(validScore);
  const zoneInfo = getZoneInfo(zone);
  
  // Protection contre zoneInfo invalide
  if (!zoneInfo) {
    return null;
  }

  // Calculer le gain depuis l'original (utiliser currentScore directement pour la précision)
  const gainFromOriginal = originalScore ? (validScore - originalScore) : 0;
  
  // Mapping des modes d'amélioration
  const modeLabels = {
    intense: 'Intense 🔥',
    balanced: 'Équilibré ⚖️',
    subtle: 'Subtil 🌿'
  };
  const modeLabel = enhancementMode ? modeLabels[enhancementMode] : zoneInfo.strategy;

  // Filtrer les goals critiques et high priority
  const priorityGoals = goals.filter(g => g.priority === 'critical' || g.priority === 'high');
  
  // Calculer les projections moyennes
  const avgProjectedIterations = priorityGoals.length > 0
    ? Math.round(priorityGoals.reduce((sum, g) => sum + (g.projectedIterations || 0), 0) / priorityGoals.length)
    : 0;

  // ✅ CALCULER LA CIBLE DYNAMIQUE basée sur les goals prioritaires OU la zone actuelle
  const targetScore = (() => {
    if (priorityGoals.length > 0) {
      // Avec goals: moyenne pondérée par priorité
      const weights = { critical: 4, high: 3, medium: 2, low: 1 };
      const weightedSum = priorityGoals.reduce((sum, g) => {
        const weight = weights[g.priority] || 1;
        return sum + (g.goal * weight);
      }, 0);
      const totalWeight = priorityGoals.reduce((sum, g) => sum + (weights[g.priority] || 1), 0);
      const target = weightedSum / totalWeight;
      // Clamp entre currentScore+0.3 et 9.8
      return Math.min(Math.max(target, validScore + 0.3), 9.8);
    } else {
      // Sans goals: target dynamique basée sur la zone
      const step = zone === 'red' || zone === 'orange' ? 0.8
        : zone === 'yellow' ? 0.6
        : zone === 'green' ? 0.4
        : 0.2; // blue
      const target = Math.min(zoneInfo.max, validScore + step);
      return Math.min(target, 9.8); // Clamp global à 9.8
    }
  })();

  // Couleurs par zone pour le curseur (alignées sur les zones définies)
  const getZoneColor = (score: number): string => {
    if (score < 5) return 'bg-red-500';
    if (score < 6.5) return 'bg-orange-400';
    if (score < 8) return 'bg-yellow-400';
    if (score < 9.5) return 'bg-green-500';
    return 'bg-blue-500';
  };

  const cursorColor = getZoneColor(validScore);

  return (
    <Card className={`p-6 bg-card/50 backdrop-blur-sm border-2 transition-colors ${
      zone === 'red' ? 'border-destructive/50' :
      zone === 'orange' ? 'border-accent/50' :
      zone === 'yellow' ? 'border-primary/50' :
      zone === 'green' ? 'border-secondary/50' :
      'border-foreground/50'
    }`}>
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
            {validScore.toFixed(2)}
          </div>
          <p className="text-xs text-muted-foreground">Score actuel</p>
        </div>
      </div>

      {/* Gain depuis l'original */}
      {originalScore && gainFromOriginal !== 0 && (
        <div className="mb-4 p-3 bg-primary/10 rounded-lg border border-primary/20 flex items-center gap-2">
          <Award className="w-5 h-5 text-primary shrink-0" />
          <p className="text-sm font-medium text-foreground">
            Gain depuis l'original : <span className="text-primary text-lg">+{gainFromOriginal.toFixed(2)} pts</span>
          </p>
        </div>
      )}

      {/* Stratégie */}
      <div className={`mb-4 p-3 rounded-lg border ${
        zone === 'red' ? 'bg-destructive/10 border-destructive/30' :
        zone === 'orange' ? 'bg-accent/10 border-accent/30' :
        zone === 'yellow' ? 'bg-primary/10 border-primary/30' :
        zone === 'green' ? 'bg-secondary/10 border-secondary/30' :
        'bg-muted/30 border-border/30'
      }`}>
        <p className="text-sm font-medium text-foreground flex items-center gap-2">
          <Target className="w-4 h-4" />
          Mode d'amélioration : <span className="font-bold">{modeLabel}</span>
        </p>
      </div>

      {/* Barre de progression visuelle 0-10 */}
      <div className="mb-6">
        <div className="relative h-10 bg-muted/50 rounded-full overflow-hidden border-2 border-border/30">
          {/* Segments de zones en arrière-plan avec couleurs exactes */}
          <div className="absolute inset-0 flex">
            <div className="w-[50%] bg-red-500" />       {/* Rouge: 0-5 (50%) */}
            <div className="w-[15%] bg-orange-400" />    {/* Orange: 5-6.5 (15%) */}
            <div className="w-[15%] bg-yellow-400" />    {/* Jaune: 6.5-8 (15%) */}
            <div className="w-[15%] bg-green-500" />     {/* Vert: 8-9.5 (15%) */}
            <div className="w-[5%] bg-blue-500" />       {/* Bleu: 9.5-10 (5%) */}
          </div>
          
          {/* ✅ MINI-LABELS aux ruptures de couleurs */}
          <div className="absolute top-1/2 -translate-y-1/2 left-[50%] -translate-x-1/2 text-xs font-bold text-white/80 drop-shadow-md z-5">
            5.0
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 left-[65%] -translate-x-1/2 text-xs font-bold text-white/80 drop-shadow-md z-5">
            6.5
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 left-[80%] -translate-x-1/2 text-xs font-bold text-white/80 drop-shadow-md z-5">
            8.0
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 left-[95%] -translate-x-1/2 text-xs font-bold text-white/80 drop-shadow-md z-5">
            9.5
          </div>
          
          {/* Curseur de score actuel - couleur synchronisée avec la zone */}
          <div 
            className={`absolute top-0 bottom-0 w-2 ${cursorColor} shadow-xl transition-all duration-500 z-20`}
            style={{ left: `${(validScore / 10) * 100}%` }}
          >
            <div className={`absolute -top-1 -left-2.5 w-7 h-7 ${cursorColor} rounded-full border-4 border-background shadow-xl animate-pulse`} />
          </div>

          {/* Marqueur de cible dynamique 🎯 */}
          <div 
            className="absolute top-0 bottom-0 w-1 bg-blue-500 shadow-lg z-10"
            style={{ left: `${(targetScore / 10) * 100}%` }}
          >
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex flex-col items-center">
              <span className="text-xs font-bold text-blue-500 bg-background/90 px-2 py-0.5 rounded border border-blue-500/30 whitespace-nowrap">
                🎯 Cible
              </span>
              <div className="w-0.5 h-2 bg-blue-500" />
            </div>
          </div>
        </div>
        
        {/* Légende sous la jauge */}
        <div className="flex items-center justify-center gap-6 mt-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-background border-2 border-foreground rounded-full shadow-md" />
            <span className="font-medium text-muted-foreground">Votre score</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm">🎯</span>
            <span className="font-medium text-blue-500">Cible ({targetScore.toFixed(1)})</span>
          </div>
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
            <p className="text-sm font-medium text-foreground mb-3">Objectifs prioritaires :</p>
            {priorityGoals.map((goal, idx) => (
              <div key={idx} className={`p-3 rounded-lg border-2 transition-all ${
                goal.priority === 'critical' 
                  ? 'bg-destructive/10 border-destructive/30' 
                  : 'bg-primary/10 border-primary/30'
              }`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-lg ${goal.priority === 'critical' ? '🚨' : '⚡'}`}>
                        {goal.priority === 'critical' ? '🚨' : '⚡'}
                      </span>
                      <p className="text-sm font-bold text-foreground">{goal.label}</p>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{goal.rationale}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-base font-bold text-foreground whitespace-nowrap">
                      {goal.current.toFixed(1)} <span className="text-muted-foreground">→</span> {goal.goal.toFixed(1)}
                    </p>
                    <p className="text-xs font-medium text-muted-foreground">
                      {goal.priority === 'critical' ? 'Critique' : 'Haute'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
