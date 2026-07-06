import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import LegalFooter from "@/components/legal/LegalFooter";

const CheckoutSuccess = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 flex items-center justify-center px-4">
        <Card className="glass-card p-8 max-w-md w-full text-center space-y-4 animate-fade-in">
          <CheckCircle2 className="w-14 h-14 text-primary mx-auto" aria-hidden="true" />
          <h1 className="text-2xl font-heading font-bold">
            {t('plans.checkoutSuccessTitle')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('plans.checkoutSuccessBody')}
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Button className="w-full gradient-hero text-white btn-glow" onClick={() => navigate("/upload")}>
              {t('plans.checkoutSuccessCta')}
            </Button>
            <Button variant="outline" className="w-full" onClick={() => navigate("/profile")}>
              {t('plans.checkoutSuccessSecondary')}
            </Button>
          </div>
        </Card>
      </main>
      <LegalFooter />
    </div>
  );
};

export default CheckoutSuccess;
