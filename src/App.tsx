import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MaintenanceBanner } from "@/components/MaintenanceBanner";
import { GlobalErrorBoundary } from "@/components/GlobalErrorBoundary";
import { ThemeProvider } from "@/contexts/ThemeContext";
import PlasmaBackground from "@/components/PlasmaBackground";
import { useBackendStatus } from "@/hooks/useBackendStatus";
import Index from "./pages/Index";
import Upload from "./pages/Upload";
import History from "./pages/History";
import Profile from "./pages/Profile";
import Auth from "./pages/Auth";
import Plans from "./pages/Plans";
import Settings from "./pages/Settings";
import Admin from "./pages/Admin";
import AdminDiagnostics from "./pages/AdminDiagnostics";
import AdminScoringDiagnostics from "./pages/AdminScoringDiagnostics";
import AdminOracle from "./pages/AdminOracle";
import BeforeAfter from "./pages/BeforeAfter";
import Enhance from "./pages/Enhance";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const { backendUp } = useBackendStatus();

  return (
  <GlobalErrorBoundary>
    <ThemeProvider defaultTheme="coral-light">
      <div className="min-h-screen relative">
        <PlasmaBackground />
        
        {/* Mobile viewport container - constrains app to 480px on desktop */}
        <div className="mx-auto max-w-[480px] relative z-10 mobile-viewport-container">
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <MaintenanceBanner show={!backendUp} />
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/upload" element={<Upload />} />
                  <Route path="/history" element={<History />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/plans" element={<Plans />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/admin/diagnostics" element={<AdminDiagnostics />} />
                  <Route path="/admin/scoring" element={<AdminScoringDiagnostics />} />
                  <Route path="/admin/oracle" element={<AdminOracle />} />
                  <Route path="/before-after" element={<BeforeAfter />} />
                  <Route path="/enhance/:id" element={<Enhance />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </TooltipProvider>
          </QueryClientProvider>
        </div>
      </div>
    </ThemeProvider>
  </GlobalErrorBoundary>
  );
};

export default App;
