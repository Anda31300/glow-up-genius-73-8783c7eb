import Logo from "@/components/Logo";
import HeroSection from "@/components/HeroSection";
import MobileNav from "@/components/MobileNav";
import CreditsCounter from "@/components/CreditsCounter";
import { InstallPWA } from "@/components/InstallPWA";
import { ThemeColorManager } from "@/components/ThemeColorManager";
import { TrustStrip } from "@/components/landing/TrustStrip";

/**
 * Desktop landing shell (lg+):
 *
 *   ┌── TopNav ─────────────── 72px  (App.tsx, sticky, in-flow)
 *   ├── hero wrapper ───────── flex:1 (vertically centers HeroSection)
 *   └── TrustStrip ─────────── auto  (anchored to shell bottom)
 *   Total = calc(100dvh - 72px)  →  no scroll, no trailing band
 *
 * Mobile: unconstrained height, scrolls naturally.
 * TrustStrip is hidden on mobile (hidden lg:flex inside TrustStrip).
 */
const Index = () => (
  <>
    <ThemeColorManager />

    {/* Mobile header — lg:hidden, TopNav handles desktop */}
    <header className="sticky top-0 z-40 depth-top-bar lg:hidden">
      <div className="container py-2 sm:py-4 flex items-center justify-between gap-4">
        <Logo />
        <CreditsCounter />
      </div>
    </header>

    {/* Shell — desktop: hero fills available height, TrustStrip anchored below; mobile: natural height */}
    <div className="flex flex-col lg:h-[calc(100dvh_-_72px)] pt-[24px] md:pt-0">

      <HeroSection />

      {/* TrustStrip immediately below hero — hidden on mobile inside component */}
      <TrustStrip />

    </div>

    <MobileNav />
    <InstallPWA />
  </>
);

export default Index;
