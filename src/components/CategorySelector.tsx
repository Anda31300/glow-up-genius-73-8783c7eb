import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { normalizeFullContext } from "@/lib/categoryMappings";
import {
  Camera, Users, Package, Mountain, Dog,
} from "lucide-react";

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

interface CategorySelectorProps {
  onSelect: (category: string, subCategory: string, derivatives: string[]) => void;
  renderMode?: 'faithful' | 'creative';
}

const CategorySelector = ({ onSelect, renderMode = 'faithful' }: CategorySelectorProps) => {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("");
  const [selectedDerivatives, setSelectedDerivatives] = useState<string[]>([]);
  const [hoveredDerivative, setHoveredDerivative] = useState<string | null>(null);
  const subCategoryRef = useRef<HTMLDivElement>(null);
  const derivativesRef = useRef<HTMLDivElement>(null);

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
  };

  const handleSubCategorySelect = (subCategory: string) => {
    setSelectedSubCategory(subCategory);
  };

  const toggleDerivative = (derivative: string) => {
    setSelectedDerivatives(prev => 
      prev.includes(derivative) 
        ? prev.filter(d => d !== derivative)
        : [...prev, derivative]
    );
  };

  const handleConfirm = () => {
    if (selectedCategory && selectedSubCategory) {
      const categoryKey = categoryKeysMap[selectedCategory]; // "Selfie/Portrait"

      // 🎯 PLAN A FIX: Normalize all selections to French backend keys
      const normalized = normalizeFullContext(
        categoryKey,
        selectedSubCategory,
        selectedDerivatives
      );

      console.log('[CategorySelector] 🔄 Normalization applied:');
      console.log(`  Category: ${categoryKey}`);
      console.log(`  SubCategory: "${selectedSubCategory}" → "${normalized.subCategory}"`);
      console.log(`  Derivatives: [${selectedDerivatives.join(', ')}] → [${normalized.derivatives.join(', ')}]`);

      // Send normalized keys to backend
      onSelect(
        normalized.category,
        normalized.subCategory,
        normalized.derivatives
      );
    }
  };

  const isComplete = selectedCategory && selectedSubCategory;

  return (
    <div className="space-y-6">
      {/* Category Selection */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">1. {t('category.chooseCategory')}</Label>
        <p className="text-xs text-destructive">{t('category.contextDescription')}</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {categoryKeys.map((key) => {
            const Icon = categoryIcons[key];
            const isSelected = selectedCategory === key;
            
            return (
              <Button
                key={key}
                variant={isSelected ? "default" : "outline"}
                className={`h-auto py-4 flex flex-col gap-2 transition-smooth ${
                  isSelected ? "gradient-hero text-white" : ""
                }`}
                onClick={() => handleCategorySelect(key)}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs text-center">{t(`category.categories.${key}`)}</span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Subcategory Selection */}
      {selectedCategory && (
        <div ref={subCategoryRef} className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <Label className="text-base font-semibold">2. {t('category.chooseFocus')}</Label>
          <p className="text-xs text-destructive">{t('category.chooseFocus')} — {t('category.focusOnly')}</p>
          <div className="flex flex-wrap gap-2">
            {(() => {
              const list = (t(`category.subCategories.${selectedCategory}`) as unknown as string[]) || [];
              const backgroundLabel = t('manual.areas.background');
              const merged = list.includes(backgroundLabel) ? list : [...list, backgroundLabel];
              return merged.map((sub: string, idx: number) => (
                <Badge
                  key={idx}
                  role="button"
                  tabIndex={0}
                  variant={selectedSubCategory === sub ? "default" : "outline"}
                  className={`cursor-pointer transition-smooth hover:scale-105 ${
                    selectedSubCategory === sub ? "bg-primary" : ""
                  }`}
                  onClick={() => handleSubCategorySelect(sub)}
                  onKeyDown={(e: React.KeyboardEvent) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSubCategorySelect(sub);
                    }
                  }}
                >
                  {sub}
                </Badge>
              ));
            })()}
          </div>
        </div>
      )}

      {/* Derivatives Selection */}
      {selectedCategory && selectedSubCategory && (
        <div ref={derivativesRef} className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <Label className="text-base font-semibold">3. {t('category.purpose')}</Label>
          <p className="text-xs text-destructive">{t('category.derivativesHelp')}</p>
          <div className="flex flex-wrap gap-2">
            {(t(`category.derivatives.${selectedCategory}`) as unknown as string[]).map((deriv: string, idx: number) => (
              <Badge
                key={idx}
                role="button"
                tabIndex={0}
                variant={selectedDerivatives.includes(deriv) ? "default" : "outline"}
                className={`cursor-pointer transition-smooth hover:scale-105 ${
                  selectedDerivatives.includes(deriv) ? "bg-secondary" : ""
                }`}
                onClick={() => toggleDerivative(deriv)}
                onMouseEnter={() => setHoveredDerivative(deriv)}
                onMouseLeave={() => setHoveredDerivative(null)}
                onFocus={() => setHoveredDerivative(deriv)}
                onBlur={() => setHoveredDerivative(null)}
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleDerivative(deriv);
                  }
                }}
              >
                {deriv}
              </Badge>
            ))}
          </div>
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
        <Button
          className="w-full gradient-hero text-white font-semibold animate-in fade-in slide-in-from-bottom-2 duration-300"
          onClick={handleConfirm}
        >
          {t('category.continueAnalysis')}
        </Button>
      )}
    </div>
  );
};

export default CategorySelector;
