import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, LogOut } from "lucide-react";
import Logo from "@/components/Logo";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";

const PUBLIC_ROUTES = new Set(['/', '/plans', '/before-after', '/auth', '/how-it-works', '/faq']);

const isPublicRoute = (pathname: string) =>
  PUBLIC_ROUTES.has(pathname) || pathname.startsWith('/legal');

const TopNav = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, signOut } = useAuth();

  if (!isPublicRoute(pathname)) return null;

  const linkClass = (route: string) =>
    `text-sm font-semibold transition-colors hover:text-foreground ${
      pathname === route ? 'text-foreground' : 'text-muted-foreground'
    }`;

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header
      aria-label="Site navigation"
      className="hidden lg:flex items-center justify-between h-[72px] px-8 xl:px-12 sticky top-0 z-50 bg-background isolate"
    >
      <Logo size={pathname === '/' ? 'lg' : 'default'} />

      {user ? (
        /* Logged-in nav */
        <>
          <nav className="flex items-center gap-6 xl:gap-8">
            <Link to="/history" className={linkClass('/history')}>
              {t('nav.history') || 'History'}
            </Link>
            <Link to="/plans" className={linkClass('/plans')}>
              {t('nav.pricing') || 'Pricing'}
            </Link>
            <Link to="/profile" className={linkClass('/profile')}>
              {t('nav.profile') || 'Profile'}
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t('nav.logout') || 'Log out'}
            </button>
            <Link
              to="/upload"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity shadow-[0_2px_12px_hsl(var(--primary)/0.25)]"
            >
              {t('nav.upload') || 'Upload'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </>
      ) : (
        /* Logged-out nav */
        <>
          <nav className="flex items-center gap-6 xl:gap-8">
            <Link to="/plans" className={linkClass('/plans')}>
              {t('nav.pricing') || 'Pricing'}
            </Link>
            <Link to="/how-it-works" className={linkClass('/how-it-works')}>
              {t('nav.howItWorks') || 'How It Works'}
            </Link>
            <Link to="/faq" className={linkClass('/faq')}>
              {t('nav.faq') || 'FAQ'}
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to="/auth?tab=login"
              className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              {t('nav.signIn') || 'Sign in'}
            </Link>
            <Link
              to="/auth?tab=signup"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity shadow-[0_2px_12px_hsl(var(--primary)/0.25)]"
            >
              {t('nav.getStarted') || 'Get Started'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </>
      )}
    </header>
  );
};

export default TopNav;
