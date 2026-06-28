# LOOP-STATE — P0 POST-COMPLIANCE: REAL MOBILE ANALYSIS FLOW (HARD RESET)

**Date:** 2026-06-28
**Verdict:** IMPLEMENTATION BLOCKED — REAL MOBILE NETWORK EVIDENCE REQUIRED

---

## 1. Why Previous Loop Was Insufficient

Commit `1d81ab36` (REPORT-ONLY) concluded "CASE A — stale mobile cache / self-resolving."
User tested on real mobile after that conclusion → **analysis still fails.**
That conclusion is disproven. Stale cache is NOT the root cause (or not the only cause).

Commit `1d81ab36` classification: **REPORT-ONLY COMMIT — NO FUNCTIONAL FIX.**

---

## 2. User Validation as Real Evidence

- Desktop: analysis works ✓
- Mobile: analysis STILL fails after `10252172` deployed ✓
- Stale cache explanation insufficient ✓

Starting point: something in the mobile analysis execution path differs from desktop. The `useWebWorker=false` fix is live. The failure persists.

---

## 3. Real Mobile Evidence Table

| Step                       | Evidence                                      |
| -------------------------- | --------------------------------------------- |
| file selected              | UNKNOWN — user can proceed to category        |
| compression starts         | UNKNOWN                                       |
| compression completes      | UNKNOWN                                       |
| analysis handler fires     | UNKNOWN                                       |
| POST to analyze-image sent | UNKNOWN                                       |
| OPTIONS status             | UNKNOWN                                       |
| POST status                | UNKNOWN                                       |
| console errors             | UNKNOWN — no real mobile console captured     |
| UI state                   | UNKNOWN — user says "fails", details missing  |

**Authenticated mobile Console + Network tab evidence could not be obtained in this loop.**

---

## 4. Root Cause Classification (Phase 3 — suspect list)

| # | Suspect | Classification |
|---|---------|---------------|
| 1 | Button disabled state differs | NOT ROOT CAUSE |
| 2 | Tap event blocked (overlay/z-index) | HYPOTHESIS |
| 3 | Consent checkbox not registered | NOT ROOT CAUSE |
| 4 | Category selection not persisted | NOT ROOT CAUSE |
| 5 | Camera/HEIC/MIME unsupported | NOT ROOT CAUSE — iOS 11.3+ auto-converts HEIC→JPEG |
| 6 | accept/capture mobile path differs | NOT ROOT CAUSE |
| 7 | browser-image-compression hangs (main-thread, no timeout) | **STRONG HYPOTHESIS — proven code gap** |
| 8 | fetch(dataUrl) fails on iOS Safari | HYPOTHESIS |
| 9 | Mobile Safari canvas/memory limit | HYPOTHESIS — unlikely at 1536px target |
| 10 | Service worker stale chunk | NOT ROOT CAUSE — SW purges all caches on activate |
| 11 | PWA standalone old assets | NOT ROOT CAUSE — same SW |
| 12 | Chunk recovery wrong route | NOT ROOT CAUSE — reloads to /upload |
| 13 | Supabase auth/session missing on mobile | HYPOTHESIS |
| 14 | credits null → false insufficient credits | HYPOTHESIS |
| 15 | CORS POST issue on real mobile | HYPOTHESIS |
| 16 | Sentry CSP errors (unrelated) | NOT ROOT CAUSE — confirmed Sentry Replay workers |

---

## 5. Critical Proven Code Gap

**`compressImage()` call in `useImageAnalysis.ts:197` has NO timeout guard.**

```
useImageAnalysis.ts:187  while (attempt < MAX_RETRIES) {
useImageAnalysis.ts:192    blob = await fetch(...)
useImageAnalysis.ts:197    compressedFile = await compressImage(...)  ← NO TIMEOUT
useImageAnalysis.ts:203    ...FileReader...
useImageAnalysis.ts:246    const invokeTimeout = new Promise<never>((_, reject) =>
useImageAnalysis.ts:247      setTimeout(() => reject(new Error('ANALYZE_TIMEOUT')), 120000)
useImageAnalysis.ts:250    const response = await Promise.race([invokePromise, invokeTimeout])
```

The 120-second `invokeTimeout` at line 246 applies ONLY to `supabase.functions.invoke()`. If `compressImage()` at line 197 hangs (iOS Safari `canvas.toBlob()` callback never fires), the `while` loop is permanently stuck there. The `invokeTimeout` is never reached. The analysis hangs forever with NO error, NO recovery, NO user feedback beyond the "analyzing" spinner.

This is a **proven code deficiency**, not a hypothesis. Whether iOS Safari actually triggers it at runtime is the unknown.

The same gap exists in `UploadZone.tsx` but is less critical (compression failure there returns the original file silently).

---

## 6. Files Modified

**NONE.** Cannot implement without proven root cause.

---

## 7. Desktop Regression Result

N/A — no code change.

---

## 8. Mobile Verification Result

NOT PERFORMED — cannot access authenticated real mobile Console + Network.

---

## 9. Build Result

tsc: 0 errors (no change). Vite build: unchanged.

---

## 10. Remaining Limitations

Real mobile debugging evidence needed. See section below.

---

## 11. Git State

- Staged: NO
- Committed: NO
- Pushed: NO

---

## WHAT IS NEEDED TO UNBLOCK

### Required evidence from user on iPhone:

1. **What the user sees on mobile when analysis "fails":**
   - A. UI stuck at category/drawer (button tap does nothing)?
   - B. UI transitions to "analyzing" state then spins forever?
   - C. An error toast appears? (if so, what text?)
   - D. App crashes or redirects?

2. **Console errors from iPhone Safari:**
   - Connect iPhone to Mac via USB
   - Safari → Develop → [phone name] → glowrate.io
   - Or: Settings → Safari → Advanced → Web Inspector → ON
   - Try analysis on phone
   - Take screenshot of Console tab
   - Take screenshot of Network tab (check if OPTIONS/POST to analyze-image appear)

### Most likely fixes depending on evidence:

**If B (analyzing spinner, no POST):**
→ Fix: Add 30-second timeout to `compressImage()` in `useImageCompression.tsx`
→ Converts silent hang to catch → returns original file → analysis proceeds

```typescript
// useImageCompression.tsx — wrap imageCompression with timeout:
const compressionTimeout = new Promise<never>((_, reject) =>
  setTimeout(() => reject(new Error('COMPRESSION_TIMEOUT')), 30000)
);
const compressed = await Promise.race([
  imageCompression(file, { maxSizeMB, maxWidthOrHeight, useWebWorker, initialQuality,
    onProgress: (p) => setCompressionProgress(p) }),
  compressionTimeout
]);
```

**If A (button does nothing / category not triggering):**
→ Check browser console for JavaScript errors at tap time
→ Could be pointer-events, z-index, or React event issue on mobile

**If C (error toast about credits):**
→ Fix: Check credits loading before opening Drawer, or protect `credits ?? 0` in `handleCategorySelect`
→ Happens when React Query credits fetch fails on mobile — user sees "insufficient credits" even with credits

---

## Verdict

**IMPLEMENTATION BLOCKED — REAL MOBILE NETWORK EVIDENCE REQUIRED**
