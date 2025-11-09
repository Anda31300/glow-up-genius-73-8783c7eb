import { createRoot } from "react-dom/client";
import { LanguageProvider } from "./contexts/LanguageContext";
import App from "./App.tsx";
import "./index.css";

// Build ID verification and auto-refresh mechanism with intelligent Preview redirect
declare global {
  interface Window {
    __BUILD_ID__?: string;
  }
}

const BUILD_CHECK_INTERVAL = 60000; // 60 seconds
const PREVIEW_URL = "https://preview--glow-up-genius-73.lovable.app";

async function checkBuildVersion() {
  try {
    // Get local build ID
    const localResponse = await fetch(`/__build.json?ts=${Date.now()}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" }
    });
    
    if (!localResponse.ok) return;
    
    const localData = await localResponse.json();
    const currentBuildId = window.__BUILD_ID__;
    
    // Check if we're on the preview URL
    const isOnPreview = window.location.hostname === new URL(PREVIEW_URL).hostname;
    
    // If not on preview, check preview's build ID
    if (!isOnPreview) {
      try {
        const previewResponse = await fetch(`${PREVIEW_URL}/__build.json?ts=${Date.now()}`, {
          cache: "no-store",
          headers: { "Cache-Control": "no-cache" }
        });
        
        if (previewResponse.ok) {
          const previewData = await previewResponse.json();
          
          // If preview has a different (newer) build, redirect to it
          if (previewData.buildId !== localData.buildId) {
            console.log(`[Build Sync] Preview has newer build: ${previewData.buildId} (local: ${localData.buildId})`);
            console.log(`[Build Sync] Redirecting to Preview URL...`);
            window.location.replace(`${PREVIEW_URL}?v=${previewData.buildId}`);
            return;
          }
        }
      } catch (previewError) {
        console.debug("[Build Sync] Preview check failed:", previewError);
      }
    }
    
    // Standard local cache check
    if (currentBuildId && localData.buildId !== currentBuildId) {
      console.log(`[Build Sync] New build detected: ${localData.buildId} (current: ${currentBuildId})`);
      window.location.replace(window.location.href.split("#")[0] + "?v=" + localData.buildId);
    }
  } catch (error) {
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
