import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Cookie, Settings as SettingsIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";

const STORAGE_KEY = "glowrate_cookie_consent";
const VERSION = "1.0";

const COPY = {
  fr: {
    title: "Nous respectons votre vie privée",
    body: "GlowRate utilise des cookies essentiels pour fonctionner. Avec votre accord, nous mesurons aussi l'usage du Service (analytics) et limitons les abus (empreinte navigateur). Vous pouvez modifier ce choix à tout moment.",
    learnMore: "En savoir plus",
    reject: "Refuser",
    customise: "Paramétrer",
    customiseAria: "Personnaliser les cookies",
    accept: "Accepter",
    settingsTitle: "Préférences cookies",
    settingsDesc: "Choisissez précisément ce que vous acceptez. Les cookies essentiels sont nécessaires au fonctionnement et ne peuvent pas être désactivés.",
    essential: "Essentiels",
    essentialDesc: "Session, langue, panier — nécessaires au Service.",
    essentialAria: "Cookies essentiels (toujours actifs)",
    analytics: "Statistiques d'usage",
    analyticsDesc: "Google Analytics 4 — événements anonymisés pour améliorer le Service.",
    analyticsAria: "Activer les statistiques d'usage",
    fingerprint: "Empreinte navigateur",
    fingerprintDesc: "Identifiant traçant non-cookie (canvas + UA + écran). Limite les abus du free-tier.",
    fingerprintAria: "Activer l'empreinte navigateur",
    cancel: "Annuler",
    save: "Enregistrer mes choix",
  },
  en: {
    title: "We respect your privacy",
    body: "GlowRate uses essential cookies to work. With your consent, we also measure Service usage (analytics) and limit abuse (browser fingerprint). You can change this any time.",
    learnMore: "Learn more",
    reject: "Reject",
    customise: "Settings",
    customiseAria: "Customise cookies",
    accept: "Accept",
    settingsTitle: "Cookie preferences",
    settingsDesc: "Choose exactly what you accept. Essential cookies are required and cannot be disabled.",
    essential: "Essential",
    essentialDesc: "Session, language, cart — required by the Service.",
    essentialAria: "Essential cookies (always on)",
    analytics: "Usage analytics",
    analyticsDesc: "Google Analytics 4 — anonymised events to improve the Service.",
    analyticsAria: "Enable usage analytics",
    fingerprint: "Browser fingerprint",
    fingerprintDesc: "Non-cookie tracking identifier (canvas + UA + screen). Limits free-tier abuse.",
    fingerprintAria: "Enable browser fingerprint",
    cancel: "Cancel",
    save: "Save my choices",
  },
} as const;

export type ConsentChoices = {
  essential: true;
  analytics: boolean;
  fingerprint: boolean;
};

export type StoredConsent = ConsentChoices & {
  version: string;
  timestamp: string;
};

const DEFAULT_REJECT: ConsentChoices = { essential: true, analytics: false, fingerprint: false };
const DEFAULT_ACCEPT_ALL: ConsentChoices = { essential: true, analytics: true, fingerprint: true };

export function getStoredConsent(): StoredConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredConsent;
    if (parsed.version !== VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function hasConsented(category: keyof ConsentChoices): boolean {
  const stored = getStoredConsent();
  if (!stored) return false;
  return stored[category] === true;
}

function persist(choices: ConsentChoices) {
  const payload: StoredConsent = {
    ...choices,
    version: VERSION,
    timestamp: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  window.dispatchEvent(new CustomEvent("glowrate:cookie-consent-change", { detail: payload }));
}

// Routes qui n'affichent PAS MobileNav (banner colle au bas).
// Toutes les autres routes ont MobileNav → banner se positionne au-dessus.
const ROUTES_WITHOUT_MOBILENAV = new Set<string>(["/auth"]);

const CookieBanner = () => {
  const { language } = useLanguage();
  const t = language === "fr" ? COPY.fr : COPY.en;
  const location = useLocation();
  const hasMobileNav = !ROUTES_WITHOUT_MOBILENAV.has(location.pathname);
  const [visible, setVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [fingerprint, setFingerprint] = useState(false);

  useEffect(() => {
    const stored = getStoredConsent();
    if (!stored) {
      setVisible(true);
      return;
    }
    setAnalytics(stored.analytics);
    setFingerprint(stored.fingerprint);
  }, []);

  const acceptAll = () => {
    persist(DEFAULT_ACCEPT_ALL);
    setVisible(false);
  };

  const rejectAll = () => {
    persist(DEFAULT_REJECT);
    setVisible(false);
  };

  const saveSettings = () => {
    persist({ essential: true, analytics, fingerprint });
    setSettingsOpen(false);
    setVisible(false);
  };

  if (!visible && !settingsOpen) return null;

  return (
    <>
      {visible && (
        <div
          // Wrapper de centrage : 480px max, centré sur le viewport (même pattern que MobileNav).
          // Le centrage statique (-translate-x-1/2) est isolé du child animé (slide-in-from-bottom)
          // pour éviter le conflit Tailwind transform.
          className="fixed left-1/2 -translate-x-1/2 w-full max-w-[480px] z-40 px-3 pointer-events-none lg:!bottom-4"
          style={{
            bottom: hasMobileNav
              ? "calc(64px + env(safe-area-inset-bottom, 0px) + 8px)"
              : "calc(env(safe-area-inset-bottom, 0px) + 8px)",
          }}
        >
          <div
            role="dialog"
            aria-live="polite"
            aria-labelledby="cookie-banner-title"
            className="pointer-events-auto p-4 backdrop-blur-md bg-background/95 border border-border rounded-2xl shadow-2xl animate-in slide-in-from-bottom-4 fade-in duration-300"
          >
            <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Cookie className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <div className="flex-1 space-y-1">
                <h2 id="cookie-banner-title" className="text-sm font-semibold">
                  {t.title}
                </h2>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t.body}{" "}
                  <a
                    href="/legal/privacy"
                    className="underline underline-offset-2 hover:text-foreground"
                  >
                    {t.learnMore}
                  </a>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" size="sm" onClick={rejectAll}>
                {t.reject}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSettingsOpen(true)}
                aria-label={t.customiseAria}
              >
                <SettingsIcon className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                {t.customise}
              </Button>
              <Button size="sm" onClick={acceptAll} className="gradient-hero text-white">
                {t.accept}
              </Button>
            </div>
          </div>
          </div>
        </div>
      )}

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t.settingsTitle}</DialogTitle>
            <DialogDescription>{t.settingsDesc}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label className="font-medium">{t.essential}</Label>
                <p className="text-xs text-muted-foreground">{t.essentialDesc}</p>
              </div>
              <Switch checked disabled aria-label={t.essentialAria} />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label htmlFor="cookie-analytics" className="font-medium">
                  {t.analytics}
                </Label>
                <p className="text-xs text-muted-foreground">{t.analyticsDesc}</p>
              </div>
              <Switch
                id="cookie-analytics"
                checked={analytics}
                onCheckedChange={setAnalytics}
                aria-label={t.analyticsAria}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label htmlFor="cookie-fingerprint" className="font-medium">
                  {t.fingerprint}
                </Label>
                <p className="text-xs text-muted-foreground">{t.fingerprintDesc}</p>
              </div>
              <Switch
                id="cookie-fingerprint"
                checked={fingerprint}
                onCheckedChange={setFingerprint}
                aria-label={t.fingerprintAria}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setSettingsOpen(false)}>
              <X className="w-4 h-4 mr-1" aria-hidden="true" />
              {t.cancel}
            </Button>
            <Button onClick={saveSettings}>{t.save}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CookieBanner;
