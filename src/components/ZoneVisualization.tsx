import { Card } from "@/components/ui/card";
import { AdaptiveGoal, detectZone, getZoneInfo } from "@/lib/adaptivePrompts";
import { TrendingUp, Target, Award } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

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
    <Card className={`p-4 bg-card/50 backdrop-blur-sm border transition-colors ${
      zone === 'red' ? 'border-destructive/30' :
      zone === 'orange' ? 'border-accent/30' :
      zone === 'yellow' ? 'border-primary/30' :
      zone === 'green' ? 'border-secondary/30' :
      'border-foreground/30'
    }`}>
      {/* En-tête de zone - Plus compact */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{zoneInfo.emoji}</span>
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Zone {zoneInfo.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              {zoneInfo.min.toFixed(1)} - {zoneInfo.max.toFixed(1)} / 10
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold text-foreground">
            {validScore.toFixed(2)}
          </div>
          <p className="text-xs text-muted-foreground">Score actuel</p>
        </div>
      </div>

      {/* Gain depuis l'original - Plus compact */}
      {originalScore && gainFromOriginal !== 0 && (
        <div className="mb-3 p-2 bg-primary/10 rounded-lg border border-primary/20 flex items-center gap-2">
          <Award className="w-4 h-4 text-primary shrink-0" />
          <p className="text-xs font-medium text-foreground">
            Gain : <span className="text-primary">+{gainFromOriginal.toFixed(2)} pts</span>
          </p>
        </div>
      )}

      {/* Barre de progression visuelle 0-10 - Simplifiée */}
      <div className="mb-10">
        <div className="relative h-8 bg-muted/50 rounded-full overflow-hidden border border-border/30">
          {/* Segments de zones en arrière-plan avec couleurs exactes */}
          <div className="absolute inset-0 flex">
            <div className="w-[50%] bg-red-500" />
            <div className="w-[15%] bg-orange-400" />
            <div className="w-[15%] bg-yellow-400" />
            <div className="w-[15%] bg-green-500" />
            <div className="w-[5%] bg-blue-500" />
          </div>
          
          {/* Repères numériques pour lecture précise */}
          <div className="absolute -bottom-6 inset-x-0 flex justify-between text-[10px] font-medium px-0.5">
            {[0, 5.0, 6.5, 8.0, 9.5, 10].map((value, idx) => {
              const isInZone = currentScore >= value && currentScore < (idx < 5 ? [0, 5.0, 6.5, 8.0, 9.5, 10][idx + 1] : 11);
              return (
                <span 
                  key={value}
                  className={cn(
                    "transition-all duration-300",
                    isInZone ? "text-primary font-bold scale-110" : "text-muted-foreground"
                  )}
                  style={idx > 0 && idx < 5 ? { 
                    position: 'absolute', 
                    left: `${(value / 10) * 100}%`, 
                    transform: 'translateX(-50%)' 
                  } : {}}
                >
                  {value === 0 ? '0' : value === 10 ? '10' : value.toFixed(1)}
                </span>
              );
            })}
          </div>
          
          {/* Curseur de score actuel - Minimaliste */}
          <div 
            className={`absolute top-0 bottom-0 w-1 ${cursorColor} shadow-lg transition-all duration-500 z-20`}
            style={{ left: `${(validScore / 10) * 100}%` }}
            title={`Score actuel: ${validScore.toFixed(2)}/10`}
            aria-label={`Score actuel: ${validScore.toFixed(2)}/10`}
          >
            <div className={`absolute -top-0.5 -left-1 w-2.5 h-2.5 ${cursorColor} rounded-full border-transparent shadow-lg`} />
          </div>

          {/* Marqueur de cible dynamique 🎯 - Minimaliste */}
          <div 
            className="absolute top-0 bottom-0 flex items-center z-10"
            style={{ left: `${(targetScore / 10) * 100}%` }}
            title={`Cible: ${targetScore.toFixed(1)}/10`}
            aria-label={`Cible: ${targetScore.toFixed(1)}/10`}
          >
            {/* Ligne fine semi-transparente */}
            <div className="w-0.5 h-full bg-gradient-to-b from-transparent via-foreground/60 to-transparent" />
            
            {/* Emoji cible flottante */}
            <span 
              className="absolute -top-6 -left-2 text-lg filter drop-shadow-lg"
              style={{ textShadow: '0 0 4px rgba(0,0,0,0.3)' }}
            >
              🎯
            </span>
          </div>
        </div>
        
        {/* Légende du panneau de score */}
        <div className="flex items-center justify-center gap-6 mt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className={`w-3 h-3 ${cursorColor} rounded-full border-2 border-background shadow-sm`} />
            <span>Votre score</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1">
              <div className="w-0.5 h-4 bg-black dark:bg-white" />
              <span className="text-base">🎯</span>
            </div>
            <span>Cible</span>
          </div>
        </div>
      </div>

      {/* Projections et objectifs - Dans un accordéon pour un design plus épuré */}
      {priorityGoals.length > 0 && (
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="goals" className="border-none">
            <AccordionTrigger className="py-2 text-sm font-medium text-foreground hover:no-underline">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                <span>Objectifs prioritaires ({priorityGoals.length})</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-2 pt-2">
              {avgProjectedIterations > 0 && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <TrendingUp className="w-3 h-3 text-primary" />
                  <span>
                    Projection : <strong className="text-foreground">{avgProjectedIterations}</strong> itération{avgProjectedIterations > 1 ? 's' : ''}
                  </span>
                </div>
              )}

              {priorityGoals.map((goal, idx) => (
                <div key={idx} className={`p-2 rounded-lg border transition-all ${
                  goal.priority === 'critical' 
                    ? 'bg-destructive/10 border-destructive/30' 
                    : 'bg-primary/10 border-primary/30'
                }`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-base">
                          {goal.priority === 'critical' ? '🚨' : '⚡'}
                        </span>
                        <p className="text-xs font-bold text-foreground">{goal.label}</p>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{goal.description}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-foreground whitespace-nowrap">
                        {goal.current.toFixed(1)} → {goal.goal.toFixed(1)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </Card>
  );
};
