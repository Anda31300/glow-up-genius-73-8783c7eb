import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Target, User, Palette, Settings2, ChevronDown } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { AnalyticalBlock } from "@/lib/utils";
import { useState } from "react";

// 🔬 v12.9.3: Quantum Scoring Sub-Scores Interface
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

interface AnalyticalBlocksDisplayProps {
  blocks?: AnalyticalBlock[];
  // 🔬 v12.9.3: Quantum Scoring - direct scores support
  scores?: {
    identity: number;
    theme: number;
    aesthetics: number;
    technical: number;
    final_score: number;
  };
  subScores?: QuantumSubScores;
  weights?: {
    identity: number;
    theme: number;
    aesthetics: number;
    technical: number;
  };
}

// Sub-score label translations
const subScoreLabels: Record<string, Record<string, string>> = {
  fr: {
    // Identity
    osteological: 'Structure osseuse',
    skin_texture: 'Texture peau',
    skin_tone: 'Teint peau',
    feature_fidelity: 'Fidélité traits',
    // Theme
    lighting_match: 'Éclairage cohérent',
    background_logic: 'Logique arrière-plan',
    outfit_coherence: 'Cohérence tenue',
    mood_alignment: 'Alignement ambiance',
    // Aesthetics
    color_harmony: 'Harmonie couleurs',
    depth_bokeh: 'Profondeur/Bokeh',
    composition: 'Composition',
    visual_pop: 'Impact visuel',
    // Technical
    sharpness: 'Netteté',
    denoise_quality: 'Débruitage',
    exposure: 'Exposition',
    resolution: 'Résolution'
  },
  en: {
    // Identity
    osteological: 'Bone Structure',
    skin_texture: 'Skin Texture',
    skin_tone: 'Skin Tone',
    feature_fidelity: 'Feature Fidelity',
    // Theme
    lighting_match: 'Lighting Match',
    background_logic: 'Background Logic',
    outfit_coherence: 'Outfit Coherence',
    mood_alignment: 'Mood Alignment',
    // Aesthetics
    color_harmony: 'Color Harmony',
    depth_bokeh: 'Depth/Bokeh',
    composition: 'Composition',
    visual_pop: 'Visual Pop',
    // Technical
    sharpness: 'Sharpness',
    denoise_quality: 'Denoise Quality',
    exposure: 'Exposure',
    resolution: 'Resolution'
  }
};

// Score color based on value
const getScoreColor = (score: number): string => {
  if (score >= 8) return 'text-green-500';
  if (score >= 6) return 'text-amber-500';
  return 'text-red-500';
};

const getProgressColor = (score: number): string => {
  if (score >= 8) return 'bg-green-500';
  if (score >= 6) return 'bg-amber-500';
  return 'bg-red-500';
};

