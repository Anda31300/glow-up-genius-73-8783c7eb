import { createRoot } from "react-dom/client";
import { LanguageProvider } from "./contexts/LanguageContext";
import App from "./App.tsx";
import "./index.css";

// Build ID verification and auto-refresh mechanism
declare global {
  interface Window {
    __BUILD_ID__?: string;
  }
}

const BUILD_CHECK_INTERVAL = 60000; // 60 seconds

async function checkBuildVersion() {
  try {
    const response = await fetch(`/__build.json?ts=${Date.now()}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" }
    });
    
    if (!response.ok) return;
    
    const data = await response.json();
    const currentBuildId = window.__BUILD_ID__;
    
    if (currentBuildId && data.buildId !== currentBuildId) {
      console.log(`[Build Sync] New build detected: ${data.buildId} (current: ${currentBuildId})`);
      // Force hard reload to get latest build
      window.location.replace(window.location.href.split("#")[0] + "?v=" + data.buildId);
    }
  } catch (error) {
    // Silently fail - network issues shouldn't break the app
    console.debug("[Build Sync] Check failed:", error);
  }
}

// Initial check on load
checkBuildVersion();

// Periodic check in production
if (import.meta.env.PROD) {
  setInterval(checkBuildVersion, BUILD_CHECK_INTERVAL);
}

createRoot(document.getElementById("root")!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>
);
