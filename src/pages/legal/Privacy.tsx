import LegalLayout from "@/components/legal/LegalLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import privacyFr from "../../../docs/legal/PRIVACY_POLICY.md?raw";
import privacyEn from "../../../docs/legal/PRIVACY_POLICY.en.md?raw";

const Privacy = () => {
  const { language } = useLanguage();
  const content = language === "fr" ? privacyFr : privacyEn;
  return <LegalLayout active="privacy" content={content} />;
};

export default Privacy;