// Sub-score row component
const SubScoreRow = ({ label, value, lang }: { label: string; value: number; lang: string }) => {
  const translatedLabel = subScoreLabels[lang]?.[label] || label.replace(/_/g, ' ');
  const displayValue = value ?? 7;

  return (
    <div className="flex items-center gap-2 py-1">
      <span className="text-xs text-muted-foreground w-28 truncate">{translatedLabel}</span>
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${getProgressColor(displayValue)}`}
          style={{ width: `${displayValue * 10}%` }}
        />
      </div>
      <span className={`text-xs font-mono w-6 text-right ${getScoreColor(displayValue)}`}>
        {displayValue.toFixed(1)}
      </span>
    </div>
  );
};

// Category score block with expandable sub-scores
const CategoryScoreBlock = ({
  icon: Icon,
  iconColor,
  title,
  score,
  weight,
  subScores,
  expanded,
  onToggle,
  lang
}: {
  icon: React.ElementType;
  iconColor: string;
  title: string;
  score: number;
  weight: number;
  subScores?: Record<string, number>;
  expanded: boolean;
  onToggle: () => void;
  lang: string;
}) => {
  const displayScore = score ?? 7;
  const displayWeight = weight ?? 25;

  return (
    <div className="border rounded-lg p-3 space-y-2">
      {/* Header - clickable to expand */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between hover:bg-muted/50 rounded p-1 -m-1 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${iconColor}`} />
          <span className="font-medium text-sm">{title}</span>
          <Badge variant="outline" className="text-xs">
            {displayWeight}%
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className={`font-bold ${getScoreColor(displayScore)}`}>
            {displayScore.toFixed(1)}/10
          </span>
          <ChevronDown
            className={`w-4 h-4 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {/* Progress bar */}
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${getProgressColor(displayScore)}`}
          style={{ width: `${displayScore * 10}%` }}
        />
      </div>

      {/* Expandable sub-scores */}
      {expanded && subScores && (
        <div className="pt-2 pl-6 space-y-1 border-t border-dashed">
          {Object.entries(subScores).map(([key, value]) => (
            <SubScoreRow key={key} label={key} value={value} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
};

export const AnalyticalBlocksDisplay = ({
  blocks,
  scores,
  subScores,
  weights
}: AnalyticalBlocksDisplayProps) => {
  const { t, language } = useLanguage();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  // 🔬 v12.9.3: If we have direct scores (Quantum Scoring mode), render the new UI
  if (scores) {
    const finalScore = scores.final_score ?? (
      (scores.identity + scores.theme + scores.aesthetics + scores.technical) / 4
    );

    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              {language === 'fr' ? 'Analyse Quantum' : 'Quantum Analysis'}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {language === 'fr' ? 'Score Final' : 'Final Score'}
              </span>
              <Badge variant="default" className="text-lg px-3 py-1">
                {finalScore.toFixed(2)}/10
              </Badge>
            </div>
          </CardTitle>
          <CardDescription>
            {language === 'fr'
              ? 'Cliquez sur une catégorie pour voir les 4 sous-critères'
              : 'Click a category to see its 4 sub-criteria'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Identity */}
          <CategoryScoreBlock
            icon={User}
            iconColor="text-blue-500"
            title={language === 'fr' ? 'Identité' : 'Identity'}
            score={scores.identity}
            weight={weights?.identity ?? 25}
            subScores={subScores?.identity}
            expanded={expandedCategories.has('identity')}
            onToggle={() => toggleCategory('identity')}
            lang={language}
          />

          {/* Theme */}
          <CategoryScoreBlock
            icon={Palette}
            iconColor="text-purple-500"
            title={language === 'fr' ? 'Thème' : 'Theme'}
            score={scores.theme}
            weight={weights?.theme ?? 25}
            subScores={subScores?.theme}
            expanded={expandedCategories.has('theme')}
            onToggle={() => toggleCategory('theme')}
            lang={language}
          />

          {/* Aesthetics */}
          <CategoryScoreBlock
            icon={Sparkles}
            iconColor="text-amber-500"
            title={language === 'fr' ? 'Esthétique' : 'Aesthetics'}
            score={scores.aesthetics}
            weight={weights?.aesthetics ?? 25}
            subScores={subScores?.aesthetics}
            expanded={expandedCategories.has('aesthetics')}
            onToggle={() => toggleCategory('aesthetics')}
            lang={language}
          />

          {/* Technical */}
          <CategoryScoreBlock
            icon={Settings2}
            iconColor="text-green-500"
            title={language === 'fr' ? 'Technique' : 'Technical'}
            score={scores.technical}
            weight={weights?.technical ?? 25}
            subScores={subScores?.technical}
            expanded={expandedCategories.has('technical')}
            onToggle={() => toggleCategory('technical')}
            lang={language}
          />
        </CardContent>
      </Card>
    );
  }

  // Legacy mode: render blocks if provided
  if (!blocks || blocks.length === 0) {
    return null;
  }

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
                  {/* Overall Description */}
                  <div>
                    <h4 className="text-sm font-semibold mb-1">
                      {t('analysis.blocks.overallDescription')}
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
