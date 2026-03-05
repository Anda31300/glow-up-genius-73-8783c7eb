import { Home, Upload, History, User } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { useHaptic } from "@/hooks/useHaptic";

const MobileNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const { vibrate } = useHaptic();
  
  const navItems = [
    { icon: Home, label: t('nav.home'), path: "/" },
    { icon: Upload, label: t('nav.upload'), path: "/upload" },
    { icon: History, label: t('nav.history'), path: "/history" },
    { icon: User, label: t('nav.profile'), path: "/settings" },
  ];

  const handleNavigation = (path: string) => {
    vibrate('selection');
    navigate(path);
  };
  
  return (
    <nav aria-label="Main navigation" className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] depth-bottom-bar z-50 safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => handleNavigation(item.path)}
              className={`relative flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-lg transition-all duration-200 ${
                isActive 
                  ? "text-primary scale-105" 
                  : "text-muted-foreground hover:text-foreground hover:scale-105"
              }`}
              aria-label={item.label}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
              <span className={`text-xs font-medium transition-all ${
                isActive ? "opacity-100" : "opacity-70"
              }`}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute -bottom-2 w-12 h-1 bg-primary rounded-t-full animate-scale-in" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;
