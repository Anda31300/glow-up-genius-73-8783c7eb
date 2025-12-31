import { useState } from "react";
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
  onDownload,
  onShare,
  onRefine,
  onRegenerate,
  canRefine = true
}: FinalResultProps) => {
  const { language } = useLanguage();
  const [showFullPrompt, setShowFullPrompt] = useState(false);

  const finalScore = scores?.final_score ?? 7.5;
  const improvement = originalScore ? (finalScore - originalScore) : 0;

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
              {language === 'fr' ? 'Comparaison Avant/Après' : 'Before/After Comparison'}
            </div>
            <div className="flex items-center gap-2">
              {improvement > 0 && (
                <Badge variant="secondary" className="text-green-600">
                  +{improvement.toFixed(1)} pts
                </Badge>
              )}
              <Badge variant="default" className={`text-lg px-3 py-1 ${getScoreColor(finalScore)}`}>
                {finalScore.toFixed(1)}/10
              </Badge>
            </div>
          </CardTitle>
          {isRefinement && refinementGoal && (
            <CardDescription className="flex items-center gap-2">
              <Wand2 className="w-4 h-4" />
              {language === 'fr' ? 'Affinage' : 'Refinement'}: {refinementGoal.replace(/_/g, ' ')}
              {refinementDiagnosis && (
                <span className="text-xs">- {refinementDiagnosis}</span>
              )}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <div className="relative aspect-[4/3] w-full max-w-2xl mx-auto rounded-lg overflow-hidden border">
            <BeforeAfterSlider
              beforeSrc={originalImageUrl}
              afterSrc={enhancedImageUrl}
              beforeAlt={language === 'fr' ? 'Image originale' : 'Original image'}
              afterAlt={language === 'fr' ? 'Image améliorée' : 'Enhanced image'}
              isFullscreen={true}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {onDownload && (
              <Button onClick={onDownload} variant="default" className="gap-2">
                <Download className="w-4 h-4" />
                {language === 'fr' ? 'Télécharger' : 'Download'}
              </Button>
            )}
            {onShare && (
              <Button onClick={onShare} variant="outline" className="gap-2">
                <Share2 className="w-4 h-4" />
                {language === 'fr' ? 'Partager' : 'Share'}
              </Button>
            )}
            {canRefine && onRefine && (
              <Button onClick={onRefine} variant="outline" className="gap-2">
                <Wand2 className="w-4 h-4" />
                {language === 'fr' ? 'Affiner' : 'Refine'}
              </Button>
            )}
            {onRegenerate && (
              <Button onClick={onRegenerate} variant="ghost" className="gap-2">
                <RefreshCcw className="w-4 h-4" />
                {language === 'fr' ? 'Régénérer' : 'Regenerate'}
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
            {language === 'fr' ? 'Expertise IA' : 'AI Expertise'}
          </CardTitle>
          <CardDescription>
            {language === 'fr'
              ? "Découvrez l'analyse et la stratégie utilisées"
              : 'Discover the analysis and strategy used'}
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
                    <span>{language === 'fr' ? 'Vision IA (Prompt Gemini)' : 'AI Vision (Gemini Prompt)'}</span>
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
                          ? (language === 'fr' ? 'Voir moins' : 'Show less')
                          : (language === 'fr' ? 'Voir tout' : 'Show all')}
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
                    <span>{language === 'fr' ? 'Stratégie Appliquée' : 'Applied Strategy'}</span>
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
                          {language === 'fr' ? 'Description' : 'Description'}
                        </h4>
                        <p className="text-sm text-muted-foreground">{strategyDescription}</p>
                      </div>
                    )}

                    {coherentPrompt && (
                      <div>
                        <h4 className="text-sm font-semibold mb-1">
                          {language === 'fr' ? 'Prompt Cohérent (Bridge)' : 'Coherent Prompt (Bridge)'}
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
                    <span>{language === 'fr' ? 'Détails Affinage' : 'Refinement Details'}</span>
                    <Badge variant="secondary" className="ml-2">
                      {refinementGoal.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-semibold mb-1">
                        {language === 'fr' ? 'Objectif de Correction' : 'Correction Goal'}
                      </h4>
                      <Badge variant="outline" className="text-sm">
                        {refinementGoal.replace(/_/g, ' ').replace(/^fix /, '')}
                      </Badge>
                    </div>

                    {refinementDiagnosis && (
                      <div>
                        <h4 className="text-sm font-semibold mb-1">
                          {language === 'fr' ? 'Diagnostic' : 'Diagnosis'}
                        </h4>
                        <p className="text-sm text-muted-foreground">{refinementDiagnosis}</p>
                      </div>
                    )}

                    <Separator />

                    <p className="text-xs text-muted-foreground italic">
                      {language === 'fr'
                        ? 'Cet affinage a été généré automatiquement par le système Quantum Scoring v2.0'
                        : 'This refinement was automatically generated by Quantum Scoring v2.0'}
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
