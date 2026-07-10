import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { HelmetProvider, Helmet } from "react-helmet-async";
import { MaintenanceBanner } from "@/components/MaintenanceBanner";
import { GlobalErrorBoundary } from "@/components/GlobalErrorBoundary";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import CookieBanner from "@/components/CookieBanner";
import TopNav from "@/components/TopNav";
import SidebarNav from "@/components/SidebarNav";
import { useAuth } from "@/hooks/useAuth";
import { ThemeProvider } from "@/contexts/ThemeContext";
import PlasmaBackground from "@/components/PlasmaBackground";
import { useBackendStatus } from "@/hooks/useBackendStatus";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Lazy-loaded routes (K-06: code splitting for smaller initial bundle)
const Upload = lazy(() => import("./pages/Upload"));
const History = lazy(() => import("./pages/History"));
const Profile = lazy(() => import("./pages/Profile"));
const Auth = lazy(() => import("./pages/Auth"));
const Plans = lazy(() => import("./pages/Plans"));
const CheckoutSuccess = lazy(() => import("./pages/CheckoutSuccess"));
const CheckoutCancel = lazy(() => import("./pages/CheckoutCancel"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminDiagnostics = lazy(() => import("./pages/AdminDiagnostics"));
const AdminScoringDiagnostics = lazy(() => import("./pages/AdminScoringDiagnostics"));
const AdminOracle = lazy(() => import("./pages/AdminOracle"));
const BeforeAfter = lazy(() => import("./pages/BeforeAfter"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Faq = lazy(() => import("./pages/Faq"));
const Enhance = lazy(() => import("./pages/Enhance"));
const LegalPrivacy = lazy(() => import("./pages/legal/Privacy"));
const LegalTerms = lazy(() => import("./pages/legal/Terms"));
const LegalCookies = lazy(() => import("./pages/legal/Cookies"));
const LegalRegistre = lazy(() => import("./pages/legal/Registre"));
const CharactersPage = lazy(() => import("./pages/CharactersPage"));
const BillingPage = lazy(() => import("./pages/BillingPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const PromoPage = lazy(() => import("./pages/PromoPage"));
const SupportPage = lazy(() => import("./pages/SupportPage"));

const queryClient = new QueryClient();

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Glowrate - AI Scoring & Pro Photo Retouching',
  '/auth': 'Sign In — GlowRate',
  '/plans': 'Plans — GlowRate',
  '/upload': 'Upload — GlowRate',
  '/history': 'History — GlowRate',
  '/profile': 'Profile — GlowRate',
  '/settings': 'Settings — GlowRate',
  '/before-after': 'Before & After — GlowRate',
  '/how-it-works': 'How It Works — GlowRate',
  '/faq': 'FAQ — GlowRate',
  '/admin': 'Admin — GlowRate',
  '/legal/privacy': 'Politique de confidentialité — GlowRate',
  '/legal/terms': 'Conditions Générales d\'Utilisation — GlowRate',
  '/legal/cookies': 'Politique cookies — GlowRate',
  '/legal/registre': 'Registre RGPD — GlowRate',
};

// Routes privées — noindex,nofollow (Sprint 1B)
const NOINDEX_ROUTES = new Set([
  '/upload', '/history', '/profile', '/billing', '/characters',
  '/promos', '/support', '/privacy', '/auth', '/settings',
  '/appearance', '/language', '/admin', '/admin/diagnostics',
  '/admin/scoring', '/admin/oracle', '/reset-password',
]);
const isNoindexRoute = (p: string) =>
  NOINDEX_ROUTES.has(p) || p.startsWith('/enhance') || p.startsWith('/admin');

// v18: Supported hreflang languages
const HREFLANG_LOCALES = ['fr', 'en', 'de', 'es', 'it', 'pt'] as const;
// P0-2: canonical domain unified to glowrate.io (was glowupgenius.com)
const BASE_URL = 'https://glowrate.io';

// v18: JSON-LD structured data for SoftwareApplication
// P0-3: aggregateRating removed (was fictitious 4.8★/120 reviews — Google penalty risk)
const JSON_LD_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'GlowRate',
  applicationCategory: 'PhotoEditingApplication',
  operatingSystem: 'Web',
  description: 'AI-powered photo enhancement with intelligent scoring, professional retouching and natural creative results.',
  url: BASE_URL,
  logo: `${BASE_URL}/icon-512.png`,
  image: `${BASE_URL}/og-image-v41.png`,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'EUR',
    description: 'Free tier with 12 credits',
  },
};

function DynamicHelmet() {
  const { pathname } = useLocation();
  const title = ROUTE_TITLES[pathname] || 'GlowRate';
  const canonicalUrl = `${BASE_URL}${pathname === '/' ? '' : pathname}`;
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={pathname === '/' ? 'AI-powered photo enhancement with intelligent scoring, professional retouching and natural creative results. Perfect skin, realistic colors – all in one click. Fast, private and powerful.' : 'AI-powered photo enhancement — reveal your best version with GlowRate'} />
      <meta name="application-name" content="GlowRate" />
      <meta name="apple-mobile-web-app-title" content="GlowRate" />
      <link rel="canonical" href={canonicalUrl} />
      {/* v18: hreflang tags for 6 languages */}
      {HREFLANG_LOCALES.map((lang) => (
        <link key={lang} rel="alternate" hrefLang={lang} href={`${BASE_URL}${pathname === '/' ? '' : pathname}?lang=${lang}`} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />
      {/* v18: JSON-LD structured data */}
      <script type="application/ld+json">{JSON.stringify(JSON_LD_SCHEMA)}</script>
      {isNoindexRoute(pathname) && <meta name="robots" content="noindex,nofollow" />}
    </Helmet>
  );
}

function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

const App = () => {
  const { backendUp } = useBackendStatus();

  return (
  <GlobalErrorBoundary>
    <HelmetProvider>
    <ThemeProvider defaultTheme="coral-light">
      {/* L-01: Skip link for keyboard/screen reader users */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-[999] focus:bg-primary focus:text-primary-foreground focus:p-4 focus:rounded-br-lg focus:text-sm focus:font-medium">
        Skip to main content
      </a>
      <div className="min-h-dvh relative">
        <PlasmaBackground />
        
        {/* Mobile viewport container — 480px on mobile, full-width on desktop (lg+) */}
        <main id="main-content" role="main" className="mx-auto max-w-[480px] md:max-w-none lg:max-w-none relative z-10 mobile-viewport-container md:rounded-none md:shadow-none md:overflow-visible lg:rounded-none lg:shadow-none lg:overflow-visible">
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <TopNav />
                <SidebarNav />
                <DynamicHelmet />
                <MaintenanceBanner show={!backendUp} />
                <AuthLayout>
                <Suspense fallback={<div className="flex items-center justify-center min-h-dvh" role="status" aria-label="Loading"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>}>
                  <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<Index />} />
                    <Route path="/auth" element={<Auth />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/plans" element={<Plans />} />
                    <Route path="/checkout/success" element={<CheckoutSuccess />} />
                    <Route path="/checkout/cancel" element={<CheckoutCancel />} />
                    <Route path="/before-after" element={<BeforeAfter />} />
                    <Route path="/how-it-works" element={<HowItWorks />} />
                    <Route path="/faq" element={<Faq />} />
                    {/* Legal routes (public) */}
                    <Route path="/legal/privacy" element={<LegalPrivacy />} />
                    <Route path="/legal/terms" element={<LegalTerms />} />
                    <Route path="/legal/cookies" element={<LegalCookies />} />
                    <Route path="/legal/registre" element={<LegalRegistre />} />
                    {/* Protected routes */}
                    <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
                    <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                    {/* /settings → /profile (page removed, content distributed to dedicated pages) */}
                    <Route path="/settings" element={<Navigate to="/profile" replace />} />
                    {/* V40.0 — Dedicated Settings pages */}
                    <Route path="/characters" element={<ProtectedRoute><CharactersPage /></ProtectedRoute>} />
                    <Route path="/billing" element={<ProtectedRoute><BillingPage /></ProtectedRoute>} />
                    <Route path="/promos" element={<ProtectedRoute><PromoPage /></ProtectedRoute>} />
                    <Route path="/appearance" element={<Navigate to="/profile" replace />} />
                    <Route path="/language" element={<Navigate to="/profile" replace />} />
                    <Route path="/privacy" element={<ProtectedRoute><PrivacyPage /></ProtectedRoute>} />
                    <Route path="/support" element={<ProtectedRoute><SupportPage /></ProtectedRoute>} />
                    <Route path="/enhance/:id" element={<ProtectedRoute><Enhance /></ProtectedRoute>} />
                    {/* Admin routes */}
                    <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
                    <Route path="/admin/diagnostics" element={<ProtectedRoute><AdminDiagnostics /></ProtectedRoute>} />
                    <Route path="/admin/scoring" element={<ProtectedRoute><AdminScoringDiagnostics /></ProtectedRoute>} />
                    <Route path="/admin/oracle" element={<ProtectedRoute><AdminOracle /></ProtectedRoute>} />
                    {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
                </AuthLayout>
                {/* CookieBanner DOIT être DANS BrowserRouter — il utilise useLocation()
                    pour détecter /auth. Reste position:fixed inset-x-0 → visuellement
                    full-width même si parent a max-w-[480px] (fix prod 2026-04-26). */}
                <CookieBanner />
              </BrowserRouter>
            </TooltipProvider>
          </QueryClientProvider>
        </main>
      </div>
    </ThemeProvider>
    </HelmetProvider>
  </GlobalErrorBoundary>
  );
};

export default App;
