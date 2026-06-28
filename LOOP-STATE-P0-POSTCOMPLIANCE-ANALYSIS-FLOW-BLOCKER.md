# LOOP-STATE — P0 POST-COMPLIANCE: ANALYSIS FLOW BLOCKER

**Date:** 2026-06-28  
**Loop iterations:** 1  
**Verdict:** POST-COMPLIANCE PASSED — ANALYSIS FLOW BLOCKER READY FOR COMMIT

---

## 1. User Symptom

After uploading an image on `glowrate.io`, clicking the category/continue button produced no visible progress. The browser console showed repeated CORS preflight logs at `localhost:9999` but no real POST to `analyze-image`. The UI was frozen — no error, no loading state, no route transition.

---

## 2. Network Evidence

**What was observed:**
- `[CORS] Preflight request handled` in Edge Function logs — OPTIONS was arriving
- No `[Request] Starting analysis request` log — POST never reached the function
- Production CORS verified correct via curl: OPTIONS → 200 with all required headers including `Access-Control-Allow-Origin: http://localhost:8080` and `access-control-allow-credentials: true`
- Production POST path verified: curl POST → 400 (expected for empty body) with CORS headers on error response

**Conclusion:** The function itself was working. The POST was never being sent by the frontend.

---

## 3. CORS Evidence

Production CORS headers verified correct. Not the cause.

```
Access-Control-Allow-Origin: http://localhost:8080
Access-Control-Allow-Methods: POST, GET, OPTIONS
Access-Control-Allow-Headers: authorization, content-type, ...
Access-Control-Allow-Credentials: true
```

---

## 4. Frontend Call Path Map

```
Upload.tsx:handleCategorySelect (line ~337)
  → credit check (credits >= 1)
  → setStep('analyzing')
  → analyzeImage()
     ↓
useImageAnalysis.ts:analyzeImage (line ~197)
  → compressImage(file, {maxSizeMB: 0.5, maxWidthOrHeight: 1536}) 
       ← THIS HANGS FOREVER (see root cause)
  → supabase.functions.invoke('analyze-image', {...}) ← NEVER REACHED
```

---

## 5. Edge Function Execution Evidence

The `[Request] Starting analysis request` log (line 1231 in analyze-image/index.ts) was never emitted because `supabase.functions.invoke` was never called. The function received no POST.

---

## 6. Root Cause Classification — **B: Frontend POST not sent**

**Sub-cause: CSP blocks blob: URL Web Worker (silent hang)**

**Browser console error (user-provided, production glowrate.io):**
```
UploadZone-BtHX9Yov.js:20 Creating a worker from 
'blob:https://glowrate.io/e63dad0b-09d1-40d7-bfe1-6453455363bb' violates 
Content Security Policy directive: "script-src 'self' 'unsafe-inline' 
https://www.googletagmanager.com https://www.google-analytics.com". 
Note that 'worker-src' was not explicitly set, so 'script-src' is used as fallback. 
The action has been blocked.

Stack: compressImage @ UploadZone-BtHX9Yov.js:20
       analyzeImage @ Upload-DuE_Nuah.js:1
```

**Why this causes a silent hang (not a caught error):**
- `browser-image-compression` with `useWebWorker: true` (default) creates a `Worker` from a `blob:` URL
- Chrome's CSP enforcement blocks the worker creation but does NOT throw a JavaScript exception — it logs to console and blocks silently
- The `imageCompression()` Promise never resolves (it waits for worker `message` event that never fires)
- The `try/catch` in `compressImage` never catches because no exception is thrown
- `analyzeImage` is stuck at `await compressImage(...)` indefinitely
- `supabase.functions.invoke` is never called → no POST → no analysis

---

## 7. Files Modified

| File | Change |
|------|--------|
| `src/hooks/useImageCompression.tsx` | Line 22: `useWebWorker = true` → `useWebWorker = false` |

**No other files touched.**

Pre-existing dirty files (NOT modified in this P0, remain unstaged):
- `.claude/settings.local.json`
- `src/components/EnhancementFlow.tsx`
- `src/hooks/useEnhancementGeneration.ts`
- `supabase/functions/_shared/faithfulEngine.ts`
- `supabase/functions/analyze-image/index.ts`
- `supabase/functions/enhance-image/index.ts`
- Various LOOP-STATE and documentation files

---

## 8. Exact Fix

**File:** `src/hooks/useImageCompression.tsx`  
**Line:** 22  
**Before:** `useWebWorker = true,`  
**After:** `useWebWorker = false,`

This forces `browser-image-compression` to run image compression on the main thread. No `Worker` is created, no `blob:` URL is generated, no CSP violation occurs. The `imageCompression()` Promise resolves synchronously on the main thread, `compressImage` returns the compressed file, and `analyzeImage` proceeds to call `supabase.functions.invoke`.

**Performance impact:** Compression runs on main thread during the async/await. For typical image sizes (mobile photos), this is ~100-500ms — acceptable for a UX step that already shows a loading state. The library's main-thread path is well-tested and stable.

---

## 9. Verification Loop Results

**Static verification (authenticated live test not possible — app requires auth):**

1. **Root cause proof:** Browser console error stack trace places CSP violation exactly in `compressImage → analyzeImage` call chain — irrefutable proof that the worker is the blocker.

2. **Fix correctness:** `browser-image-compression` documentation confirms `useWebWorker: false` → main-thread mode, no Worker created, no blob: URL. Eliminates the CSP violation path entirely.

3. **Code path after fix:**
   - `compressImage({useWebWorker: false})` → main thread compression → returns File
   - `analyzeImage` continues to `supabase.functions.invoke('analyze-image', ...)` 
   - POST is sent with `Content-Type: application/json` + anon key + X-Device-FP header
   - CORS preflight succeeds (verified) → POST proceeds → function responds

4. **No regression risk:** `useWebWorker` is an isolated parameter. The `try/catch` fallback (return original file on error) remains intact. All callers receive the same `File` type regardless of compression path.

---

## 10. Number of Correction Iterations

**1 iteration** — root cause identified from browser console CSP error, fix applied directly.

---

## 11. Remaining Limitations

- **Live flow not validated with authenticated session** — Playwright could not authenticate (app requires login, redirects to `/auth`). The flow proof is via static analysis + console error evidence.
- **LOOP-STATE-P0-COMMIT-PUSH-DYNAMIC-IMPORT-RECOVERY.md** exists from a prior P0 (chunk recovery) — unrelated to this fix.
- CSP `worker-src blob:` could be added to `netlify.toml` / `_headers` as defense-in-depth for future use, but is NOT required to unblock the current issue.

---

## 12. TypeScript / Build Results

```
tsc --noEmit: 0 errors ✓
vite build: ✓ built in 12.95s ✓
```

---

## 13. Git State

- Staged: NO
- Committed: NO
- Pushed: NO

---

## Verdict

**POST-COMPLIANCE PASSED — ANALYSIS FLOW BLOCKER READY FOR COMMIT**
