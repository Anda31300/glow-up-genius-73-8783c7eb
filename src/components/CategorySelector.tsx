import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Camera, Users, Shirt, Pizza, Package, Palette, 
  Mountain, Home, PartyPopper, Dumbbell, Dog, Megaphone
} from "lucide-react";

interface CategoryData {
  name: string;
  icon: any;
  subCategories: string[];
  derivatives: string[];
}

const categories: Record<string, CategoryData> = {
  "Selfie/Portrait": {
    name: "Selfie/Portrait",
    icon: Camera,
    subCategories: ["Full Image", "Face", "Upper Body", "Full Body", "Outfit", "Make-up", "Hairstyle"],
    derivatives: ["Social Media", "Dating Apps", "Portfolio", "LinkedIn", "Events"]
  },
  "Couple/Group": {
    name: "Couple/Group",
    icon: Users,
    subCategories: ["Full Image", "Faces Only", "Upper Body", "Group Composition"],
    derivatives: ["Social Media", "Events", "Dating", "Portfolio"]
  },
  "Fashion/Outfit": {
    name: "Fashion/Outfit",
    icon: Shirt,
    subCategories: ["Full Outfit", "Upper", "Lower", "Flat Lay", "Accessories", "Footwear"],
    derivatives: ["Social Media", "Lookbook", "E-commerce", "Ads"]
  },
  "Food/Beverage": {
    name: "Food/Beverage",
    icon: Pizza,
    subCategories: ["Full Dish", "Close-up", "Drink", "Dessert", "Ingredients", "Table Setting"],
    derivatives: ["Social Media", "Restaurant Menu", "Blogging", "Ads"]
  },
  "Products": {
    name: "Products",
    icon: Package,
    subCategories: ["Full Product", "Close-up", "Packaging", "Lifestyle/In-use"],
    derivatives: ["Marketplace", "E-commerce", "Ads", "Catalog"]
  },
  "Creative Art": {
    name: "Creative Art",
    icon: Palette,
    subCategories: ["Full Scene", "Detail", "Medium-specific", "Texture"],
    derivatives: ["Portfolio", "Social Media", "Merch", "Book Cover"]
  },
  "Nature/Landscape": {
    name: "Nature/Landscape",
    icon: Mountain,
    subCategories: ["Full View", "Landmark", "Scenic Detail", "Golden Hour"],
    derivatives: ["Travel", "Tourism", "Social Media", "Real Estate"]
  },
  "Architecture": {
    name: "Architecture",
    icon: Home,
    subCategories: ["Exterior", "Interior Room", "Detail", "Staging"],
    derivatives: ["Real Estate", "Portfolio", "Airbnb", "Hotels"]
  },
  "Events": {
    name: "Events",
    icon: PartyPopper,
    subCategories: ["Group Shot", "Couple Highlight", "Speaker", "Candids"],
    derivatives: ["Social Media", "Event Promo", "Album"]
  },
  "Sports/Fitness": {
    name: "Sports/Fitness",
    icon: Dumbbell,
    subCategories: ["Action Shot", "Pose/Form", "Equipment", "Progress"],
    derivatives: ["Social Media", "Coaching", "Sports Ads"]
  },
  "Pets/Animals": {
    name: "Pets/Animals",
    icon: Dog,
    subCategories: ["Pet Portrait", "Owner+Pet", "Action", "Breed Detail"],
    derivatives: ["Social Media", "Adoption", "Pet Ads"]
  },
  "Ads/Marketing": {
    name: "Ads/Marketing",
    icon: Megaphone,
    subCategories: ["Product Ad", "Lifestyle", "Banner", "Story/Vertical"],
    derivatives: ["Facebook Ads", "Instagram Ads", "TikTok Ads", "Branding"]
  }
};

interface CategorySelectorProps {
  onSelect: (category: string, subCategory: string, derivatives: string[]) => void;
}

const CategorySelector = ({ onSelect }: CategorySelectorProps) => {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("");
  const [selectedDerivatives, setSelectedDerivatives] = useState<string[]>([]);

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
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
      onSelect(selectedCategory, selectedSubCategory, selectedDerivatives);
    }
  };

  const isComplete = selectedCategory && selectedSubCategory;

  return (
    <div className="space-y-6">
      {/* Category Selection */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">1. {t('category.chooseCategory')}</Label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(categories).map(([key, data]) => {
            const Icon = data.icon;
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
                <span className="text-xs text-center">{data.name}</span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Subcategory Selection */}
      {selectedCategory && (
        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <Label className="text-base font-semibold">2. {t('category.chooseFocus')}</Label>
          <div className="flex flex-wrap gap-2">
            {categories[selectedCategory].subCategories.map((sub) => (
              <Badge
                key={sub}
                variant={selectedSubCategory === sub ? "default" : "outline"}
                className={`cursor-pointer transition-smooth hover:scale-105 ${
                  selectedSubCategory === sub ? "bg-primary" : ""
                }`}
                onClick={() => handleSubCategorySelect(sub)}
              >
                {sub}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Derivatives Selection */}
      {selectedCategory && selectedSubCategory && (
        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <Label className="text-base font-semibold">3. {t('category.purpose')}</Label>
          <div className="flex flex-wrap gap-2">
            {categories[selectedCategory].derivatives.map((deriv) => (
              <Badge
                key={deriv}
                variant={selectedDerivatives.includes(deriv) ? "default" : "outline"}
                className={`cursor-pointer transition-smooth hover:scale-105 ${
                  selectedDerivatives.includes(deriv) ? "bg-secondary" : ""
                }`}
                onClick={() => toggleDerivative(deriv)}
              >
                {deriv}
              </Badge>
            ))}
          </div>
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
