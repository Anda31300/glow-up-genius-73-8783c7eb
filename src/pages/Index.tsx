import Logo from "@/components/Logo";
import HeroSection from "@/components/HeroSection";
import MobileNav from "@/components/MobileNav";
import CreditsCounter from "@/components/CreditsCounter";
import { InstallPWA } from "@/components/InstallPWA";
import { ThemeColorManager } from "@/components/ThemeColorManager";
import { BuildStamp } from "@/components/BuildStamp";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <ThemeColorManager />
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container py-4 flex items-center justify-between gap-4">
          <Logo />
          <CreditsCounter />
        </div>
      </header>
      
      <main>
        <HeroSection />
      </main>
      
      <BuildStamp />
      <MobileNav />
      <InstallPWA />
    </div>
  );
};

export default Index;
