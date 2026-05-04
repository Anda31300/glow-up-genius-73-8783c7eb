import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Users, CreditCard, Palette, Globe, Shield, LogOut, Tag, Headphones } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useHaptic } from "@/hooks/useHaptic";
import { toast } from "sonner";

interface SettingsHubProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface HubItem {
  icon: React.ElementType;
  labelKey: string;
  path: string;
}

const HUB_ITEMS: HubItem[] = [
  { icon: User,       labelKey: 'settingsHub.profile',    path: '/profile'    },
  { icon: Users,      labelKey: 'settingsHub.characters', path: '/characters' },
  { icon: CreditCard, labelKey: 'settingsHub.billing',    path: '/billing'    },
  { icon: Tag,        labelKey: 'settingsHub.promos',     path: '/promos'     },
  { icon: Palette,    labelKey: 'settingsHub.appearance', path: '/appearance' },
  { icon: Globe,      labelKey: 'settingsHub.language',   path: '/language'   },
  { icon: Shield,     labelKey: 'settingsHub.privacy',    path: '/privacy'    },
  { icon: Headphones, labelKey: 'settingsHub.support',    path: '/support'    },
];

export function SettingsHub({ open, onOpenChange }: SettingsHubProps) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { signOut } = useAuth();
  const { vibrate } = useHaptic();

  // Back button Android: push history entry then listen for popstate to close drawer
  useEffect(() => {
    if (open) {
      history.pushState(null, '', window.location.href);
      const handler = () => onOpenChange(false);
      window.addEventListener('popstate', handler);
      return () => window.removeEventListener('popstate', handler);
    }
  }, [open, onOpenChange]);

  // Body scroll lock while drawer is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const handleNavigate = (path: string) => {
    vibrate('selection');
    onOpenChange(false);
    setTimeout(() => {
      navigate(path);
      window.scrollTo(0, 0);
    }, 150);
  };

  const handleLogout = async () => {
    vibrate('medium');
    onOpenChange(false);
    try {
      await signOut();
      toast.success(t('profile.logout'));
    } catch {
      toast.error(t('errors.generic'));
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent
        className="pb-[env(safe-area-inset-bottom)] max-h-[80vh] sm:left-1/2 sm:right-auto sm:w-[428px] sm:-translate-x-1/2"
        aria-modal="true"
        aria-labelledby="settings-hub-title"
      >
        <DrawerTitle id="settings-hub-title" className="sr-only">
          {t('nav.settings')}
        </DrawerTitle>

        <div className="px-4 pt-2 pb-4 space-y-1">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2">
            {t('nav.settings')}
          </p>

          {HUB_ITEMS.map(({ icon: Icon, labelKey, path }) => (
            <button
              key={path}
              onClick={() => handleNavigate(path)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-foreground hover:bg-muted/60 active:bg-muted transition-colors duration-150 text-left"
            >
              <Icon className="w-5 h-5 text-primary shrink-0" />
              <span className="text-sm font-medium">{t(labelKey)}</span>
            </button>
          ))}

          <div className="h-px bg-border my-2" />

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-destructive hover:bg-destructive/10 active:bg-destructive/15 transition-colors duration-150 text-left"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className="text-sm font-medium">{t('profile.logout')}</span>
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
