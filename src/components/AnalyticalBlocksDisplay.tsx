import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Target } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { AnalyticalBlock } from "@/lib/utils";

interface AnalyticalBlocksDisplayProps {
  blocks: AnalyticalBlock[];
}

export const AnalyticalBlocksDisplay = ({ blocks }: AnalyticalBlocksDisplayProps) => {
  const { t } = useLanguage();
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          {t('analysis.blocks.title')}
        </CardTitle>
        <CardDescription>
          {t('analysis.blocks.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {blocks.map((block, idx) => (
            <AccordionItem key={idx} value={`block-${idx}`}>
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3 text-left">
                  <Badge variant="outline">{idx + 1}</Badge>
                  <div className="flex flex-col">
                    <span className="font-semibold">{block.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {block.primaryFocus || 'N/A'} • {block.intensityMode || 'N/A'}
                    </span>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 pt-2">
                  {/* Overall Rationale */}
                  <div>
                    <h4 className="text-sm font-semibold mb-1">
                      {t('analysis.blocks.rationale')}
                    </h4>
                    <p className="text-sm text-muted-foreground">{block.overallRationale}</p>
                  </div>
                  
                  {/* Decision Logic */}
                  <div>
                    <h4 className="text-sm font-semibold mb-2">
                      {t('analysis.blocks.decisionLogic')}
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div><strong>Category:</strong> {block.category}</div>
                      <div><strong>SubCategory:</strong> {block.subCategory}</div>
                      <div><strong>Intensity:</strong> {block.intensityMode}</div>
                      <div>
                        <strong>Weights:</strong> P:{((block.weightDistribution?.preservation ?? 0) * 100).toFixed(0)}%
                        A:{((block.weightDistribution?.aesthetic ?? 0) * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>
                  
                  {/* Current Scores Context */}
                  <div>
                    <h4 className="text-sm font-semibold mb-2">
                      {t('analysis.blocks.currentScores')}
                    </h4>
                    <div className="grid grid-cols-4 gap-2">
                      <Badge variant="secondary">T: {(block.currentScores?.theme ?? 0).toFixed(1)}</Badge>
                      <Badge variant="secondary">Tech: {(block.currentScores?.technical ?? 0).toFixed(1)}</Badge>
                      <Badge variant="secondary">Aes: {(block.currentScores?.aesthetic ?? 0).toFixed(1)}</Badge>
                      <Badge variant="secondary">Pres: {(block.currentScores?.preservation ?? 0).toFixed(1)}</Badge>
                    </div>
                  </div>
                  
                  {/* Targeted Improvements */}
                  <div>
                    <h4 className="text-sm font-semibold mb-2">
                      {t('analysis.blocks.improvements')}
                    </h4>
                    {(block.targetedImprovements || []).map((imp, i) => (
                      <div key={i} className="p-2 bg-muted/50 rounded-md text-sm space-y-1">
                        <div className="flex items-center gap-2">
                          <Target className="w-3 h-3" />
                          <span className="font-medium">{imp.label || imp.aspect}</span>
                        </div>
                        <p className="text-muted-foreground">{imp.reasoning}</p>
                        <Badge variant="outline" className="text-xs">{imp.expectedChange}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
};
