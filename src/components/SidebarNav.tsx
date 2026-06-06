import { Link, useLocation } from "react-router-dom";
import { Upload, History, User, Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const PRIVATE_PREFIXES = ['/upload', '/history', '/profile', '/characters', '/billing', '/promos', '/privacy', '/support', '/enhance'];

const SidebarNav = () => {
  const { pathname } = useLocation();
  const { t } = useLanguage();

  const isPrivate = PRIVATE_PREFIXES.some(p => pathname.startsWith(p));
  if (!isPrivate) return null;

  const navItems = [
    { to: '/upload',  icon: Upload,   label: t('nav.upload')   || 'Upload'  },
    { to: '/history', icon: History,  label: t('nav.history')  || 'History' },
    { to: '/profile', icon: User,     label: t('nav.settings') || 'Profile' },
  ];

  return (
    <nav
      aria-label="App navigation"
      className="hidden lg:flex flex-col items-center gap-1 fixed left-0 top-0 h-dvh w-16 z-40 border-r border-border/50 bg-background/95 backdrop-blur-md pt-3 pb-4"
    >
      <Link
        to="/"
        aria-label="Home"
        className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center mb-3 hover:opacity-80 transition-opacity"
      >
        <Sparkles className="w-5 h-5 text-primary" />
      </Link>

      <div className="flex flex-col items-center gap-1 flex-1">
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive = pathname === to || (pathname.startsWith(to) && to !== '/');
          return (
            <Link
              key={to}
              to={to}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                isActive
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default SidebarNav;
