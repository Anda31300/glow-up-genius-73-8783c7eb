import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { normalizeFullContext } from "@/lib/categoryMappings";
import { isFocusValidForFaithful, getAllowedFocusLabels } from "@/lib/faithfulFocusRules";
import { Shield, Info } from "lucide-react";
import DerivativeBlendSlider from "./DerivativeBlendSlider";
import {
  Camera, Users, Package, Mountain, Dog,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CategoryData {
  key: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  subCategories: string[];
  derivatives: string[];
}

// Focus mode: only Selfie/Portrait + Couple/Group active (others temporarily hidden)
const categoryKeys = [
  'selfie', 'couple'
  // 'products', 'nature', 'pets' — isolated pending full audit pass
];

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  selfie: Camera,
  couple: Users,
  products: Package,
  nature: Mountain,
  pets: Dog,
};

// English keys for backend compatibility
const categoryKeysMap: Record<string, string> = {
  selfie: "Selfie/Portrait",
  couple: "Couple/Group",
  products: "Products",
  nature: "Nature/Landscape",
  pets: "Pets/Animals",
};

const MAX_DERIVATIVES = 3;

interface CategorySelectorProps {
  onSelect: (category: string, subCategory: string, derivatives: string[], derivativeWeights?: Record<string, number>) => void;
  renderMode?: 'faithful' | 'creative';
  /** v35.5 — when true, category is locked to 'couple' (multi-character group mode). */
  lockedToGroup?: boolean;
}

