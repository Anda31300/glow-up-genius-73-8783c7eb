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

// v15.11: SW disabled — pass-through only, unregister any existing SW
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const registration of registrations) {
      registration.unregister();
    }
  });
}

createRoot(document.getElementById("root")!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>
);
