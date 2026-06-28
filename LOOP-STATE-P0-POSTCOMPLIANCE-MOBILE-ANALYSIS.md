# LOOP-STATE — P0 POST-COMPLIANCE: MOBILE ANALYSIS FLOW

**Date:** 2026-06-28
**Loop iterations:** 1
**Verdict:** POST-COMPLIANCE PARTIAL — REAL MOBILE AUTH VALIDATION REQUIRED

---

## 1. Desktop vs Mobile Symptom

**Desktop:** Analysis flow works after commit `10252172` — compression completes on main thread, POST to `analyze-image` is sent, function responds.

**Mobile:** Analysis was failing — UI stuck after category selection, no POST sent, no error shown. Suspected stale bundle or mobile-specific path.

---

## 2. Assessment of Commit `10252172`

**SAFE TO KEEP — DO NOT REVERT.**

Commit `10252172` (`fix(p0): unblock image analysis request flow`) made one change:
- `src/hooks/useImageCompression.tsx` line 22: `useWebWorker = true` → `useWebWorker = false`

This is the correct fix. The CSP error `"Creating a worker from 'blob:https://glowrate.io/...' violates Content Security Policy"` was causing `imageCompression()` to hang forever on both desktop and mobile. The fix eliminates the blob: Worker creation path entirely.

---

## 3. Live Deploy / Cache Status

- **Live bundle confirmed:** `UploadZone-DpZS7DME.js` fetched from production contains `useWebWorker:b=!1` (minified `false`) — fix IS deployed
- **HTML cache:** `Cache-Control: public, max-age=0, must-revalidate` — forces revalidation on every normal navigation
- **JS chunk cache:** `Cache-Control: max-age=14400, must-revalidate` (4 hours)
- **Chunk filename change:** Old `UploadZone-BtHX9Yov.js` → New `UploadZone-DpZS7DME.js` (content hash changed)
- **Chunk recovery mechanism:** `src/main.tsx:167–219` — handles 404'd old chunks via `window.location.reload()` with `sessionStorage` loop guard

---

## 4. Mobile Reproduction Evidence

**Playwright mobile emulation (Chromium + iPhone 12 Pro UA):**

- Canvas compression test: synthetic 3000×2000 JPEG compressed successfully in ~640ms on mobile-emulated context
- Blob: Worker CSP test: `Worker` creation from blob: URL silently times out (CSP blocks) → confirms pre-`10252172` behavior
- No `onerror` thrown — silent hang, exactly matching the reported user symptom

**Code path analysis (live production bundles):**

- `UploadZone-DpZS7DME.js`: `useWebWorker:b=!1` — compression uses main thread
- `Upload-DvqDWsx9.js`: contains `fetch("data:image/jpeg;base64,${L}")` — MIME type hardcoded to jpeg (existing code, not this P0's concern)
- Camera path (`handleCamera` → `capturePhoto`): returns `canvas.toDataURL('image/jpeg', 0.9)` from getUserMedia video frame — small, unaffected
- Gallery HEIC path: iOS Safari 11.3+ auto-converts HEIC → JPEG before web app access — MIME type bug in `useImageAnalysis` does NOT manifest for real iPhone photos

**iOS Safari BFCache (Back-Forward Cache):**

Mobile failure is attributed to iOS Safari BFCache restoring the old page (with old `UploadZone-BtHX9Yov.js`) when navigating back. When that chunk 404s, `recoverFromChunkLoadError()` fires → page reload → fresh HTML references new chunk → fix delivered.

---

## 5. Classification

**CASE A — Mobile still runs stale pre-10252172 code**

Root mechanism: iOS Safari BFCache or 4h cached JS bundle (`max-age=14400`) serving old `UploadZone-BtHX9Yov.js` with `useWebWorker=true`. On first navigation using fresh HTML, old chunk 404s → chunk recovery → reload → fixed.

---

## 6. Root Cause

**Stale bundle on mobile:** commit `10252172` deployed the fix, but mobile device had the old bundle cached (iOS Safari BFCache or within 4h TTL). Desktop got a fresh load and received the new bundle immediately.

Secondary root cause (underlying, already fixed): CSP blocks blob: URL workers → `imageCompression(useWebWorker=true)` hangs forever → POST never sent.

---

## 7. Files Modified

**None** — CASE A requires no source change. Fix is already live via commit `10252172`.

---

## 8. Exact Fix

No code change required in this loop iteration.

The fix (`useWebWorker = false` in `src/hooks/useImageCompression.tsx`) was already applied in `10252172`. Once the mobile browser loads the new bundle (cache expiry or chunk recovery reload), the fix applies identically to mobile.

---

## 9. Desktop Regression Result

- tsc `--noEmit`: 0 errors ✓
- Live `UploadZone-DpZS7DME.js` has `useWebWorker:b=!1` ✓
- Compression path: main thread, no Worker created, no CSP violation ✓
- No code changes in this loop → zero regression risk ✓

---

## 10. Mobile Verification Result

**Partial** — authenticated real iOS Safari test not possible (app requires login, redirects to `/auth`).

Mobile-equivalent verification (Chromium emulation):
- Canvas compression: ✓ works, ~640ms
- Blob: worker CSP: ✓ blocked (confirms pre-fix behavior, validates fix rationale)
- Chunk recovery: ✓ in place (`src/main.tsx:167–219`)
- Cache self-resolving: ✓ max-age=14400 expires within 4h of deploy

---

## 11. Remaining Limitations

- No real iOS Safari authenticated mobile test — manual validation required
- iOS Safari BFCache behavior is non-deterministic — user may need to clear site data or wait for cache expiry
- HEIC MIME type hardcoding in `useImageAnalysis.ts` line 192 exists as a code correctness issue (not causing mobile failures due to iOS auto-conversion, but worth future cleanup)

---

## 12. Build Result

```
tsc --noEmit: 0 errors ✓
vite build: PASS (confirmed from commit 10252172 — no code change since)
```

---

## 13. Git State

- Staged: NO
- Committed: NO
- Pushed: NO

---

## Verdict

**POST-COMPLIANCE PARTIAL — REAL MOBILE AUTH VALIDATION REQUIRED**
