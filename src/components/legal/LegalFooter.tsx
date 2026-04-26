import { Link } from "react-router-dom";
import { Shield, FileText, Cookie, ScrollText } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const LINKS_FR = [
  { to: "/legal/privacy", label: "Confidentialité", icon: Shield },
  { to: "/legal/terms", label: "CGU", icon: FileText },
  { to: "/legal/cookies", label: "Cookies", icon: Cookie },
  { to: "/legal/registre", label: "Registre RGPD", icon: ScrollText },
];

const LINKS_EN = [
  { to: "/legal/privacy", label: "Privacy", icon: Shield },
  { to: "/legal/terms", label: "Terms", icon: FileText },
  { to: "/legal/cookies", label: "Cookies", icon: Cookie },
  { to: "/legal/registre", label: "GDPR Register", icon: ScrollText },
];

const LegalFooter = () => {
  const { language } = useLanguage();
  const LINKS = language === "fr" ? LINKS_FR : LINKS_EN;
  return (
    <footer className="mt-12 pt-6 pb-4 border-t border-border/50">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        {LINKS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            <Icon className="w-3 h-3" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
      </div>
      <p className="mt-3 text-center text-[10px] text-muted-foreground/70">
        © {new Date().getFullYear()} GlowRate · <a href="mailto:privacy@glowrate.app" className="hover:underline">privacy@glowrate.app</a>
      </p>
    </footer>
  );
};

export default LegalFooter;
