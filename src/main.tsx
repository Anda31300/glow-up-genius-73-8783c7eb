import { createRoot } from "react-dom/client";
import { LanguageProvider } from "./contexts/LanguageContext";
import { initSentry } from "./lib/sentry";
import App from "./App.tsx";
import "./index.css";

// Initialize Sentry before rendering
initSentry();

// Build ID verification and auto-refresh mechanism
declare global {
  interface Window {
    __BUILD_ID__?: string;
  }
}

const BUILD_CHECK_INTERVAL = 60000; // 60 seconds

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

    // Check if local build has changed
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

// 3.11: Register cache-first service worker (production only)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.debug('[SW] Registration failed:', err);
    });
  });
}

createRoot(document.getElementById("root")!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>
);
