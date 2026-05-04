import { useState, useEffect } from "react";
import { Home, Upload, History, Settings } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { useHaptic } from "@/hooks/useHaptic";
import { SettingsHub } from "@/components/SettingsHub";

// Routes that belong to the Settings section (for active state highlight)
const SETTINGS_ROUTES = [
  '/profile',
  '/characters',
  '/billing',
  '/promos',
  '/appearance',
  '/language',
  '/privacy',
  '/support',
];

const MobileNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const { vibrate } = useHaptic();
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Close Settings hub when user navigates to Upload (prevents drawer overlap)
  useEffect(() => {
    if (location.pathname === '/upload') {
      setSettingsOpen(false);
    }
  }, [location.pathname]);

  const navItems = [
    { icon: Home,    label: t('nav.home'),    path: '/'        },
    { icon: Upload,  label: t('nav.upload'),  path: '/upload'  },
    { icon: History, label: t('nav.history'), path: '/history' },
  ];

  const handleNavigation = (path: string) => {
    vibrate('selection');
    navigate(path);
  };

  const handleSettingsClick = () => {
    vibrate('selection');
    setSettingsOpen(prev => !prev);
  };

  const isSettingsActive =
    settingsOpen ||
    location.pathname === '/settings' ||
    location.pathname.startsWith('/settings/') ||
    SETTINGS_ROUTES.includes(location.pathname);

  return (
    <>
      <nav aria-label="Main navigation" className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] depth-bottom-bar z-50 safe-area-bottom">
        {/* grid 4 colonnes = cellules strictement égales */}
        <div className="grid grid-cols-4 items-center h-16 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => handleNavigation(item.path)}
                className={`relative flex flex-col items-center justify-center gap-1 w-full px-2 py-2 rounded-lg transition-colors duration-200 ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? "scale-110" : ""}`} strokeWidth={isActive ? 2.5 : 2} />
                <span className={`text-xs font-medium transition-opacity ${isActive ? "opacity-100" : "opacity-70"}`}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="absolute -bottom-1 w-12 h-1 bg-primary rounded-t-full animate-scale-in" />
                )}
              </button>
            );
          })}

          {/* Settings — overlay, not a route */}
          <button
            onClick={handleSettingsClick}
            className={`relative flex flex-col items-center justify-center gap-1 w-full px-2 py-2 rounded-lg transition-colors duration-200 ${
              isSettingsActive
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
            aria-label={t('nav.settings')}
            aria-expanded={settingsOpen}
            aria-controls="settings-hub"
          >
            <Settings className={`w-5 h-5 transition-transform duration-200 ${isSettingsActive ? "scale-110" : ""}`} strokeWidth={isSettingsActive ? 2.5 : 2} />
            <span className={`text-xs font-medium transition-opacity ${isSettingsActive ? "opacity-100" : "opacity-70"}`}>
              {t('nav.settings')}
            </span>
            {isSettingsActive && (
              <div className="absolute -bottom-1 w-12 h-1 bg-primary rounded-t-full animate-scale-in" />
            )}
          </button>
        </div>
      </nav>

      <SettingsHub open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
};

export default MobileNav;