const CategorySelector = ({ onSelect, renderMode = 'faithful', lockedToGroup = false }: CategorySelectorProps) => {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>(() => lockedToGroup ? "couple" : "");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("");
  const [selectedDerivatives, setSelectedDerivatives] = useState<string[]>([]);
  const [derivativeWeights, setDerivativeWeights] = useState<Record<string, number>>({});
  const [hoveredDerivative, setHoveredDerivative] = useState<string | null>(null);
  const [hoveredFocus, setHoveredFocus] = useState<string | null>(null);
  const subCategoryRef = useRef<HTMLDivElement>(null);
  const derivativesRef = useRef<HTMLDivElement>(null);

  // v35.5 — group lock: atomic setState when lockedToGroup changes (debounced 100ms for race-condition safety)
  useEffect(() => {
    if (!lockedToGroup) return;
    const timer = setTimeout(() => {
      const subCats = (t('category.subCategories.couple') as unknown as string[]) || [];
      setSelectedCategory("couple");
      setSelectedSubCategory(subCats[0] ?? "");
      setSelectedDerivatives([]);
      setDerivativeWeights({});
    }, 100);
    return () => clearTimeout(timer);
  }, [lockedToGroup, t]);

  // Auto-scroll to subcategory section when category is selected
  useEffect(() => {
    if (selectedCategory && subCategoryRef.current) {
      setTimeout(() => {
        subCategoryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [selectedCategory]);

  // Auto-scroll to derivatives section when subcategory is selected
  useEffect(() => {
    if (selectedSubCategory && derivativesRef.current) {
      setTimeout(() => {
        derivativesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [selectedSubCategory]);

  const handleCategorySelect = (categoryKey: string) => {
    setSelectedCategory(categoryKey);
    setSelectedSubCategory("");
    setSelectedDerivatives([]);
    setDerivativeWeights({});
  };

  const handleSubCategorySelect = (subCategory: string) => {
    setSelectedSubCategory(subCategory);
  };

  const toggleDerivative = useCallback((derivative: string) => {
    setSelectedDerivatives(prev => {
      if (prev.includes(derivative)) {
        const next = prev.filter(d => d !== derivative);
        // Recalculate equal weights for remaining
        const eq = next.length > 0 ? Math.floor(100 / next.length) : 0;
        const newW: Record<string, number> = {};
        next.forEach((d, i) => { newW[d] = eq + (i === 0 ? 100 - eq * next.length : 0); });
        setDerivativeWeights(newW);
        return next;
      }
      if (prev.length >= MAX_DERIVATIVES) return prev; // Cap at 3
      const next = [...prev, derivative];
      // Equal weights for all
      const eq = Math.floor(100 / next.length);
      const newW: Record<string, number> = {};
      next.forEach((d, i) => { newW[d] = eq + (i === 0 ? 100 - eq * next.length : 0); });
      setDerivativeWeights(newW);
      return next;
    });
  }, []);

  const handleConfirm = () => {
    if (selectedCategory && selectedSubCategory) {
      const categoryKey = categoryKeysMap[selectedCategory]; // "Selfie/Portrait"

      const normalized = normalizeFullContext(
        categoryKey,
        selectedSubCategory,
        selectedDerivatives
      );

      if (import.meta.env.DEV) {
        console.log('[CategorySelector] Normalization applied:');
        console.log(`  Category: ${categoryKey}`);
        console.log(`  SubCategory: "${selectedSubCategory}" → "${normalized.subCategory}"`);
        console.log(`  Derivatives: [${selectedDerivatives.join(', ')}] → [${normalized.derivatives.join(', ')}]`);
      }

      onSelect(
        normalized.category,
        normalized.subCategory,
        normalized.derivatives,
        selectedDerivatives.length >= 2 ? derivativeWeights : undefined
      );
    }
  };

  // v16.3: Check if a focus badge should be disabled in Faithful mode
  const isFocusDisabled = (focusLabel: string): boolean => {
    if (renderMode !== 'faithful' || !selectedCategory) return false;
    return !isFocusValidForFaithful(selectedCategory, focusLabel, t);
  };

  const isComplete = selectedCategory && selectedSubCategory;

  return (
    <TooltipProvider delayDuration={200}>
    <div className="space-y-6">
      {/* Category Selection */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">1. {t('category.chooseCategory')}</Label>
        <p className="text-xs text-destructive">{t('category.contextDescription')}</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {categoryKeys.map((key) => {
            const Icon = categoryIcons[key];
            const isSelected = selectedCategory === key;
            // v35.5 — group lock: only 'couple' is clickable when locked
            const isLockedOut = lockedToGroup && key !== "couple";

            return (
              <Button
                key={key}
                variant={isSelected ? "default" : "outline"}
                disabled={isLockedOut}
                className={`h-auto py-4 flex flex-col gap-2 transition-smooth ${
                  isSelected ? "gradient-hero text-white" : ""
                } ${isLockedOut ? "opacity-35 cursor-not-allowed" : ""}`}
                onClick={() => !isLockedOut && handleCategorySelect(key)}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs text-center">{t(`category.categories.${key}`)}</span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Subcategory / Zone Selection */}
      {selectedCategory && (
        <div ref={subCategoryRef} className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <Label className="text-base font-semibold">2. {t('category.chooseZone')}</Label>

          {/* v16.3: Dynamic inline warning for Faithful mode */}
          {renderMode === 'faithful' && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-orange-500/10 border border-orange-500/30">
              <Shield className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-orange-300">
                {t('category.faithfulWarning')} {getAllowedFocusLabels(selectedCategory, t).join(', ')}.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {(() => {
              const list = (t(`category.subCategories.${selectedCategory}`) as unknown as string[]) || [];
              const backgroundLabel = t('manual.areas.background');
              const merged = list.includes(backgroundLabel) ? list : [...list, backgroundLabel];
              return merged.map((sub: string, idx: number) => {
                const disabled = isFocusDisabled(sub);

                // v16.3: Focus hint on hover
                const focusHintKey = `category.focusHint.${selectedCategory}.${idx}`;
                const focusHint = t(focusHintKey);
                const hasFocusHint = focusHint !== focusHintKey; // i18n returns key if not found

                const badge = (
                  <Badge
                    key={idx}
                    role="button"
                    tabIndex={disabled ? -1 : 0}
                    variant={selectedSubCategory === sub ? "default" : "outline"}
                    className={`transition-smooth ${
                      disabled
                        ? "opacity-40 cursor-not-allowed"
                        : "cursor-pointer hover:scale-105"
                    } ${selectedSubCategory === sub ? "bg-primary" : ""}`}
                    onClick={() => {
                      if (!disabled) handleSubCategorySelect(sub);
                    }}
                    onMouseEnter={() => setHoveredFocus(sub)}
                    onMouseLeave={() => setHoveredFocus(null)}
                    onKeyDown={(e: React.KeyboardEvent) => {
                      if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleSubCategorySelect(sub);
                      }
                    }}
                  >
                    {sub}
                  </Badge>
                );

                // Wrap disabled badges with tooltip explaining why
                if (disabled) {
                  return (
                    <Tooltip key={idx}>
                      <TooltipTrigger asChild>
                        <span>{badge}</span>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[250px] text-xs">
                        {t('category.faithfulDisabledTooltip')}
                      </TooltipContent>
                    </Tooltip>
                  );
                }

                return badge;
              });
            })()}
          </div>

          {/* v16.3: Dynamic focus hint (like derivative hints) */}
          {hoveredFocus && !isFocusDisabled(hoveredFocus) && (() => {
            const list = (t(`category.subCategories.${selectedCategory}`) as unknown as string[]) || [];
            const backgroundLabel = t('manual.areas.background');
            const merged = list.includes(backgroundLabel) ? list : [...list, backgroundLabel];
            const focusIdx = merged.indexOf(hoveredFocus);
            if (focusIdx === -1) return null;
            const hintKey = `category.focusHint.${selectedCategory}.${focusIdx}`;
            const hint = t(hintKey);
            if (hint === hintKey) return null; // No translation found
            return (
              <p className="text-xs text-muted-foreground italic animate-in fade-in duration-200 flex items-center gap-1">
                <Info className="w-3 h-3" />
                {hint}
              </p>
            );
          })()}
        </div>
      )}

      {/* Derivatives Selection */}
      {selectedCategory && selectedSubCategory && (
        <div ref={derivativesRef} className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <Label className="text-base font-semibold">3. {t('category.purpose')}</Label>
          <p className="text-xs text-destructive">{t('category.derivativesHelp')}</p>
          <div className="flex flex-wrap gap-2">
            {(t(`category.derivatives.${selectedCategory}`) as unknown as string[]).map((deriv: string, idx: number) => {
              const isSelected = selectedDerivatives.includes(deriv);
              const isMaxReached = !isSelected && selectedDerivatives.length >= MAX_DERIVATIVES;
              return (
                <Badge
                  key={idx}
                  role="button"
                  tabIndex={isMaxReached ? -1 : 0}
                  variant={isSelected ? "default" : "outline"}
                  className={`transition-smooth ${
                    isMaxReached
                      ? "opacity-40 cursor-not-allowed"
                      : "cursor-pointer hover:scale-105"
                  }`}
                  onClick={() => { if (!isMaxReached) toggleDerivative(deriv); }}
                  onMouseEnter={() => setHoveredDerivative(deriv)}
                  onMouseLeave={() => setHoveredDerivative(null)}
                  onFocus={() => setHoveredDerivative(deriv)}
                  onBlur={() => setHoveredDerivative(null)}
                  onKeyDown={(e: React.KeyboardEvent) => {
                    if (!isMaxReached && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      toggleDerivative(deriv);
                    }
                  }}
                >
                  {deriv}
                </Badge>
              );
            })}
          </div>
          {selectedDerivatives.length >= MAX_DERIVATIVES && (
            <p className="text-[10px] text-muted-foreground">{t('category.blendMax3')}</p>
          )}
          {/* v19: Blend slider for multi-derivative weighting */}
          {selectedDerivatives.length >= 2 && (
            <DerivativeBlendSlider
              derivatives={selectedDerivatives}
              weights={derivativeWeights}
              onWeightsChange={setDerivativeWeights}
            />
          )}
          {/* Dynamic hint — changes per renderMode */}
          {(() => {
            const activeDerivative = hoveredDerivative ?? (selectedDerivatives.length > 0 ? selectedDerivatives[selectedDerivatives.length - 1] : null);
            if (!activeDerivative) return null;
            const hintKey = renderMode === 'creative' ? 'category.derivativeHintCreative' : 'category.derivativeHintFaithful';
            const hint = t(hintKey).replace('{derivative}', activeDerivative);
            return (
              <p className="text-xs text-muted-foreground italic animate-in fade-in duration-200">
                {hint}
              </p>
            );
          })()}
        </div>
      )}

      {/* Confirm Button */}
      {isComplete && (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Button
            className="w-full gradient-hero text-white font-semibold"
            onClick={handleConfirm}
          >
            {t('category.continueAnalysis')}
          </Button>
          <p className="text-xs text-center text-muted-foreground mt-1">
            {t('category.analysisCredit')}
          </p>
        </div>
      )}
    </div>
    </TooltipProvider>
  );
};

export default CategorySelector;
