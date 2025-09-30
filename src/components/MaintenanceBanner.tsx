import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface MaintenanceBannerProps {
  show: boolean;
}

export const MaintenanceBanner = ({ show }: MaintenanceBannerProps) => {
  if (!show) return null;

  return (
    <Alert variant="destructive" className="rounded-none border-x-0 border-t-0">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>
        Mode limité : le backend est temporairement indisponible. Vos actions seront automatiquement synchronisées dès le retour.
      </AlertDescription>
    </Alert>
  );
};
