import Logo from "@/components/Logo";
import HeroSection from "@/components/HeroSection";
import MobileNav from "@/components/MobileNav";
import CreditsCounter from "@/components/CreditsCounter";
import { InstallPWA } from "@/components/InstallPWA";
import { ThemeColorManager } from "@/components/ThemeColorManager";
import { BuildStamp } from "@/components/BuildStamp";
import LegalFooter from "@/components/legal/LegalFooter";

const Index = () => {
  // Force build trigger: intelligent fallback implementation 2025-01-09 16:05
  return (
    <div className="min-h-dvh">
      <ThemeColorManager />
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-2 sm:py-4 flex items-center justify-between gap-4">
          <Logo />
          <CreditsCounter />
        </div>
      </header>

      <main>
        <HeroSection />
      </main>

      <div className="container pb-20">
        <LegalFooter />
      </div>

      <BuildStamp />
      <MobileNav />
      <InstallPWA />
    </div>
  );
};

export default Index;
