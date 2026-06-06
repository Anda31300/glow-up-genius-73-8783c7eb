import { Link, useLocation } from "react-router-dom";
import Logo from "@/components/Logo";
import { useLanguage } from "@/contexts/LanguageContext";

const PUBLIC_ROUTES = new Set(['/', '/plans', '/before-after', '/auth']);

const isPublicRoute = (pathname: string) =>
  PUBLIC_ROUTES.has(pathname) || pathname.startsWith('/legal');

const TopNav = () => {
  const { pathname } = useLocation();
  const { t } = useLanguage();

  if (!isPublicRoute(pathname)) return null;

  return (
    <header
      aria-label="Site navigation"
      className="hidden lg:flex items-center justify-between h-16 px-8 sticky top-0 z-50 border-b border-border/50 backdrop-blur-md bg-background/95"
    >
      <Link to="/">
        <Logo />
      </Link>

      <nav className="flex items-center gap-6">
        <Link
          to="/before-after"
          aria-current={pathname === '/before-after' ? 'page' : undefined}
          className={`text-sm font-medium transition-colors hover:text-foreground ${
            pathname === '/before-after' ? 'text-primary' : 'text-muted-foreground'
          }`}
        >
          {t('nav.beforeAfter') || 'Before & After'}
        </Link>
        <Link
          to="/plans"
          aria-current={pathname === '/plans' ? 'page' : undefined}
          className={`text-sm font-medium transition-colors hover:text-foreground ${
            pathname === '/plans' ? 'text-primary' : 'text-muted-foreground'
          }`}
        >
          {t('nav.plans') || 'Plans'}
        </Link>
        <Link
          to="/auth"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          {t('nav.signIn') || 'Sign In'}
        </Link>
      </nav>
    </header>
  );
};

export default TopNav;
