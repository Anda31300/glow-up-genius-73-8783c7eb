import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Code } from "lucide-react";

interface DebugConsistencyPanelProps {
  combination: Record<string, unknown>;
  score: number;
  lpips?: number;
}

export const DebugConsistencyPanel = ({ 
  combination, 
  score, 
  lpips 
}: DebugConsistencyPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const searchParams = new URLSearchParams(window.location.search);
  const debugMode = searchParams.get('debug') === '1';
  
  if (!debugMode) return null;
  
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Code className="w-3 h-3" />
          Debug Data
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <pre className="text-xs bg-muted p-2 rounded mt-2 overflow-auto max-h-40">
          {JSON.stringify({
            combinationId: combination.aspect,
            category: combination.category,
            subCategory: combination.subCategory,
            intensity: combination.intensity,
            parameters: combination.parameters,
            weightDistribution: combination.weightDistribution,
            score: score,
            lpips: lpips,
            estimatedImpact: combination.estimatedImpact
          }, null, 2)}
        </pre>
      </CollapsibleContent>
    </Collapsible>
  );
};
