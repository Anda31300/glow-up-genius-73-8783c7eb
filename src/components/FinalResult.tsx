import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { AnalyticalBlocksDisplay } from "@/components/AnalyticalBlocksDisplay";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Download,
  Share2,
  Eye,
  Wand2,
  Sparkles,
  Brain,
  Lightbulb,
  ChevronRight,
  RefreshCcw
} from "lucide-react";

// 🔬 v12.9.3: Quantum Scoring Types
interface QuantumSubScores {
  identity?: {
    osteological?: number;
    skin_texture?: number;
    skin_tone?: number;
    feature_fidelity?: number;
  };
  theme?: {
    lighting_match?: number;
    background_logic?: number;
    outfit_coherence?: number;
    mood_alignment?: number;
  };
  aesthetics?: {
    color_harmony?: number;
    depth_bokeh?: number;
    composition?: number;
    visual_pop?: number;
  };
  technical?: {
    sharpness?: number;
    denoise_quality?: number;
    exposure?: number;
    resolution?: number;
  };
}

interface FinalResultProps {
  // Images
  originalImageUrl: string;
  enhancedImageUrl: string;

  // Scores (Quantum Scoring format)
  scores?: {
    identity: number;
    theme: number;
    aesthetics: number;
    technical: number;
    final_score: number;
  };
  subScores?: QuantumSubScores;
  originalScore?: number;

  // AI Context
  geminiPrompt?: string;
  strategyName?: string;
  strategyDescription?: string;
  coherentPrompt?: string;

  // Refinement info
  isRefinement?: boolean;
  refinementGoal?: string;
  refinementDiagnosis?: string;
  // V31: multi-target outcomes for richer display (primary + secondaries with status)
  targetOutcomes?: import('@/types/enhancement').TargetOutcome[];

  // Actions
  onDownload?: () => void;
  onShare?: () => void;
  onRefine?: () => void;
  onRegenerate?: () => void;
  canRefine?: boolean;
}

