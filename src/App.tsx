import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider, Helmet } from "react-helmet-async";
import { MaintenanceBanner } from "@/components/MaintenanceBanner";
import { GlobalErrorBoundary } from "@/components/GlobalErrorBoundary";
import { ProtectedRoute } from "@/components/ProtectedRoute";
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
const Settings = lazy(() => import("./pages/Settings"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminDiagnostics = lazy(() => import("./pages/AdminDiagnostics"));
const AdminScoringDiagnostics = lazy(() => import("./pages/AdminScoringDiagnostics"));
const AdminOracle = lazy(() => import("./pages/AdminOracle"));
const BeforeAfter = lazy(() => import("./pages/BeforeAfter"));
const Enhance = lazy(() => import("./pages/Enhance"));

const queryClient = new QueryClient();

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Glow Up Genius — AI Photo Enhancement',
  '/auth': 'Sign In — Glow Up Genius',
  '/plans': 'Plans — Glow Up Genius',
  '/upload': 'Upload — Glow Up Genius',
  '/history': 'History — Glow Up Genius',
  '/profile': 'Profile — Glow Up Genius',
  '/settings': 'Settings — Glow Up Genius',
  '/before-after': 'Before & After — Glow Up Genius',
  '/admin': 'Admin — Glow Up Genius',
};

function DynamicHelmet() {
  const { pathname } = useLocation();
  const title = ROUTE_TITLES[pathname] || 'Glow Up Genius';
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content="AI-powered photo enhancement — reveal your best version with Glow Up Genius" />
    </Helmet>
  );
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
      <div className="min-h-screen relative">
        <PlasmaBackground />
        
        {/* Mobile viewport container - constrains app to 480px on desktop */}
        <main id="main-content" role="main" className="mx-auto max-w-[480px] relative z-10 mobile-viewport-container">
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <DynamicHelmet />
                <MaintenanceBanner show={!backendUp} />
                <Suspense fallback={<div className="flex items-center justify-center min-h-screen" role="status" aria-label="Loading"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>}>
                  <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<Index />} />
                    <Route path="/auth" element={<Auth />} />
                    <Route path="/plans" element={<Plans />} />
                    <Route path="/before-after" element={<BeforeAfter />} />
                    {/* Protected routes */}
                    <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
                    <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                    <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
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
