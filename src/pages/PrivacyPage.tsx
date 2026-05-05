import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, FileText, Cookie, ScrollText, ChevronRight, Trash2, Download, UserX, Timer, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SettingsPageLayout } from "@/components/layout/SettingsPageLayout";
import MobileNav from "@/components/MobileNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAnalytics } from "@/hooks/useAnalytics";
import { usePrivacyActions } from "@/hooks/usePrivacyActions";

export default function PrivacyPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { trackPageView } = useAnalytics();
  const { clearAllHistory, exportMyData, resetCharacterLock, saveAutoDeletePref } = usePrivacyActions();

  const [confirmDialog, setConfirmDialog] = useState<'clearHistory' | 'resetCharacterLock' | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [autoDeleteValue, setAutoDeleteValue] = useState<string>('never');

  useEffect(() => {
    trackPageView('/privacy');
  }, [trackPageView]);

  const legalItems = [
    { icon: Shield,     label: t('settings.privacy') || 'Privacy Policy',          path: '/legal/privacy'   },
    { icon: FileText,   label: t('settings.terms')   || 'Terms of Service',         path: '/legal/terms'     },
    { icon: Cookie,     label: t('settings.cookies')  || 'Cookies & trackers',      path: '/legal/cookies'   },
    { icon: ScrollText, label: t('settings.registre') || 'GDPR Register (Art. 30)', path: '/legal/registre'  },
  ];

  const handleClearHistory = async () => {
    setLoading('clearHistory');
    await clearAllHistory();
    setLoading(null);
    setConfirmDialog(null);
  };

  const handleExport = async () => {
    setLoading('export');
    await exportMyData();
    setLoading(null);
  };

  const handleResetCharacterLock = async () => {
    setLoading('resetCharacterLock');
    await resetCharacterLock();
    setLoading(null);
    setConfirmDialog(null);
  };

  const handleAutoDeleteChange = async (value: string) => {
    setAutoDeleteValue(value);
    const days = value === 'never' ? null : parseInt(value, 10);
    await saveAutoDeletePref(days);
  };

  return (
    <>
      <SettingsPageLayout title={t('settingsHub.privacy')}>
        <div className="space-y-6">
          {/* Legal links */}
          <Card className="glass-card divide-y divide-border">
            {legalItems.map(({ icon: Icon, label, path }) => (
              <Button
                key={path}
                variant="ghost"
                className="w-full justify-between h-auto py-4 px-4 rounded-none first:rounded-t-xl last:rounded-b-xl"
                onClick={() => navigate(path)}
              >
                <span className="flex items-center gap-3 text-sm">
                  <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                  {label}
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </Button>
            ))}
          </Card>

          {/* Data control — RGPD Art. 17-20 */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">
              {t('dataControl.title')}
            </p>
            <p className="text-xs text-muted-foreground px-1 mb-3">
              {t('dataControl.subtitle')}
            </p>

            <Card className="glass-card divide-y divide-border">
              {/* Export data */}
              <div className="flex items-center justify-between px-4 py-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <Download className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t('dataControl.exportData')}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('dataControl.exportDataDesc')}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="ml-3 shrink-0 h-8 text-xs"
                  disabled={loading === 'export'}
                  onClick={handleExport}
                >
                  {loading === 'export' ? <Loader2 className="w-3 h-3 animate-spin" /> : t('dataControl.exportData')}
                </Button>
              </div>

              {/* Auto-delete preference */}
              <div className="flex items-center justify-between px-4 py-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <Timer className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t('dataControl.autoDelete')}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('dataControl.autoDeleteDesc')}</p>
                  </div>
                </div>
                <Select value={autoDeleteValue} onValueChange={handleAutoDeleteChange}>
                  <SelectTrigger className="w-[130px] ml-3 shrink-0 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="never">{t('dataControl.autoDeleteNever')}</SelectItem>
                    <SelectItem value="30">{t('dataControl.autoDelete30')}</SelectItem>
                    <SelectItem value="90">{t('dataControl.autoDelete90')}</SelectItem>
                    <SelectItem value="365">{t('dataControl.autoDelete365')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Clear all history */}
              <div className="flex items-center justify-between px-4 py-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <Trash2 className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-destructive">{t('dataControl.clearHistory')}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('dataControl.clearHistoryDesc')}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="destructive"
                  className="ml-3 shrink-0 h-8 text-xs opacity-90"
                  disabled={loading === 'clearHistory'}
                  onClick={() => setConfirmDialog('clearHistory')}
                >
                  {loading === 'clearHistory' ? <Loader2 className="w-3 h-3 animate-spin" /> : t('common.delete')}
                </Button>
              </div>

              {/* Reset Character Lock */}
              <div className="flex items-center justify-between px-4 py-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <UserX className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-destructive">{t('dataControl.resetCharacterLock')}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('dataControl.resetCharacterLockDesc')}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="destructive"
                  className="ml-3 shrink-0 h-8 text-xs opacity-90"
                  disabled={loading === 'resetCharacterLock'}
                  onClick={() => setConfirmDialog('resetCharacterLock')}
                >
                  {loading === 'resetCharacterLock' ? <Loader2 className="w-3 h-3 animate-spin" /> : t('common.delete')}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </SettingsPageLayout>

      <MobileNav />

      {/* Confirm — Clear all history */}
      <AlertDialog open={confirmDialog === 'clearHistory'} onOpenChange={(open) => !open && setConfirmDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('dataControl.clearHistoryConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('dataControl.clearHistoryConfirmDesc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleClearHistory}
              disabled={loading === 'clearHistory'}
            >
              {loading === 'clearHistory' ? <Loader2 className="w-4 h-4 animate-spin" /> : t('common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm — Reset Character Lock */}
      <AlertDialog open={confirmDialog === 'resetCharacterLock'} onOpenChange={(open) => !open && setConfirmDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('dataControl.resetCharacterLockConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('dataControl.resetCharacterLockConfirmDesc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleResetCharacterLock}
              disabled={loading === 'resetCharacterLock'}
            >
              {loading === 'resetCharacterLock' ? <Loader2 className="w-4 h-4 animate-spin" /> : t('common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
