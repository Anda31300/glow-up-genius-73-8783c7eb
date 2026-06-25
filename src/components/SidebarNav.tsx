import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Upload, History, User, Users, CreditCard, Tag, Shield, Headphones, LogOut, Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const SidebarNav = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, signOut } = useAuth();
  const [expanded, setExpanded] = useState(false);

  if (!user) return null;

  const mainItems = [
    { to: '/upload',  icon: Upload,   label: t('nav.upload')   || 'Upload'  },
    { to: '/history', icon: History,  label: t('nav.history')  || 'History' },
  ];

  const settingsItems = [
    { to: '/profile',    icon: User,       label: t('settingsHub.profile')    || 'Profile'        },
    { to: '/characters', icon: Users,      label: t('settingsHub.characters') || 'Characters'     },
    { to: '/billing',    icon: CreditCard, label: t('settingsHub.billing')    || 'Plan & Credits'  },
    { to: '/promos',     icon: Tag,        label: t('settingsHub.promos')     || 'Codes & Promos'  },
    { to: '/privacy',    icon: Shield,     label: t('settingsHub.privacy')    || 'Privacy'         },
    { to: '/support',    icon: Headphones, label: t('settingsHub.support')    || 'Support'         },
  ];

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
      toast.success(t('profile.logout') || 'Logged out');
    } catch {
      toast.error(t('errors.generic') || 'Error');
    }
  };

  const renderLink = (to: string, Icon: React.ElementType, label: string) => {
    const isActive = pathname === to || (to !== '/' && pathname.startsWith(to));
    return (
      <Link
        key={to}
        to={to}
        title={!expanded ? label : undefined}
        aria-label={label}
        aria-current={isActive ? 'page' : undefined}
        className={`flex items-center h-10 rounded-xl transition-colors overflow-hidden shrink-0 ${
          expanded ? 'gap-3 px-3' : 'justify-center px-0'
        } ${
          isActive
            ? 'bg-primary/15 text-primary'
            : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
        }`}
      >
        <Icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.5 : 2} />
        <span
          className="text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-200"
          style={{ maxWidth: expanded ? '160px' : '0px', opacity: expanded ? 1 : 0 }}
        >
          {label}
        </span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="App navigation"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className={`
        hidden lg:flex flex-col
        fixed right-0 top-[72px] h-[calc(100dvh-72px)] z-50
        pt-3 pb-4
        bg-background/98 backdrop-blur-md border-l border-border/50
        transition-all duration-200 ease-in-out
        ${expanded ? 'w-56 px-3 shadow-xl shadow-black/[0.06]' : 'w-14 px-2'}
      `}
    >
      {/* Logo → home */}
      <Link
        to="/"
        aria-label="Home"
        title={!expanded ? 'Home' : undefined}
        className={`flex items-center h-10 rounded-xl mb-3 hover:opacity-80 transition-all overflow-hidden shrink-0 ${
          expanded ? 'gap-3 px-3' : 'justify-center px-0'
        }`}
      >
        <div className="w-5 h-5 rounded-md bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
          <Sparkles className="w-3 h-3 text-primary" />
        </div>
        <span
          className="text-sm font-bold text-foreground whitespace-nowrap overflow-hidden transition-all duration-200"
          style={{ maxWidth: expanded ? '160px' : '0px', opacity: expanded ? 1 : 0 }}
        >
          GlowRate
        </span>
      </Link>

      {/* Main nav */}
      <div className="flex flex-col gap-0.5">
        {mainItems.map(({ to, icon, label }) => renderLink(to, icon, label))}
      </div>

      {/* Separator */}
      <div className={`h-px bg-border/60 my-2 transition-all duration-200 ${expanded ? 'mx-3' : 'mx-1'}`} />

      {/* Settings items */}
      <div className="flex flex-col gap-0.5 flex-1">
        {settingsItems.map(({ to, icon, label }) => renderLink(to, icon, label))}
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        aria-label={t('profile.logout') || 'Log out'}
        title={!expanded ? (t('profile.logout') || 'Log out') : undefined}
        className={`flex items-center h-10 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all overflow-hidden shrink-0 ${
          expanded ? 'gap-3 px-3' : 'justify-center px-0'
        }`}
      >
        <LogOut className="w-5 h-5 shrink-0" strokeWidth={2} />
        <span
          className="text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-200"
          style={{ maxWidth: expanded ? '160px' : '0px', opacity: expanded ? 1 : 0 }}
        >
          {t('profile.logout') || 'Log out'}
        </span>
      </button>
    </nav>
  );
};

export default SidebarNav;
