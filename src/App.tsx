import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MaintenanceBanner } from "@/components/MaintenanceBanner";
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
import BeforeAfter from "./pages/BeforeAfter";
import Enhance from "./pages/Enhance";
import NotFound from "./pages/NotFound";
import { useInitAdmin } from "./hooks/useInitAdmin";

const queryClient = new QueryClient();

const App = () => {
  useInitAdmin();
  const { backendUp } = useBackendStatus();
  
  return (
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
          <Route path="/before-after" element={<BeforeAfter />} />
          <Route path="/enhance/:id" element={<Enhance />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
