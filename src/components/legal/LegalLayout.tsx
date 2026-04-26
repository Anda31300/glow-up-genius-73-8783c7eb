import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, Shield, Cookie, ScrollText } from "lucide-react";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import LegalMarkdown from "./LegalMarkdown";
import { useLanguage } from "@/contexts/LanguageContext";

type LegalRoute = "privacy" | "terms" | "cookies" | "registre";

const TABS_FR: Array<{ to: LegalRoute; label: string; icon: typeof FileText }> = [
  { to: "privacy", label: "Confidentialité", icon: Shield },
  { to: "terms", label: "CGU", icon: FileText },
  { to: "cookies", label: "Cookies", icon: Cookie },
  { to: "registre", label: "Registre RGPD", icon: ScrollText },
];

const TABS_EN: Array<{ to: LegalRoute; label: string; icon: typeof FileText }> = [
  { to: "privacy", label: "Privacy", icon: Shield },
  { to: "terms", label: "Terms", icon: FileText },
  { to: "cookies", label: "Cookies", icon: Cookie },
  { to: "registre", label: "GDPR Register", icon: ScrollText },
];

interface LegalLayoutProps {
  active: LegalRoute;
  content: string;
  children?: ReactNode;
}

const LegalLayout = ({ active, content, children }: LegalLayoutProps) => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isFr = language === "fr";
  const TABS = isFr ? TABS_FR : TABS_EN;

  return (
    <div className="min-h-dvh pb-20">
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" aria-label="Retour" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Logo />
        </div>
      </header>

      <main className="container py-6 max-w-2xl space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {TABS.map(({ to, label, icon: Icon }) => {
            const isActive = to === active;
            return (
              <Button
                key={to}
                variant={isActive ? "default" : "outline"}
                size="sm"
                className={`w-full justify-start text-xs ${isActive ? "gradient-hero text-white" : ""}`}
                onClick={() => navigate(`/legal/${to}`)}
              >
                <Icon className="w-3.5 h-3.5 mr-1.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </Button>
            );
          })}
        </div>

        <Card className="p-6 sm:p-8 glass-card">
          {children}
          <LegalMarkdown content={content} />
        </Card>

        <p className="text-xs text-muted-foreground text-center">
          {isFr ? "Pour toute question : " : "Any question? "}
          <a href="mailto:support@glowrate.app" className="underline hover:text-foreground">support@glowrate.app</a>
        </p>
      </main>

      <MobileNav />
    </div>
  );
};

export default LegalLayout;
