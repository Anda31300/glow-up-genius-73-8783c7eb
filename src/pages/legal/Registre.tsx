import LegalLayout from "@/components/legal/LegalLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import registreFr from "../../../docs/legal/REGISTRE_RGPD.md?raw";
import registreEn from "../../../docs/legal/REGISTRE_RGPD.en.md?raw";

const Registre = () => {
  const { language } = useLanguage();
  const content = language === "fr" ? registreFr : registreEn;
  return <LegalLayout active="registre" content={content} />;
};

export default Registre;
