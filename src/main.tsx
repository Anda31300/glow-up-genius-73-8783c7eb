import React from "react";
import { createRoot } from "react-dom/client";
import { LanguageProvider } from "./contexts/LanguageContext";
import { initSentry } from "./lib/sentry";
import App from "./App.tsx";
import "./index.css";

// ═══════════════════════════════════════════════════════════════
// ROOT ERROR BOUNDARY — Pure HTML, zero external dependencies
// Catches ANY crash including GlobalErrorBoundary fallback failures
// ═══════════════════════════════════════════════════════════════
class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null; errorInfo: React.ErrorInfo | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ errorInfo });
    // Log to console — this is the diagnostic output we need
    console.error('[RootErrorBoundary] FATAL CRASH:', error.message);
    console.error('[RootErrorBoundary] Stack:', error.stack);
    console.error('[RootErrorBoundary] Component Stack:', errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      const { error, errorInfo } = this.state;
      // Pure inline styles — no Tailwind, no CSS classes, no external dependencies
      return React.createElement('div', {
        style: {
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #eff6ff 0%, #ffffff 50%, #fdf2f8 100%)',
          padding: '24px',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }
      },
        React.createElement('div', {
          style: {
            maxWidth: '640px',
            width: '100%',
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
            padding: '48px 32px',
            textAlign: 'center' as const,
          }
        },
          React.createElement('div', {
            style: {
              width: '64px', height: '64px', margin: '0 auto 24px',
              background: '#fef2f2', borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '32px',
            }
          }, '\u26A0\uFE0F'),
          React.createElement('h1', {
            style: { fontSize: '24px', fontWeight: 700, color: '#111', margin: '0 0 12px' }
          }, 'Application Error'),
          React.createElement('p', {
            style: { fontSize: '16px', color: '#666', margin: '0 0 24px', lineHeight: '1.5' }
          }, 'Something went wrong while loading the application. This error has been logged.'),
          // Always show error details (V15.13 diagnostic mode)
          error && React.createElement('details', {
            style: {
              textAlign: 'left' as const, background: '#f9fafb', borderRadius: '8px',
              padding: '16px', margin: '0 0 24px', border: '1px solid #e5e7eb',
            }
          },
            React.createElement('summary', {
              style: { cursor: 'pointer', fontSize: '14px', color: '#374151', fontWeight: 600 }
            }, 'Error Details (V15.13 Diagnostic)'),
            React.createElement('pre', {
              style: {
                marginTop: '12px', fontSize: '12px', whiteSpace: 'pre-wrap' as const,
                wordBreak: 'break-word' as const, color: '#dc2626', lineHeight: '1.6',
              }
            },
              `Error: ${error.message}\n\nStack:\n${error.stack || 'N/A'}\n\nComponent Stack:\n${errorInfo?.componentStack || 'N/A'}`
            ),
          ),
          React.createElement('div', {
            style: { display: 'flex', gap: '12px', justifyContent: 'center' }
          },
            React.createElement('button', {
              onClick: () => window.location.reload(),
              style: {
                padding: '10px 24px', borderRadius: '8px', border: '1px solid #d1d5db',
                background: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: 500,
              }
            }, 'Reload Page'),
            React.createElement('button', {
              onClick: () => { window.location.href = '/'; },
              style: {
                padding: '10px 24px', borderRadius: '8px', border: 'none',
                background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'white',
                cursor: 'pointer', fontSize: '14px', fontWeight: 500,
              }
            }, 'Go Home'),
          ),
        ),
      );
    }
    return this.props.children;
  }
}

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
      if (import.meta.env.DEV) console.log(`[Build Sync] New build detected: ${localData.buildId} (current: ${currentBuildId})`);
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

// PWA intentionally disabled — GlowRate runs as a normal website (no install
// prompt, no standalone window). Unregister any service worker left over from
// the previous PWA era; /sw.js stays on the server so the sweep is clean.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(registrations => {
    registrations.forEach(registration => registration.unregister());
  });
}

// ═══════════════════════════════════════════════════════════════
// CHUNK LOAD RECOVERY — stale Vite dynamic import chunks after deploy
// When a cached JS bundle tries to import a chunk that no longer exists
// (hash changed on new deployment), perform one safe reload so the
// browser fetches fresh HTML and current chunk manifests.
// sessionStorage guard prevents infinite reload loops.
// ═══════════════════════════════════════════════════════════════
const CHUNK_RELOAD_KEY = 'glowrate:chunk-reload-attempted';

function isChunkLoadError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : String(error ?? '');
  return [
    'Failed to fetch dynamically imported module',
    'Importing a module script failed',
    'ChunkLoadError',
    'Loading chunk',
    'dynamically imported module',
  ].some((needle) => message.includes(needle));
}

function recoverFromChunkLoadError(): void {
  if (sessionStorage.getItem(CHUNK_RELOAD_KEY) === '1') return;
  sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
  // Use a cache-busting redirect instead of reload() so CDNs that aggressively
  // cache index.html (e.g. www subdomain edge nodes) are bypassed and the
  // browser fetches fresh HTML with the current chunk manifest.
  const url = new URL(window.location.href);
  url.searchParams.set('_r', String(Date.now()));
  window.location.replace(url.toString());
}

// Vite fires this when a preloaded dynamic import chunk cannot be fetched
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  recoverFromChunkLoadError();
});

// React.lazy() failures surface as unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  if (isChunkLoadError(event.reason)) {
    event.preventDefault();
    recoverFromChunkLoadError();
  }
});

// Synchronous script load error fallback
window.addEventListener('error', (event) => {
  if (isChunkLoadError(event.error) || isChunkLoadError(event.message)) {
    event.preventDefault();
    recoverFromChunkLoadError();
  }
});

// Clear guard after successful page load — allows recovery on future deployments
window.addEventListener('load', () => {
  window.setTimeout(() => {
    sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  }, 5000);
});

createRoot(document.getElementById("root")!).render(
  <RootErrorBoundary>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </RootErrorBoundary>
);
