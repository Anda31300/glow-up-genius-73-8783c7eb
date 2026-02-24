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

interface GdprConsentDialogProps {
  open: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

const GdprConsentDialog = ({ open, onAccept, onDecline }: GdprConsentDialogProps) => {
  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => { if (!isOpen) onDecline(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Character Lock - Data Consent</AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <p>
              Character Lock stores aggregated biometric markers to preserve your identity across enhancement sessions.
            </p>
            <p className="font-medium">Data stored:</p>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>Skin tone (e.g., light, medium, dark)</li>
              <li>Gender (e.g., female, male)</li>
              <li>Age group (e.g., adult, senior)</li>
            </ul>
            <p className="text-sm text-muted-foreground">
              No photos, facial embeddings, or raw biometric data are stored. Only aggregated categories derived from your uploaded images. You can disable this feature and delete your profile at any time.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onDecline}>Decline</AlertDialogCancel>
          <AlertDialogAction onClick={onAccept}>Accept & Enable</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default GdprConsentDialog;
