import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

interface CompactScoreCardProps {
  score: number;
  change?: number;
  label?: string;
}

export const CompactScoreCard = ({ score, change, label }: CompactScoreCardProps) => (
  <div className="flex items-center gap-2 justify-center">
    <div className="flex flex-col items-center">
      {label && <span className="text-xs text-muted-foreground mb-1">{label}</span>}
      <Badge variant="default" className="text-xl px-4 py-2">
        {score.toFixed(1)}/10
      </Badge>
    </div>
    {change !== undefined && change !== 0 && (
      <Badge 
        variant={change > 0 ? "default" : "destructive"} 
        className="gap-1 px-3 py-1"
      >
        {change > 0 ? (
          <TrendingUp className="w-3 h-3" />
        ) : (
          <TrendingDown className="w-3 h-3" />
        )}
        {change > 0 ? '+' : ''}{Math.abs(change).toFixed(1)}
      </Badge>
    )}
  </div>
);
