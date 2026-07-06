import { useNavigate } from "react-router-dom";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import LegalFooter from "@/components/legal/LegalFooter";

const CheckoutCancel = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 flex items-center justify-center px-4">
        <Card className="glass-card p-8 max-w-md w-full text-center space-y-4 animate-fade-in">
          <XCircle className="w-14 h-14 text-muted-foreground mx-auto" aria-hidden="true" />
          <h1 className="text-2xl font-heading font-bold">
            {t('plans.checkoutCancelTitle')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('plans.checkoutCancelBody')}
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Button className="w-full" onClick={() => navigate("/plans")}>
              {t('plans.checkoutCancelCta')}
            </Button>
            <Button variant="ghost" className="w-full" onClick={() => navigate("/")}>
              {t('plans.checkoutCancelSecondary')}
            </Button>
          </div>
        </Card>
      </main>
      <LegalFooter />
    </div>
  );
};

export default CheckoutCancel;
