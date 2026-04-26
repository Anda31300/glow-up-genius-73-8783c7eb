import { useState } from "react";
import LegalLayout from "@/components/legal/LegalLayout";
import { Button } from "@/components/ui/button";
import { Cookie } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

const STORAGE_KEY = "glowrate_cookie_consent";

const cookiesFr = `# Politique cookies — GlowRate

**Dernière mise à jour : 26 avril 2026**

GlowRate utilise un nombre minimal de traceurs pour fonctionner et, avec votre accord, mesurer l'usage du Service et limiter les abus.

---

## Catégories de traceurs

| Catégorie | Exemples | Consentement requis |
|-----------|----------|---------------------|
| **Strictement nécessaires** | Session, langue, panier de crédits, préférence de thème | Non — exemptés ePrivacy |
| **Mesure d'audience** | Google Analytics 4 (événements anonymisés) | **Oui** |
| **Empreinte navigateur** | Hash canvas + user-agent + écran + fuseau horaire (anti-abus free-tier) | **Oui** |
| **Tiers paiement** (à venir avec Stripe) | Cookies Stripe sur la page de paiement | **Oui** |

---

## Vos choix

Vous pouvez à tout moment :
- Accepter tous les traceurs via le bandeau qui s'affiche à votre première visite
- En refuser certains via le bouton **Paramétrer** du bandeau
- Modifier votre choix depuis le bouton ci-dessous (« Réinitialiser ma préférence cookies »)

Le consentement est enregistré dans le LocalStorage de votre navigateur sous la clé \`glowrate_cookie_consent\` avec un horodatage et expire si vous videz votre cache.

---

## Pour aller plus loin

Pour la liste complète des données collectées et les bases légales associées, consultez la [Politique de confidentialité](/legal/privacy).
`;

const cookiesEn = `# Cookies Policy — GlowRate

**Last updated: April 26, 2026**

GlowRate uses a minimal number of trackers to function and, with your consent, to measure Service usage and limit abuse.

---

## Tracker categories

| Category | Examples | Consent required |
|----------|----------|-------------------|
| **Strictly necessary** | Session, language, credits cart, theme preference | No — ePrivacy exempt |
| **Audience measurement** | Google Analytics 4 (anonymised events) | **Yes** |
| **Browser fingerprint** | Hash of canvas + user-agent + screen + timezone (free-tier anti-abuse) | **Yes** |
| **Payment third party** (upcoming with Stripe) | Stripe cookies on the payment page | **Yes** |

---

## Your choices

At any time you may:
- Accept all trackers via the banner shown on first visit
- Reject some via the **Settings** button on the banner
- Change your choice via the button below ("Reset my cookie preference")

Consent is stored in your browser's LocalStorage under the key \`glowrate_cookie_consent\` with a timestamp and expires when you clear your cache.

---

## Learn more

For the full list of data collected and the legal bases involved, see the [Privacy Policy](/legal/privacy).
`;

const Cookies = () => {
  const { language } = useLanguage();
  const isFr = language === "fr";
  const [resetting, setResetting] = useState(false);

  const handleReset = () => {
    setResetting(true);
    try {
      localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new CustomEvent("glowrate:cookie-consent-change", { detail: null }));
      toast.success(
        isFr
          ? "Vos préférences cookies ont été réinitialisées. Le bandeau réapparaîtra."
          : "Your cookie preferences have been reset. The banner will reappear.",
      );
      setTimeout(() => window.location.reload(), 1200);
    } catch {
      toast.error(isFr ? "Échec de la réinitialisation" : "Reset failed");
      setResetting(false);
    }
  };

  return (
    <LegalLayout active="cookies" content={isFr ? cookiesFr : cookiesEn}>
      <div className="mb-6 p-4 rounded-lg border border-primary/20 bg-primary/5">
        <div className="flex items-start gap-3">
          <Cookie className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
          <div className="flex-1 space-y-2">
            <h3 className="text-sm font-semibold">
              {isFr ? "Réinitialiser mes préférences" : "Reset my preferences"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {isFr
                ? "Cliquez ici pour effacer votre choix actuel et faire réapparaître le bandeau de consentement."
                : "Click here to clear your current choice and bring back the consent banner."}
            </p>
            <Button size="sm" onClick={handleReset} disabled={resetting} variant="outline">
              {resetting
                ? isFr
                  ? "Réinitialisation..."
                  : "Resetting..."
                : isFr
                ? "Réinitialiser ma préférence cookies"
                : "Reset my cookie preference"}
            </Button>
          </div>
        </div>
      </div>
    </LegalLayout>
  );
};

export default Cookies;
