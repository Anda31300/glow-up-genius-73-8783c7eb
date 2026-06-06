import Logo from "@/components/Logo";
import HeroSection from "@/components/HeroSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import TrustFaqSection from "@/components/TrustFaqSection";
import MobileNav from "@/components/MobileNav";
import CreditsCounter from "@/components/CreditsCounter";
import { InstallPWA } from "@/components/InstallPWA";
import { ThemeColorManager } from "@/components/ThemeColorManager";
import { BuildStamp } from "@/components/BuildStamp";
import { TrustStrip } from "@/components/landing/TrustStrip";
import { UseCasesSection } from "@/components/landing/UseCasesSection";

const Index = () => {
  // Force build trigger: intelligent fallback implementation 2025-01-09 16:05
  return (
    <div className="min-h-dvh">
      <ThemeColorManager />
      {/* Mobile/tablet header — TopNav replaces it on desktop */}
      <header className="sticky top-0 z-40 depth-top-bar lg:hidden">
        <div className="container py-2 sm:py-4 flex items-center justify-between gap-4">
          <Logo />
          <CreditsCounter />
        </div>
      </header>

      <main>
        <HeroSection />
        <TrustStrip />
        <HowItWorksSection />
        <UseCasesSection />
        <TrustFaqSection />
      </main>

      <BuildStamp />
      <MobileNav />
      <InstallPWA />
    </div>
  );
};

export default Index;
