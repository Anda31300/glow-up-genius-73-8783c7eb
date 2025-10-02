import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLanguage } from "@/contexts/LanguageContext";

interface MaintenanceBannerProps {
  show: boolean;
}

export const MaintenanceBanner = ({ show }: MaintenanceBannerProps) => {
  const { t } = useLanguage();
  
  if (!show) return null;

  return (
    <Alert variant="destructive" className="rounded-none border-x-0 border-t-0">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>
        {t('maintenance.banner')}
      </AlertDescription>
    </Alert>
  );
};
