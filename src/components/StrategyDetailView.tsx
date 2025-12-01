import { Badge } from "@/components/ui/badge";

interface StrategyDetailViewProps {
  strategy: {
    strategyName: string;
    improvementApproach: string;
    combinedAspects: string[];
    weightDistribution?: { 
      preservation: number; 
      aesthetic: number; 
      technical: number; 
      theme: number;
    };
  };
  variantIndex: number;
  variantScore: number;
  currentScore: number;
}

const humanizeAspectCore = (aspect: string): string => {
  return aspect
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const StrategyDetailView = ({ 
  strategy, 
  variantScore, 
  currentScore 
}: StrategyDetailViewProps) => {
  const gain = variantScore - currentScore;
  
  return (
    <div className="space-y-2 text-xs bg-gradient-to-r from-primary/5 to-primary/10 p-3 rounded-lg border border-primary/20">
      {/* Strategy Name */}
      <div className="font-semibold text-primary flex items-center gap-1">
        <span>🧪</span>
        <span>{strategy.strategyName}</span>
      </div>
      
      {/* Approach */}
      {strategy.improvementApproach && strategy.improvementApproach.trim() !== '' && (
        <div className="text-muted-foreground text-[11px] leading-relaxed italic">
          "{strategy.improvementApproach}"
        </div>
      )}
      {(!strategy.improvementApproach || strategy.improvementApproach.trim() === '') && (
        <div className="text-muted-foreground text-[11px] leading-relaxed italic">
          "Amélioration globale ciblée"
        </div>
      )}
      
      {/* Expected Gain */}
      {gain !== 0 && (
        <Badge variant={gain > 0 ? "default" : "destructive"} className="text-xs">
          {gain > 0 ? '+' : ''}{gain.toFixed(1)} pts
        </Badge>
      )}
      
      {/* Combined Aspects */}
      <div className="space-y-1">
        <h5 className="font-medium text-foreground">Aspects ciblés:</h5>
        <div className="flex flex-wrap gap-1">
          {strategy.combinedAspects.slice(0, 3).map((aspect, i) => (
            <span 
              key={i} 
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/50 rounded-full text-[10px]"
            >
              🔥 {humanizeAspectCore(aspect)}
            </span>
          ))}
        </div>
      </div>
      
      {/* Weight Distribution */}
      {strategy.weightDistribution && (
        <div className="pt-2 border-t border-primary/10">
          <h5 className="font-medium text-foreground mb-1">Priorités:</h5>
          <div className="grid grid-cols-4 gap-1">
            <div className="text-center p-1 bg-white/30 rounded">
              <div className="text-[9px] text-muted-foreground">Pres</div>
              <div className="font-bold text-[10px]">
                {(strategy.weightDistribution.preservation * 100).toFixed(0)}%
              </div>
            </div>
            <div className="text-center p-1 bg-white/30 rounded">
              <div className="text-[9px] text-muted-foreground">Aes</div>
              <div className="font-bold text-[10px]">
                {(strategy.weightDistribution.aesthetic * 100).toFixed(0)}%
              </div>
            </div>
            <div className="text-center p-1 bg-white/30 rounded">
              <div className="text-[9px] text-muted-foreground">Tech</div>
              <div className="font-bold text-[10px]">
                {(strategy.weightDistribution.technical * 100).toFixed(0)}%
              </div>
            </div>
            <div className="text-center p-1 bg-white/30 rounded">
              <div className="text-[9px] text-muted-foreground">Th</div>
              <div className="font-bold text-[10px]">
                {(strategy.weightDistribution.theme * 100).toFixed(0)}%
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
