import LegalLayout from "@/components/legal/LegalLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import termsFr from "../../../docs/legal/TERMS_OF_SERVICE.md?raw";
import termsEn from "../../../docs/legal/TERMS_OF_SERVICE.en.md?raw";

const Terms = () => {
  const { language } = useLanguage();
  const content = language === "fr" ? termsFr : termsEn;
  return <LegalLayout active="terms" content={content} />;
};

export default Terms;
