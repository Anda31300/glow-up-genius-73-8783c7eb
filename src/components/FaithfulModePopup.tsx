import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface FaithfulModePopupProps {
  open: boolean;
  category: string; // 'selfie' | 'couple' | 'fashion' | etc.
  currentFocus: string;
  onSelectFocus: (focus: string) => void;
}

/**
 * Faithful Mode restrictions per category
 * - Selfie/Portrait: Full Image, Make-up, Background
 * - All other categories: Full Image, Background only
 */
const FAITHFUL_ALLOWED_FOCUS: Record<string, number[]> = {
  // Index positions of allowed focus options from subCategories arrays
  selfie: [0, 5], // Full Image (0), Make-up (5) + Background (added dynamically) - Hairstyle removed
  couple: [0, 3], // Full Image (0) + Group Composition (3) + Background
  fashion: [0], // Full Image only + Background
  food: [0], // Full Image only + Background
  products: [0], // Full Image only + Background
  creative: [0], // Full Image only + Background
  nature: [0], // Full Image only + Background
  architecture: [0], // Full Image only + Background
  events: [0], // Full Image only + Background
  sports: [0], // Full Image only + Background
  pets: [0], // Full Image only + Background
  ads: [0], // Full Image only + Background
};

export const FaithfulModePopup = ({
  open,
  category,
  currentFocus,
  onSelectFocus,
}: FaithfulModePopupProps) => {
  const { t } = useLanguage();

  // Get subCategories for this category from translations
  const subCategories = (t(`category.subCategories.${category}`) as string[]) || [];

  // Get allowed indices for this category
  const allowedIndices = FAITHFUL_ALLOWED_FOCUS[category] || [0];

  // Build list of allowed focus options
  const allowedFocusOptions: string[] = [];

  // Add allowed focus options by index
  allowedIndices.forEach(index => {
    if (subCategories[index]) {
      allowedFocusOptions.push(subCategories[index]);
    }
  });

  // Always add Background (from translations)
  const backgroundLabel = (t('manual.areas.background') as string) || 'Background';
  if (!allowedFocusOptions.includes(backgroundLabel)) {
    allowedFocusOptions.push(backgroundLabel);
  }

  const title = t('faithful.title');
  const description = t('faithful.description');
  const selectPrompt = t('faithful.selectPrompt');

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-[90vw] sm:max-w-md mx-auto">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Shield className="w-5 h-5 text-primary" />
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-muted-foreground">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-sm font-medium">{selectPrompt}</p>

          <div className="flex flex-wrap gap-2">
            {allowedFocusOptions.map((focus, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="cursor-pointer py-2 px-4 text-sm hover:bg-primary hover:text-primary-foreground transition-all hover:scale-105"
                onClick={() => onSelectFocus(focus)}
              >
                {focus}
              </Badge>
            ))}
          </div>
        </div>

        <div className="text-xs text-muted-foreground text-center">
          <p>{t('faithful.creativeNote')}</p>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

/**
 * Known equivalents for "Full Image" across languages and normalizations
 * This handles the mismatch between UI translations and backend-normalized values
 */
const FULL_IMAGE_EQUIVALENTS = [
  'Full Image', 'Image complète', 'Photo Complète', 'Imagen completa',
  'Vollbild', 'Imagem completa', 'Immagine completa'
];

const MAKEUP_EQUIVALENTS = [
  'Make-up', 'Makeup', 'Maquillage'
];

const HAIRSTYLE_EQUIVALENTS = [
  'Hairstyle', 'Coiffure', 'Peinado', 'Frisur', 'Penteado', 'Acconciatura'
];

const BACKGROUND_EQUIVALENTS = [
  'Background', 'Arrière-plan', 'Fondo', 'Hintergrund', 'Fundo', 'Sfondo'
];

const GROUP_COMPOSITION_EQUIVALENTS = [
  'Group Composition', 'Composition de groupe', 'Composición grupal',
  'Gruppenkomposition', 'Composição de grupo', 'Composizione di gruppo'
];

/**
 * Helper function to check if a focus is valid for Faithful mode
 */
export function isFocusValidForFaithful(category: string, focus: string, t: (key: string) => string): boolean {
  const subCategories = (t(`category.subCategories.${category}`) as string[]) || [];
  const allowedIndices = FAITHFUL_ALLOWED_FOCUS[category] || [0];
  const focusLower = focus.toLowerCase();

  // Check if focus is Background (always allowed)
  if (BACKGROUND_EQUIVALENTS.some(bg => bg.toLowerCase() === focusLower)) {
    return true;
  }

  // Check if focus is "Full Image" equivalent (index 0 is always allowed)
  if (allowedIndices.includes(0) && FULL_IMAGE_EQUIVALENTS.some(fi => fi.toLowerCase() === focusLower)) {
    return true;
  }

  // For selfie category, also check Make-up and Hairstyle
  if (category === 'selfie') {
    // Index 5 = Make-up
    if (allowedIndices.includes(5) && MAKEUP_EQUIVALENTS.some(m => m.toLowerCase() === focusLower)) {
      return true;
    }
    // Index 6 = Hairstyle
    if (allowedIndices.includes(6) && HAIRSTYLE_EQUIVALENTS.some(h => h.toLowerCase() === focusLower)) {
      return true;
    }
  }

  // For couple category, also check Group Composition
  if (category === 'couple') {
    // Index 3 = Group Composition
    if (allowedIndices.includes(3) && GROUP_COMPOSITION_EQUIVALENTS.some(gc => gc.toLowerCase() === focusLower)) {
      return true;
    }
  }

  // Fallback: Check if focus matches any allowed index from translations
  for (const index of allowedIndices) {
    if (subCategories[index] && subCategories[index].toLowerCase() === focusLower) {
      return true;
    }
  }

  return false;
}

export default FaithfulModePopup;
