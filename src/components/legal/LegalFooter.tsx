import { Link } from "react-router-dom";
import { Shield, FileText, Cookie, ScrollText } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const LegalFooter = () => {
  const { t } = useLanguage();

  const LINKS = [
    { to: "/legal/privacy",   label: t('legal.footer.privacy'),      icon: Shield },
    { to: "/legal/terms",     label: t('legal.footer.terms'),         icon: FileText },
    { to: "/legal/cookies",   label: t('legal.footer.cookies'),       icon: Cookie },
    { to: "/legal/registre",  label: t('legal.footer.gdprRegister'),  icon: ScrollText },
  ];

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
        © {new Date().getFullYear()} GlowRate · <a href="mailto:support@glowrate.app" className="hover:underline">support@glowrate.app</a>
      </p>
    </footer>
  );
};

export default LegalFooter;
