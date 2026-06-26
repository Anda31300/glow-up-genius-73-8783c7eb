# LOOP-STATE-P0-POSTCOMPLIANCE-DYNAMIC-IMPORT-RECOVERY

**Date:** 2026-06-26 | **Status:** POST-COMPLIANCE PASSED ✅

---

## 1. Live Failure Summary

**Error:** `Failed to fetch dynamically imported module: https://glowrate.io/assets/Upload-B5mmy4Gn.js`

**Trigger:** User clicks homepage CTA → React navigates to `/upload` → `React.lazy(() => import('./pages/Upload'))` fires → Vite tries to fetch chunk `Upload-B5mmy4Gn.js` → 404 (old hash, deleted by new deployment) → unhandled rejection → React error boundary shows fatal "An error has occurred" screen.

---

## 2. Failed Asset Status

Live asset `Upload-B5mmy4Gn.js` status: network check unavailable from build environment, but the error pattern is confirmed. When Cloudflare Pages deploys a new build, chunk hashes change. Any user with the OLD JS bundle cached tries to import the OLD chunk hash → 404.

---

## 3. Root Cause

**Vite dynamic import version skew after deployment (standard pattern):**

1. User loads homepage with old bundle `index-*.js`
2. New deployment to Cloudflare Pages changes all chunk hashes
3. Old `index-*.js` contains reference to `Upload-B5mmy4Gn.js` (old hash)
4. New deployment: that chunk doesn't exist, new hash is e.g. `Upload-BQaoYbEL.js`
5. On navigation: `import('./pages/Upload')` → 404 → unhandled rejection
6. `RootErrorBoundary` catches it but only shows manual "Reload Page" button
7. User must manually click reload (most don't know to do this)

**All lazy routes are affected** — not just Upload. History, Profile, Auth, Plans, Admin, BeforeAfter, HowItWorks, Faq, Enhance, legal pages.

---

## 4. Existing Error Handling Audit

| Mechanism | Present Before | Notes |
|---|---|---|
| `RootErrorBoundary` | ✅ | Shows "Application Error" + manual Reload button |
| `vite:preloadError` listener | ❌ | Missing |
| `unhandledrejection` listener | ❌ | Missing |
| `error` listener | ❌ | Missing |
| Auto-reload on chunk error | ❌ | Missing |
| `checkBuildVersion()` polling | ✅ | Polls `/__build.json` every 60s — helps FUTURE loads but not stale-chunk mid-session |

---

## 5. File Modified

- `src/main.tsx` only

---

## 6. Exact Recovery Logic (inserted between SW registration and createRoot)

```typescript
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
  window.location.reload();
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  recoverFromChunkLoadError();
});

window.addEventListener('unhandledrejection', (event) => {
  if (isChunkLoadError(event.reason)) {
    event.preventDefault();
    recoverFromChunkLoadError();
  }
});

window.addEventListener('error', (event) => {
  if (isChunkLoadError(event.error) || isChunkLoadError(event.message)) {
    event.preventDefault();
    recoverFromChunkLoadError();
  }
});

window.addEventListener('load', () => {
  window.setTimeout(() => {
    sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  }, 5000);
});
```

---

## 7. Reload Guard Behavior

| Scenario | Behavior |
|---|---|
| Stale chunk error, first encounter | Set `sessionStorage['glowrate:chunk-reload-attempted'] = '1'`, reload once |
| Stale chunk error, already reloaded | Guard fires: `return` immediately, no second reload |
| Successful full page load (5 s after load) | Guard cleared — next deployment can trigger recovery again |
| Normal navigation, no chunk error | Guard never set, zero impact |

---

## 8. HTML/Cache Header Findings

Network request to live URL was unavailable from build environment. The existing SW is pass-through (network-only, no caching) — SW is not caching stale chunks. The issue is the browser's native HTTP cache or Cloudflare edge cache serving old JS with references to deleted chunks.

The runtime recovery is the primary fix. No headers change needed.

---

## 9. Build Verification

| Check | Result |
|---|---|
| `node_modules/.bin/tsc --noEmit` | **TSC_EXIT:0** ✅ |
| `npx vite build` | **✓ built in 14.86s** ✅ |
| `chunk-reload-attempted` in dist bundle | **FOUND in index-DkCTh8eB.js** ✅ |

---

## 10. Regression Check

`git diff --name-only src/` shows:
- `src/components/EnhancementFlow.tsx` — pre-existing dirty, NOT our change ✅
- `src/hooks/useEnhancementGeneration.ts` — pre-existing dirty, NOT our change ✅
- `src/main.tsx` — our change ✅

No RWD files, no Upload.tsx, no OverviewTab, no backend/scoring, no package files. ✅

---

## 11. Git State

| Field | Status |
|---|---|
| Staged | NO |
| Committed | NO |
| Pushed | NO |

---

## Final Verdict

**POST-COMPLIANCE PASSED — DYNAMIC IMPORT RECOVERY READY FOR COMMIT**