export const FinalResult = ({
  originalImageUrl,
  enhancedImageUrl,
  scores,
  subScores,
  originalScore,
  geminiPrompt,
  strategyName,
  strategyDescription,
  coherentPrompt,
  isRefinement,
  refinementGoal,
  refinementDiagnosis,
  targetOutcomes,
  onDownload,
  onShare,
  onRefine,
  onRegenerate,
  canRefine = true
}: FinalResultProps) => {
  const { t } = useLanguage();
  const [showFullPrompt, setShowFullPrompt] = useState(false);

  const finalScore = scores?.final_score ?? 7.5;
  const improvement = originalScore ? (finalScore - originalScore) : 0;

  // v16.1: Score count-up animation
  const [displayScore, setDisplayScore] = useState(0);
  useEffect(() => {
    let frame: number;
    const start = performance.now();
    const duration = 800;
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setDisplayScore(Number((finalScore * eased).toFixed(1)));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [finalScore]);

  // Score color
  const getScoreColor = (score: number): string => {
    if (score >= 8) return 'text-green-500';
    if (score >= 6) return 'text-amber-500';
    return 'text-red-500';
  };

  return (
    <div className="space-y-6">
      {/* 🎯 HERO: Before/After Comparison */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              {t('finalResult.beforeAfterTitle')}
            </div>
            <div className="flex items-center gap-2">
              {improvement > 0 && (
                <Badge variant="secondary" className="text-green-600">
                  +{improvement.toFixed(1)} pts
                </Badge>
              )}
              <Badge variant="default" className={`text-lg px-3 py-1 ${getScoreColor(finalScore)}`} role="status" aria-live="polite" aria-label={`Score: ${finalScore.toFixed(1)}/10`}>
                {displayScore.toFixed(1)}/10
              </Badge>
            </div>
          </CardTitle>
          {isRefinement && refinementGoal && (
            <CardDescription className="flex flex-col gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Wand2 className="w-4 h-4 shrink-0" />
                {/* V31: multi-target display — show all 3 outcomes with status icons, fallback to mono if absent */}
                {targetOutcomes && targetOutcomes.length > 0 ? (
                  <span className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-muted-foreground">{t('finalResult.refinement')}:</span>
                    {targetOutcomes.map((o, idx) => {
                      const sign = o.delta >= 0 ? '+' : '';
                      const label = (o.key || '').replace(/_/g, ' ');
                      const statusIcon: Record<string, string> = { ACHIEVED: '🎯', IMPROVED: '✅', STABLE: '=', REGRESSED: '⚠️' };
                      const statusColor: Record<string, string> = {
                        ACHIEVED: 'text-emerald-500', IMPROVED: 'text-sky-500', STABLE: 'text-muted-foreground', REGRESSED: 'text-rose-500',
                      };
                      return (
                        <span key={idx} className={`inline-flex items-center gap-1 text-xs ${statusColor[o.status] ?? ''}`}>
                          <span>{statusIcon[o.status] ?? ''}</span>
                          <span className="font-medium">{label}</span>
                          <span className="tabular-nums">{sign}{o.delta.toFixed(1)}</span>
                          {idx < targetOutcomes.length - 1 && <span className="text-muted-foreground/50">·</span>}
                        </span>
                      );
                    })}
                  </span>
                ) : (
                  <span>
                    {t('finalResult.refinement')}: {refinementGoal.replace(/_/g, ' ')}
                  </span>
                )}
              </div>
              {refinementDiagnosis && (!targetOutcomes || targetOutcomes.length === 0) && (
                <span className="text-xs text-muted-foreground">{refinementDiagnosis}</span>
              )}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <div className="relative aspect-[4/3] w-full max-w-2xl mx-auto rounded-lg overflow-hidden border">
            <BeforeAfterSlider
              beforeSrc={originalImageUrl}
              afterSrc={enhancedImageUrl}
              beforeAlt={t('finalResult.originalImage')}
              afterAlt={t('finalResult.enhancedImage')}
              isFullscreen={true}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {onDownload && (
              <Button onClick={onDownload} variant="default" className="gap-2">
                <Download className="w-4 h-4" />
                {t('finalResult.download')}
              </Button>
            )}
            {onShare && (
              <Button onClick={onShare} variant="outline" className="gap-2">
                <Share2 className="w-4 h-4" />
                {t('finalResult.share')}
              </Button>
            )}
            {canRefine && onRefine && (
              <Button onClick={onRefine} variant="outline" className="gap-2">
                <Wand2 className="w-4 h-4" />
                {t('finalResult.refine')}
              </Button>
            )}
            {onRegenerate && (
              <Button onClick={onRegenerate} variant="ghost" className="gap-2">
                <RefreshCcw className="w-4 h-4" />
                {t('finalResult.regenerate')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 📊 QUANTUM SCORES: Expandable 16 Sub-Scores */}
      {scores && (
        <AnalyticalBlocksDisplay
          scores={scores}
          subScores={subScores}
          weights={{
            identity: 25,
            theme: 25,
            aesthetics: 25,
            technical: 25
          }}
        />
      )}

      {/* 🧠 EXPERTISE: AI Vision & Strategy Accordions */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            {t('finalResult.aiExpertise')}
          </CardTitle>
          <CardDescription>
            {t('finalResult.aiExpertiseDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {/* Vision IA (Gemini Prompt) */}
            {geminiPrompt && (
              <AccordionItem value="vision">
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-500" />
                    <span>{t('finalResult.aiVision')}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="bg-muted/50 rounded-lg p-4 text-sm font-mono">
                    <p className={`whitespace-pre-wrap ${!showFullPrompt && geminiPrompt.length > 500 ? 'line-clamp-6' : ''}`}>
                      {geminiPrompt}
                    </p>
                    {geminiPrompt.length > 500 && (
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => setShowFullPrompt(!showFullPrompt)}
                        className="mt-2 p-0 h-auto"
                      >
                        {showFullPrompt
                          ? t('finalResult.showLess')
                          : t('finalResult.showAll')}
                        <ChevronRight className={`w-4 h-4 ml-1 transition-transform ${showFullPrompt ? 'rotate-90' : ''}`} />
                      </Button>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}

            {/* Strategy */}
            {(strategyName || coherentPrompt) && (
              <AccordionItem value="strategy">
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <span>{t('finalResult.appliedStrategy')}</span>
                    {strategyName && (
                      <Badge variant="outline" className="ml-2">{strategyName}</Badge>
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    {strategyDescription && (
                      <div>
                        <h4 className="text-sm font-semibold mb-1">
                          {t('finalResult.description')}
                        </h4>
                        <p className="text-sm text-muted-foreground">{strategyDescription}</p>
                      </div>
                    )}

                    {coherentPrompt && (
                      <div>
                        <h4 className="text-sm font-semibold mb-1">
                          {t('finalResult.coherentPrompt')}
                        </h4>
                        <div className="bg-muted/50 rounded-lg p-3 text-xs font-mono whitespace-pre-wrap">
                          {coherentPrompt}
                        </div>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}

            {/* Refinement Info (if applicable) */}
            {isRefinement && refinementGoal && (
              <AccordionItem value="refinement">
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-2">
                    <Wand2 className="w-4 h-4 text-blue-500" />
                    <span>{t('finalResult.refinementDetails')}</span>
                    <Badge variant="secondary" className="ml-2">
                      {refinementGoal.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-semibold mb-1">
                        {t('finalResult.correctionGoal')}
                      </h4>
                      <Badge variant="outline" className="text-sm">
                        {refinementGoal.replace(/_/g, ' ').replace(/^fix /, '')}
                      </Badge>
                    </div>

                    {refinementDiagnosis && (
                      <div>
                        <h4 className="text-sm font-semibold mb-1">
                          {t('finalResult.diagnosis')}
                        </h4>
                        <p className="text-sm text-muted-foreground">{refinementDiagnosis}</p>
                      </div>
                    )}

                    <Separator />

                    <p className="text-xs text-muted-foreground italic">
                      {t('finalResult.quantumScoringNote')}
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
};
