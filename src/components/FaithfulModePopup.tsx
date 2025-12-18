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
 * - Selfie/Portrait: Full Image, Make-up, Hairstyle, Background
 * - All other categories: Full Image, Background only
 */
const FAITHFUL_ALLOWED_FOCUS: Record<string, number[]> = {
  // Index positions of allowed focus options from subCategories arrays
  selfie: [0, 5, 6], // Full Image (0), Make-up (5), Hairstyle (6) + Background (added dynamically)
  couple: [0], // Full Image only + Background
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
  const { t, language } = useLanguage();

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

  // Get translated texts
  const texts = {
    title: {
      en: 'Faithful Mode',
      fr: 'Mode Fid\u00e8le',
      es: 'Modo Fiel',
      de: 'Treuer Modus',
      pt: 'Modo Fiel',
      it: 'Modalit\u00e0 Fedele',
    },
    description: {
      en: 'Faithful mode preserves your image\'s identity. For this category, only these focus options are available:',
      fr: 'Le mode Fid\u00e8le pr\u00e9serve l\'identit\u00e9 de votre image. Pour cette cat\u00e9gorie, seuls ces focus sont disponibles :',
      es: 'El modo Fiel preserva la identidad de tu imagen. Para esta categor\u00eda, solo estas opciones de enfoque est\u00e1n disponibles:',
      de: 'Der treue Modus bewahrt die Identit\u00e4t Ihres Bildes. F\u00fcr diese Kategorie sind nur diese Fokusoptionen verf\u00fcgbar:',
      pt: 'O modo Fiel preserva a identidade da sua imagem. Para esta categoria, apenas estas op\u00e7\u00f5es de foco est\u00e3o dispon\u00edveis:',
      it: 'La modalit\u00e0 Fedele preserva l\'identit\u00e0 della tua immagine. Per questa categoria, sono disponibili solo queste opzioni di focus:',
    },
    selectPrompt: {
      en: 'Select your focus to continue:',
      fr: 'S\u00e9lectionnez votre focus pour continuer :',
      es: 'Selecciona tu enfoque para continuar:',
      de: 'W\u00e4hlen Sie Ihren Fokus, um fortzufahren:',
      pt: 'Selecione seu foco para continuar:',
      it: 'Seleziona il tuo focus per continuare:',
    },
  };

  const lang = language as keyof typeof texts.title;
  const title = texts.title[lang] || texts.title.en;
  const description = texts.description[lang] || texts.description.en;
  const selectPrompt = texts.selectPrompt[lang] || texts.selectPrompt.en;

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
          <p>
            {language === 'fr'
              ? 'Le mode Cr\u00e9atif permet tous les focus disponibles.'
              : language === 'es'
              ? 'El modo Creativo permite todas las opciones de enfoque.'
              : language === 'de'
              ? 'Der kreative Modus erlaubt alle verf\u00fcgbaren Fokusoptionen.'
              : language === 'pt'
              ? 'O modo Criativo permite todas as op\u00e7\u00f5es de foco.'
              : language === 'it'
              ? 'La modalit\u00e0 Creativa consente tutte le opzioni di focus.'
              : 'Creative mode allows all available focus options.'
            }
          </p>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

/**
 * Helper function to check if a focus is valid for Faithful mode
 */
export function isFocusValidForFaithful(category: string, focus: string, t: (key: string) => any): boolean {
  const subCategories = (t(`category.subCategories.${category}`) as string[]) || [];
  const allowedIndices = FAITHFUL_ALLOWED_FOCUS[category] || [0];
  const backgroundLabel = (t('manual.areas.background') as string) || 'Background';

  // Check if focus is Background (always allowed)
  if (focus === backgroundLabel || focus.toLowerCase() === 'background' || focus.toLowerCase() === 'arri\u00e8re-plan') {
    return true;
  }

  // Check if focus matches any allowed index
  for (const index of allowedIndices) {
    if (subCategories[index] === focus) {
      return true;
    }
  }

  return false;
}

export default FaithfulModePopup;
