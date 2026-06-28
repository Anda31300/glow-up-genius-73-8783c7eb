# AUDIT — P0 Real Mobile Image Analysis Failure
## MASTER MISSION PROTOCOL — Phase A

**Date:** 2026-06-28  
**Scope:** READ-ONLY forensic audit. Zero code changes, zero commits.  
**Status:** STATE 4 — WAITING USER VALIDATION  
**Branch:** main  
**Commits under investigation:** `10252172`, `1d81ab36`, `bb0215ce`  

---

## TABLE OF CONTENTS

1. Document Ingestion Report  
2. Retrospective Audit of Previous Fixes  
3. Full Pipeline Map (19-step forensic trace)  
4. 35-Suspect Universe (with evidence, probability, file references)  
5. Top 10 Suspect Ranking  
6. Global 30→3  
7. Dedicated 30→3 per Top 3 Suspects  
8. Execution Ladder Proposal (suspects #4–#10 + backlog)  
9. Real Mobile Evidence Plan  
10. Files Forbidden / Files Likely Impacted  
11. Revert Policy  
12. Launch Readiness Assessment  
13. Business Risk  
14. Final Recommendation  

---

## 1. DOCUMENT INGESTION REPORT

| Document | Status | Key Directive |
|----------|--------|---------------|
| `Instructions3.txt` — PHASE A | READ ✓ | Execute exactly as written, produce ≥35 suspects, 30→3 global + per top 3 |
| `src/hooks/useImageCompression.tsx` | READ ✓ | 30s timeout added by `bb0215ce`, catch returns original file |
| `src/hooks/useImageAnalysis.ts` | READ ✓ (lines 99–210, 290–310, 555–650) | Full pipeline read |
| `src/pages/Upload.tsx` | READ ✓ (lines 53, 134, 337–375, 944–980) | Credits gate, Drawer, handleCategorySelect |
| `src/hooks/useCredits.tsx` | READ ✓ (lines 50–129) | effectiveCredits = null when data undefined |
| `src/hooks/useBackendStatus.ts` | READ ✓ | Defaults to true (not a blocker) |
| `public/sw.js` | READ ✓ | Pure pass-through, clears all caches on activate |
| `LOOP-STATE-P0-POSTCOMPLIANCE-REAL-MOBILE-ANALYSIS.md` | READ ✓ | Previous verdict: IMPLEMENTATION BLOCKED |
| `LOOP-STATE-P0-COMMIT-PUSH-MOBILE-ANALYSIS.md` | READ ✓ | Committed stale-cache hypothesis (disproven) |
| `MASTER_MISSION_PROTOCOL.md` | NOT RE-READ (protocol in memory) | Apply 30→3 methodology |

**Constraint confirmed:** do NOT conclude "stale cache self-resolving". Do NOT conclude "compression timeout fixed it". Do NOT claim fixed without real mobile evidence.

---

## 2. RETROSPECTIVE AUDIT OF PREVIOUS FIXES

### Commit `10252172` — `fix(p0): unblock image analysis request flow`
**Change:** `useWebWorker = true` → `useWebWorker = false` in `useImageCompression.tsx`  
**Rationale:** CSP on glowrate.io blocks `blob:` URL workers → `imageCompression()` hung forever  
**Assessment:** CORRECT and NECESSARY fix. Not the full picture.  
**Mobile outcome:** Still fails after this commit → mobile issue is NOT solely the CSP worker.

### Commit `1d81ab36` — `fix(p0): restore mobile image analysis flow`
**Change:** REPORT-ONLY. Zero source files modified.  
**Rationale:** Concluded "stale BFCache / 4h cache" → self-resolving  
**Assessment:** DISPROVED by user real-phone test. Report-only commit. No functional fix.  
**Mobile outcome:** User tested on real iPhone → analysis still fails.

### Commit `bb0215ce` — `fix(p0): prevent mobile compression hang before analysis`
**Change:** Wrapped `imageCompression()` in 30s `Promise.race` → catch returns original file  
**Rationale:** canvas.toBlob() can silently never fire callback on iOS Safari  
**Assessment:** Correct partial fix for `imageCompression()`. Does NOT address:
- `fetch('data:image/jpeg;base64,...')` at line 192 (no timeout)
- `FileReader.readAsDataURL()` at lines 203–210 (no error handler, no timeout)
- `credits ?? 0` false gate at Upload.tsx:340
- Auth session expiry on iOS Safari (ITP)

**Mobile outcome after all 3 commits:** STILL FAILS. Root cause unidentified.

### Summary
All 3 commits addressed the `imageCompression()` hang. None addressed the credits gate, the FileReader gap, or auth session issues. The real root cause persists.

---

## 3. FULL PIPELINE MAP — 19-STEP FORENSIC TRACE

```
STEP 1   User on iPhone navigates to /upload
         File: src/pages/Upload.tsx
         Risk: BFCache may restore stale React state

STEP 2   useCredits() runs React Query fetch for credits
         File: src/hooks/useCredits.tsx:55-61
         Key: enabled: !!user → if user=null, query NEVER RUNS → credits=null
         Key: effectiveCredits = data ? data.credits + optimisticOffset : null
         Risk: On network failure or auth failure → data=undefined → credits=null

STEP 3   Drawer button renders with disabled={creditsLoading}
         File: src/pages/Upload.tsx:951
         Key: creditsLoading = isLoading || isFetching
         Risk: If React Query is loading → button is disabled → user can't tap
         Risk: If React Query fails → isLoading=false, data=undefined → button ENABLES
               but credits=null → false gate will fire when category selected

STEP 4   User taps "Select category" button → setDrawerOpen(true)
         File: src/pages/Upload.tsx:950
         Risk: Drawer may not open if creditsLoading stuck
         Risk: Touch event may not fire if pointer-events blocked (z-index / overlay)

STEP 5   Drawer opens → CategorySelector renders inside DrawerContent
         File: src/pages/Upload.tsx:963-971
         Risk: Drawer focus trap may prevent interaction on some iOS versions

STEP 6   User taps a category → handleCategorySelect fires
         File: src/pages/Upload.tsx:337
         Risk: Event may not propagate from Drawer on mobile

STEP 7   CREDITS GATE — handleCategorySelect:340
         File: src/pages/Upload.tsx:340-356
         Code: const userCredits = credits ?? 0;
               if (!isAdmin && userCredits < requiredCredits) { toast.error(...); return; }
         CRITICAL GAP: credits ?? 0 — if credits is null (any failure above) → 0 < 1 → fires
         This gate has NO creditsLoading check.
         If credits=null → user gets "Not enough credits" → WRONG ERROR, analysis blocked.
         Auth failure is MASKED by this error (user sees credits error, not login prompt).

STEP 8   If credits gate passes → setStep('analyzing'), setDrawerOpen(false)
         File: src/pages/Upload.tsx:357-374

STEP 9   analyzeImage() called
         File: src/hooks/useImageAnalysis.ts:137

STEP 10  AUTH GATE — line 145
         if (!user) { toast.error('Veuillez vous connecter...'); setStep('category'); return; }
         NEVER REACHED if credits gate at Step 7 already fired.

STEP 11  SECOND CREDITS GATE — line 157 (SAFE)
         if (!creditsLoading && !isAdmin && credits !== null && credits < 1)
         This one is SAFE (has `credits !== null` guard). But never reached if Step 7 blocked.

STEP 12  fetch('data:image/jpeg;base64,...') — line 192
         blob = await fetch(`data:image/jpeg;base64,${base64Data}`).then(r => r.blob())
         Risk: Large data URL (12MP iPhone = ~5-8MB raw) may be slow or OOM on mobile
         No timeout on this fetch call.
         MIME hardcoded as 'image/jpeg' regardless of source.

STEP 13  compressImage() called — line 197
         FIXED by bb0215ce: 30s timeout + catch returns original file
         If timeout fires → original file returned → analysis proceeds with uncompressed file

STEP 14  FileReader.readAsDataURL(compressedFile) — lines 203-210
         CRITICAL GAP: Promise ONLY resolves (no reject, no onerror handler, no timeout)
         If reader.onerror fires (memory pressure, corrupt file) → promise never settles
         Inner try-catch at line 296 NEVER reached → outer catch at line 558 NEVER reached
         setAnalyzing(false) at line 648 NEVER called → UI stuck on "analyzing" forever

STEP 15  supabase.functions.invoke('analyze-image') — line 224
         Headers: { 'X-Device-FP': getDeviceFingerprint() }
         Has 120s invokeTimeout (line 246-247)
         Risk: getDeviceFingerprint() must not throw on iOS

STEP 16  Edge function analyze-image processes request
         Risk: CORS on mobile if headers differ
         Risk: Auth JWT missing in request on mobile

STEP 17  Response parsed — line 250-290
         If error response → inner catch → retry or outer catch

STEP 18  Result stored → setStep('result')
         File: src/hooks/useImageAnalysis.ts:546

STEP 19  User sees result page
         File: src/pages/Upload.tsx (result step)
```

**Critical gaps identified:**
- Step 7: `credits ?? 0` false gate — NO creditsLoading check
- Step 14: FileReader — NO error handler, NO timeout
- Step 12: `fetch(dataUrl)` — NO timeout
- Step 10: Auth gate masked by Step 7

---

## 4. THIRTY-FIVE SUSPECT UNIVERSE

### S01 — `credits ?? 0` false gate blocks analysis before it starts
**File:** `src/pages/Upload.tsx:340`  
**Probability:** 45%  
**Evidence FOR:**
- Code proven: `const userCredits = credits ?? 0` with no creditsLoading guard
- `effectiveCredits = data ? data.credits + optimisticOffset : null` — null on ANY query failure
- Mobile networks are less reliable → React Query credits fetch more likely to fail
- iOS Safari ITP may clear Supabase localStorage session → user = null → React Query disabled → credits = null immediately
- Gate fires "Not enough credits" even when user has credits — wrong error message masks the real cause
- Desktop works: stable network → credits load → gate passes

**Evidence AGAINST:**
- If network were the only issue, it would fail intermittently on desktop too  
- Needs confirmation that credits fetch actually fails on mobile

**Files to inspect:** `src/pages/Upload.tsx:337-356`, `src/hooks/useCredits.tsx:50-129`  
**Proof method:** Open iPhone Safari → App → open DevTools remotely → check Network tab for credits fetch request  
**Real mobile evidence required:** YES — need to confirm whether credits fetch fails or returns null  
**Impact if root cause:** HIGH — blocks all analysis silently with wrong error

---

### S02 — FileReader has no error handler and no timeout
**File:** `src/hooks/useImageAnalysis.ts:203-210`  
**Probability:** 30%  
**Evidence FOR:**
- Code proven: `new Promise<string>((resolve) => { reader.onloadend = () => resolve(...) })` — no reject, no onerror
- If `reader.onerror` fires (mobile memory pressure, corrupt compressed file), promise never settles
- Inner try-catch at line 296 and outer catch at line 558 are never reached
- `setAnalyzing(false)` at line 648 never called → UI permanently stuck on "analyzing" spinner
- Mobile has more memory pressure than desktop → FileReader failure more likely on mobile
- `bb0215ce` fixed compression timeout but did NOT fix this subsequent gap

**Evidence AGAINST:**
- FileReader is well-supported on iOS Safari  
- If compression succeeds and returns a valid file, FileReader is unlikely to fail  
- If compression timeout fires (30s) and returns original (potentially 8MB raw), FileReader on 8MB file is the actual risk

**Files to inspect:** `src/hooks/useImageAnalysis.ts:203-210`  
**Proof method:** If user reports "analyzing spinner never stops" → likely this or Step 12  
**Real mobile evidence required:** YES — need Console to see if any error fires  
**Impact if root cause:** HIGH — permanent spinner with no recovery path, requires page reload

---

### S03 — Auth session expired on iOS Safari (ITP clears localStorage)
**File:** `src/hooks/useImageAnalysis.ts:145`, `src/hooks/useCredits.tsx:58`  
**Probability:** 25%  
**Evidence FOR:**
- iOS Safari ITP (Intelligent Tracking Prevention) deletes site data including localStorage after 7 days of inactivity
- Supabase stores auth session in localStorage by default
- If session cleared → `user = null` → `useCredits` query disabled (`enabled: !!user`) → `credits = null`
- Credits gate at Step 7 then fires "Not enough credits" (WRONG ERROR — masks auth failure)
- User confused: thinks no credits, doesn't know to re-login
- Auth gate at Step 10 (`useImageAnalysis.ts:145`) would catch it correctly — but is never reached due to credits gate at Step 7

**Evidence AGAINST:**
- User would have had to leave the site for 7+ days for ITP to clear session  
- Supabase may also use cookies as fallback  
- If session had truly expired, user would likely not even reach /upload (redirect to auth)

**Files to inspect:** `src/hooks/useCredits.tsx:58` (`enabled: !!user`), iOS Safari localStorage (via DevTools)  
**Proof method:** Check if `supabase.auth.getSession()` returns null on iPhone  
**Real mobile evidence required:** YES  
**Impact if root cause:** HIGH — user can never analyze because wrong error is shown

---

### S04 — React Query credits fetch hangs (no timeout) → button permanently disabled
**File:** `src/hooks/useCredits.tsx:55-61`, `src/pages/Upload.tsx:951`  
**Probability:** 15%  
**Evidence FOR:**
- React Query has no custom timeout — uses browser fetch timeout (can be very long)
- If Supabase credits endpoint is slow on mobile (cellular latency) → `isLoading = true` for many seconds
- Button `disabled={creditsLoading}` → user taps button → nothing happens → "button is broken"
- React Query retries 3 times with exponential backoff (default): 1s + 2s + 4s = 7s minimum before failing
- During retries: `isLoading = true`, button disabled → user experiences as "nothing happens"

**Evidence AGAINST:**
- After 3 retries, React Query sets isLoading=false → button enables (but then S01 may fire)
- 7s delay is short — user likely would wait
- Desktop also has this delay but succeeds → network the difference

**Files to inspect:** `src/hooks/useCredits.tsx:55-61`  
**Proof method:** Time how long the button stays disabled on mobile  
**Real mobile evidence required:** YES  
**Impact if root cause:** MEDIUM — blocked temporarily, clears after 7s but then S01 fires

---

### S05 — `fetch('data:image/jpeg;base64,...')` slow/fails on iOS (no timeout)
**File:** `src/hooks/useImageAnalysis.ts:192`  
**Probability:** 12%  
**Evidence FOR:**
- iPhone 12MP photo raw base64 can be 6-10MB string → large in-memory data URL
- `fetch('data:...')` creates a Blob from memory → potential OOM on mobile
- No timeout on this fetch
- If this throws → inner catch at 296 → retry → but if it always throws (OOM) → max retries → outer catch

**Evidence AGAINST:**
- `fetch` with data: URL is synchronous-ish, very fast even for large strings
- OOM from a 10MB blob is unlikely on modern iPhones (≥2GB RAM)
- If compression succeeds (returns file ≤512KB), the original blob is already in memory from this step

**Files to inspect:** `src/hooks/useImageAnalysis.ts:192`  
**Proof method:** Check Console for OOM or network errors at this step  
**Real mobile evidence required:** PARTIAL (network tab + console)  
**Impact if root cause:** MEDIUM — would be caught by retry mechanism

---

### S06 — Double compression: UploadZone + useImageAnalysis creates OOM
**File:** `src/components/UploadZone.tsx`, `src/hooks/useImageAnalysis.ts:197`  
**Probability:** 8%  
**Evidence FOR:**
- UploadZone compresses to max 2MB/1920px if `file.size > 1024*1024`  
- useImageAnalysis then compresses AGAIN to 0.5MB/1536px  
- Two sequential in-memory compressions → peak memory = original + compressed1 + compressed2
- On older iPhones this could approach memory limit  

**Evidence AGAINST:**
- bb0215ce's timeout catches any hang in the second compression step  
- If timeout fires → fallback to original → FileReader reads it (but S02 may then apply)

**Files to inspect:** `src/components/UploadZone.tsx`, `src/hooks/useImageAnalysis.ts:197`  
**Proof method:** Network tab — does POST reach analyze-image? If not, OOM may be culprit  
**Real mobile evidence required:** YES  
**Impact if root cause:** MEDIUM — would now be caught by compression timeout

---

### S07 — Supabase Realtime subscription fails → credits never load
**File:** `src/hooks/useCredits.tsx:73-97`  
**Probability:** 8%  
**Evidence FOR:**
- useCredits subscribes to postgres_changes on profiles table
- If mobile network blocks WebSocket (some cellular networks, VPNs, corporate proxies) → subscription fails
- This could delay or prevent credits from loading on subscribe()
- BUT the initial credits fetch (useQuery) is separate from realtime subscription

**Evidence AGAINST:**
- The initial React Query fetch doesn't depend on Supabase Realtime
- Subscription failure should not block the initial query response
- `supabase.removeChannel(channel)` on unmount is safe

**Files to inspect:** `src/hooks/useCredits.tsx:73-97`  
**Proof method:** Check if Supabase WebSocket connects on mobile  
**Real mobile evidence required:** YES  
**Impact if root cause:** LOW — initial fetch still runs independently

---

### S08 — Invisible z-index / overlay blocks Drawer tap
**File:** `src/pages/Upload.tsx:944-973`  
**Probability:** 6%  
**Evidence FOR:**
- Mobile viewport has different stacking contexts than desktop
- CSS z-index issues are mobile-specific if some element sits above the Drawer button
- Radix UI Drawer uses a portal — z-index issues can occur

**Evidence AGAINST:**
- This would be consistent every time, and user would likely notice the tap is entirely dead
- More likely to be visible as "button doesn't respond at all" rather than "analysis fails"

**Files to inspect:** `src/pages/Upload.tsx:944-973`, CSS stacking contexts  
**Proof method:** Try tapping with DevTools open — does any touch event fire?  
**Real mobile evidence required:** YES  
**Impact if root cause:** HIGH if true — blocks analysis entirely

---

### S09 — Compression timeout fires → returns original large file → FileReader OOM
**File:** `src/hooks/useImageCompression.tsx:31-45`, `src/hooks/useImageAnalysis.ts:203-210`  
**Probability:** 10%  
**Evidence FOR:**
- bb0215ce: 30s timeout → catch returns original file (potentially 8MB raw)
- `compressedFile` is then passed to FileReader.readAsDataURL() — but 8MB file → 10MB+ base64 string
- FileReader on 10MB file on mobile with memory pressure may fail (S02)
- Even if FileReader succeeds, `compressedBase64` is now 10MB → invoking analyze-image with 10MB payload

**Evidence AGAINST:**
- UploadZone already compressed to ≤2MB before reaching useImageAnalysis
- So original file passed as fallback is at most 2MB, not 8MB raw iPhone photo
- 2MB file → 2.7MB base64 string → feasible on modern iPhone

**Files to inspect:** `src/hooks/useImageCompression.tsx:54-57` (return file), `src/hooks/useImageAnalysis.ts:197-209`  
**Proof method:** Check payload size in Network tab for analyze-image POST  
**Real mobile evidence required:** YES  
**Impact if root cause:** MEDIUM — could trigger FileReader hang (S02)

---

### S10 — POST sent but auth JWT missing/invalid on mobile
**File:** `src/hooks/useImageAnalysis.ts:224-244`  
**Probability:** 8%  
**Evidence FOR:**
- Supabase client attaches auth header from session in localStorage
- If iOS ITP cleared localStorage mid-session → JWT expired → 401 response from analyze-image
- Mobile may have different cookie/header handling than desktop

**Evidence AGAINST:**
- Supabase client refreshes tokens automatically before they expire
- 401 would be caught by outer catch at line 620-632 → "Session expirée" toast
- Desktop works → JWT handling works in the Supabase client for that browser

**Files to inspect:** `src/hooks/useImageAnalysis.ts:224`, `src/integrations/supabase/client.ts`  
**Proof method:** Check Network tab — does POST have Authorization: Bearer <token> header?  
**Real mobile evidence required:** YES  
**Impact if root cause:** MEDIUM — caught by error handler, user sees "Session expirée" toast

---

### S11 — BFCache restores stale state after page navigation
**File:** `public/sw.js`, `src/main.tsx:167-219`, browser cache  
**Probability:** 5%  
**Evidence FOR:**
- iOS Safari BFCache can restore stale JS state when navigating back to /upload
- React state (imageData, category, step) may be in wrong state

**Evidence AGAINST:**
- SW purges all caches on activate → chunks not cached
- bb0215ce was deployed → if BFCache was the issue, 10252172 would have needed to expire first
- This was the original hypothesis (1d81ab36) — disproved by user real-phone test after cache should have expired

**Files to inspect:** `public/sw.js`, `src/main.tsx:167-219`  
**Proof method:** Navigate fresh to /upload (not from back button) → test again  
**Real mobile evidence required:** YES  
**Impact if root cause:** MEDIUM — clearing site data should fix it

---

### S12 — CORS headers differ for mobile user agent
**File:** `supabase/functions/analyze-image/index.ts` (CORS headers)  
**Probability:** 4%  
**Evidence FOR:**
- Mobile may send different Origin or User-Agent headers
- Edge function CORS handling may vary

**Evidence AGAINST:**
- CORS is enforced by browser, not by user agent sniffing — same domain = same origin
- glowrate.io → glowrate.io/functions/v1/analyze-image is same domain? Actually Supabase functions are on a different subdomain → CORS IS needed
- But desktop works with same CORS headers → CORS not the differentiator

**Files to inspect:** `supabase/functions/analyze-image/index.ts` (first ~30 lines, CORS section)  
**Proof method:** Check Network tab for OPTIONS preflight  
**Real mobile evidence required:** YES  
**Impact if root cause:** HIGH if true — all requests fail on mobile

---

### S13 — browser-image-compression main-thread still hangs despite useWebWorker=false
**File:** `src/hooks/useImageCompression.tsx`  
**Probability:** 3% (mitigated by bb0215ce)  
**Evidence FOR:** Main-thread canvas operations can still block on slow mobile CPUs  
**Evidence AGAINST:** bb0215ce's 30s timeout now catches this — catch returns original file  
**Proof method:** Check if COMPRESSION_TIMEOUT error appears in Console  
**Real mobile evidence required:** YES  

---

### S14 — canvas.toBlob() returns null (not just never fires)
**File:** `src/hooks/useImageCompression.tsx` (browser-image-compression internals)  
**Probability:** 2% (mitigated by bb0215ce)  
**Evidence FOR:** Some iOS Safari versions return null from canvas.toBlob() for unsupported formats  
**Evidence AGAINST:** Fallback in bb0215ce: timeout → catch → return original file  
**Proof method:** Would manifest as COMPRESSION_TIMEOUT in Console  

---

### S15 — File object from iOS camera has unexpected MIME/name/size
**File:** `src/hooks/useCamera.tsx`, `src/hooks/useImageAnalysis.ts:198`  
**Probability:** 3%  
**Evidence FOR:** Camera path creates File with `type: 'image/jpeg'` but some iOS versions may use different types  
**Evidence AGAINST:** iOS always uses JPEG for camera captures via getUserMedia  
**Proof method:** Log file.type and file.size in useImageAnalysis  

---

### S16 — HEIC/HEIF not converted in this code path
**File:** `src/hooks/useImageAnalysis.ts:192`  
**Probability:** 2%  
**Evidence FOR:** useImageAnalysis hardcodes `data:image/jpeg;base64,...` — if imageData is HEIC base64, this creates wrong MIME  
**Evidence AGAINST:** iOS Safari 11.3+ auto-converts HEIC→JPEG before handing file to web app; confirmed in prior audit  
**Proof method:** Check file.type on incoming file object  

---

### S17 — Image too large triggers memory/canvas limit
**File:** `src/hooks/useImageCompression.tsx`, `src/hooks/useImageAnalysis.ts:197`  
**Probability:** 4%  
**Evidence FOR:** Older iPhones (SE, XR) may hit canvas size limits at 12MP  
**Evidence AGAINST:** UploadZone already compresses to ≤2MB before reaching analysis  
**Proof method:** Check if compression succeeds in Console  

---

### S18 — Orientation/EXIF processing crashes silently
**File:** `src/hooks/useImageCompression.tsx` (browser-image-compression handles EXIF internally)  
**Probability:** 2%  
**Evidence FOR:** Some EXIF rotation edge cases crash canvas operations  
**Evidence AGAINST:** browser-image-compression handles EXIF; useWebWorker=false means same-thread crash would throw and be caught  
**Proof method:** Test with different photo orientations  

---

### S19 — Data URL base64 too large for memory on mobile
**File:** `src/hooks/useImageAnalysis.ts:191`  
**Probability:** 3%  
**Evidence FOR:** imageData stored in React state as full base64 string; 12MP = ~10-15MB base64  
**Evidence AGAINST:** UploadZone compresses on upload; camera uses low-res frame; imageData in state should be ≤4MB  
**Proof method:** Log imageData.length on mobile  

---

### S20 — Supabase invoke never reached because frontend promise never resolves
**File:** `src/hooks/useImageAnalysis.ts:203-210` (FileReader)  
**Probability:** See S02 — same root cause  
**Notes:** Duplicate of S02 classification — if FileReader never settles, invoke is never called

---

### S21 — POST sent but mobile CORS/network fails
**File:** Network layer, `supabase/functions/analyze-image/index.ts`  
**Probability:** 3%  
**Evidence FOR:** Cellular networks may have more restrictive CORS caching or proxy interference  
**Evidence AGAINST:** CORS preflight passes on desktop and should be browser-level (not UA-dependent)  
**Proof method:** Check Network tab for OPTIONS and POST responses  

---

### S22 — POST sent but auth header missing on mobile
**File:** `src/hooks/useImageAnalysis.ts:224`, `src/integrations/supabase/client.ts`  
**Probability:** See S10 — same root cause  
**Notes:** Duplicate of S10 — auth header missing = session missing  

---

### S23 — POST sent but function rejects payload shape
**File:** `supabase/functions/analyze-image/index.ts` (payload parsing)  
**Probability:** 2%  
**Evidence FOR:** If imageBase64 is malformed or too large → function returns 422  
**Evidence AGAINST:** Desktop works with same payload structure  
**Proof method:** Check analyze-image function logs in Supabase dashboard  

---

### S24 — Function returns error but mobile UI swallows it
**File:** `src/hooks/useImageAnalysis.ts:558-643` (error handling)  
**Probability:** 2%  
**Evidence FOR:** Some toast libraries may not display on mobile if z-index is wrong  
**Evidence AGAINST:** Error handling at line 558 always calls setStep('category') even if toast fails  
**Proof method:** Check if step returns to 'category' after analysis fails  

---

### S25 — Loading state never resets in catch/finally
**File:** `src/hooks/useImageAnalysis.ts:646-649`  
**Probability:** 2%  
**Evidence FOR:** `finally { setAnalyzing(false) }` at line 648 — only reached if promise settles  
**Evidence AGAINST:** This is a consequence of S02 (FileReader hang), not an independent root cause  
**Notes:** Actually the same as S02 — finally is never reached if FileReader hangs

---

### S26 — PWA/service worker stale asset issue
**File:** `public/sw.js`  
**Probability:** 1%  
**Evidence FOR:** PWA installed on home screen may cache old JS  
**Evidence AGAINST:** SW v15.13 explicitly clears all caches on activate; confirmed in previous audit  
**Proof method:** Check SW version in Console  

---

### S27 — BFCache restores stale state after reload
**Probability:** 3% (see S11 — same mechanism)  
**Evidence AGAINST:** Disproved by user real-phone test after 4h cache expiry should have passed  

---

### S28 — Chunk recovery reloads but state remains broken
**File:** `src/main.tsx:167-219`  
**Probability:** 2%  
**Evidence FOR:** ChunkLoadError triggers reload → but React state reset may leave flow in wrong state  
**Evidence AGAINST:** After reload, user must start fresh → state is clean  
**Proof method:** Check sessionStorage for chunk recovery loop guard  

---

### S29 — Sentry/third-party CSP worker errors are noise, not root cause
**Probability:** 0% as root cause  
**Notes:** Confirmed in previous audit — Sentry Replay uses blob: workers for session recording, not in our code path. These errors are noise.

---

### S30 — Mobile Safari Private Mode / storage limitation
**File:** `src/integrations/supabase/client.ts`  
**Probability:** 3%  
**Evidence FOR:** Safari Private Mode disables localStorage → Supabase can't persist auth → user appears logged in but session is ephemeral  
**Evidence AGAINST:** User likely uses normal mode; if Private Mode, they would also fail to reach /upload (redirect to auth)  
**Proof method:** Check if localStorage is available  

---

### S31 — Mobile browser blocks camera/file permission
**File:** `src/hooks/useCamera.tsx`, `src/components/UploadZone.tsx`  
**Probability:** 2%  
**Evidence FOR:** If user denies file picker permission, no image is selected  
**Evidence AGAINST:** User reports "analysis fails" not "no image selected" → file was successfully picked  
**Proof method:** User reports they can see their image before analysis  

---

### S32 — Production headers/CSP differ on mobile route/chunk
**File:** `netlify.toml` or CDN configuration  
**Probability:** 3%  
**Evidence FOR:** Some CDNs send different CSP headers to mobile user agents  
**Evidence AGAINST:** CSP is path-based, not UA-based in standard configurations  
**Proof method:** Check Response headers for the page on mobile Network tab  

---

### S33 — Event listener is desktop-only (pointer vs touch)
**File:** `src/pages/Upload.tsx` (Drawer button), CategorySelector  
**Probability:** 2%  
**Evidence FOR:** If `onClick` not registered for touch events on some components  
**Evidence AGAINST:** React normalizes touch/mouse events; Radix UI Drawer handles mobile gestures  
**Proof method:** Check if button fires any event in mobile Console  

---

### S34 — Drawer/modal focus trap prevents final action
**File:** `src/pages/Upload.tsx:963-971` (DrawerContent)  
**Probability:** 3%  
**Evidence FOR:** Radix UI Drawer sets focus trap → CategorySelector elements inside may be focus-trapped differently on iOS  
**Evidence AGAINST:** CategorySelector renders inside DrawerContent which is designed for mobile use  
**Proof method:** Check if category tap fires handleCategorySelect event  

---

### S35 — Network fails only on cellular/slow mobile connection
**File:** Network layer  
**Probability:** 5%  
**Evidence FOR:** Supabase function cold start + slow 4G → 120s timeout before it expires → but analysis hangs for 2 minutes  
**Evidence AGAINST:** 120s timeout would eventually fire → outer catch → "Analyse trop longue" toast  
**Proof method:** Test on WiFi vs cellular  

---

## 5. TOP 10 SUSPECT RANKING

| Rank | Suspect | Probability | Why Likely | Why Not Proven | Required Evidence | Risk if Fixed Incorrectly |
|------|---------|-------------|------------|----------------|-------------------|--------------------------|
| 1 | `credits ?? 0` false gate (S01) | 45% | Proven code bug. Mobile network failures → credits=null → wrong error. Masks auth failure. Desktop more reliable → passes. | Need to confirm credits fetch actually fails on mobile | Network tab: does credits fetch return 200 with data? | LOW — fix can only improve safety |
| 2 | FileReader no error/timeout (S02) | 30% | Proven code gap. No recover path exists. Mobile memory pressure + bb0215ce returning 2MB original = risk. bb0215ce did NOT fix this. | Need to confirm user sees perpetual spinner not a toast error | Console: any error? Does step eventually reset? | LOW — adding error handler is pure improvement |
| 3 | Auth session expired, masked by S01 (S03) | 25% | iOS Safari ITP clears localStorage. Session expiry = user=null = credits=null = wrong error at S01. User sees "no credits" not "please login". | Need to confirm session is missing on mobile | localStorage.getItem('supabase.auth.token') in Console | LOW — if session valid, fix has no effect |
| 4 | Credits fetch hangs → button disabled (S04) | 15% | React Query retries 3x → 7s delay → button disabled during retries. Mobile latency amplifies this. | Partial: resolves after 7s (then S01 fires) | Time how long button stays disabled | LOW |
| 5 | fetch(dataUrl) slow/OOM (S05) | 12% | iPhone 12MP → large data URL. No timeout. But UploadZone pre-compresses. | Need to confirm UploadZone compresses before analysis | Check imageData size in state | LOW — fetch on data: URL rarely fails |
| 6 | Compression timeout → large original → FileReader stress (S09) | 10% | If bb0215ce timeout fires → 2MB original → FileReader reads it → combined S02 risk | Need COMPRESSION_TIMEOUT in Console | Console for COMPRESSION_TIMEOUT error | LOW |
| 7 | Network fails on cellular (S35) | 5% | Slow 4G + cold start → analysis times out after 120s | Would show toast "Analyse trop longue" | Test on WiFi then cellular | LOW |
| 8 | BFCache state (S11/S27) | 4% | iOS BFCache can restore stale state | Disproved by original hypothesis failure | Navigate fresh to /upload | LOW |
| 9 | z-index / overlay blocks tap (S08) | 6% | Desktop-mobile z-index differences | Would be consistent and total | Touch event fires in Console? | LOW — read-only investigation |
| 10 | Auth JWT missing in POST (S10) | 8% | iOS ITP may clear session mid-usage | Would show 401 → "Session expirée" toast | Network tab: Authorization header present? | LOW |

**Selected TOP 3: S01 (credits false gate), S02 (FileReader gap), S03 (auth session + masking)**

---

## 6. GLOBAL 30→3

*Simulating 30 execution plans and returning the 3 strongest.*

### Plan A — Most Surgical: Fix the `credits ?? 0` false gate

**Scope:** Single line change in `Upload.tsx:340` — change `credits ?? 0` to a safe check that respects loading state and null state.

**Files touched:** `src/pages/Upload.tsx` (1 line or small block)

**Expected impact:**
- If S01 is the root cause → analysis starts working immediately on mobile
- If S03 is root cause → user now sees a meaningful error (credits=null when user=null = "please check connection or log in")
- Does not break desktop at all

**Risk:** Extremely low. Makes the gate safer, never less safe.

**Validation method:**
1. `tsc --noEmit` zero errors
2. Desktop: upload image → select category → analysis must start
3. Desktop: with zero credits → "insufficient credits" must still fire correctly
4. Mobile (real iPhone): upload image → select category → analysis must start

**Revert strategy:** Single-line revert. Zero risk.

**Score:** Impact 9/10 | Risk 1/10 | Maintainability 10/10 | Effort-Value 10/10

---

### Plan B — Most Robust: Fix both S01 + S02 + Add UX safety

**Scope:** Fix credits gate (Plan A) + add FileReader error handler + timeout

**Files touched:**
- `src/pages/Upload.tsx` (~3 lines)
- `src/hooks/useImageAnalysis.ts` (~10 lines around 203-210)

**Expected impact:**
- Covers two independent code gaps proven by static analysis
- If either S01 or S02 is root cause → fixed
- UX: users see meaningful errors instead of perpetual spinner

**Risk:** Low. Both fixes are additive safety guards with no destructive logic.

**Validation:**
1. `tsc --noEmit` zero errors
2. Desktop full flow
3. Desktop with zero credits → correct error still fires
4. Mobile (real iPhone)

**Revert strategy:** Revert 2 small, isolated changes. Low coupling.

**Score:** Impact 9.5/10 | Risk 1.5/10 | Maintainability 9/10 | Effort-Value 9/10

---

### Plan C — Best Long-Term Guardrail: Mobile diagnostics + all gaps closed

**Scope:** Fix S01 + S02 + add production-safe logging to identify which step fails on mobile

**Files touched:**
- `src/pages/Upload.tsx` (~3 lines)
- `src/hooks/useImageAnalysis.ts` (~20 lines)

**Expected impact:**
- Every gap confirmed by static analysis is addressed
- Future mobile failures will have console evidence to diagnose
- Enables future sessions to debug without needing iPhone remote debugging

**Risk:** Low-medium. Additional console.log lines are safe. Main risk is diagnostic verbosity.

**Validation:**
1. `tsc --noEmit` zero errors
2. Full desktop flow
3. Mobile with diagnostic evidence captured

**Revert strategy:** Remove added log lines. Credit gate revert is 1 line.

**Score:** Impact 9/10 | Risk 2/10 | Maintainability 8/10 | Effort-Value 8/10

---

## 7. DEDICATED 30→3 PER TOP 3 SUSPECTS

---

### Suspect #1 — `credits ?? 0` false gate (S01)

*Root deficiency: `handleCategorySelect` uses `credits ?? 0` without checking if the credits query has failed or is still running. If credits are null (network failure, auth failure, or session missing), gate fires a false "insufficient credits" error.*

---

#### Fix Candidate 1A — Guard with creditsLoading check before gate

**Description:** Before the credits gate, check if credits are still loading OR if credits are null-due-to-failure. If loading → wait (do nothing, or show loading state). If null after loading completed → treat as network error, not zero credits.

**Why this is strongest:**  
- Minimal change (2-3 lines)
- Exactly mirrors the SAFE gate pattern already in `useImageAnalysis.ts:157`: `if (!creditsLoading && !isAdmin && credits !== null && credits < 1)`
- Makes both gates consistent

**Exact files likely touched:** `src/pages/Upload.tsx:337-356`

**Expected code strategy:**
```typescript
// BEFORE (bug):
const userCredits = credits ?? 0;
if (!isAdmin && userCredits < requiredCredits) { ... }

// AFTER (fix):
if (creditsLoading) return; // still loading — wait
if (!isAdmin && credits === null) {
  toast.error('Connexion requise ou crédits non chargés. Réessayez.');
  return;
}
const userCredits = credits ?? 0;
if (!isAdmin && userCredits < requiredCredits) { ... }
```

**Verification required:**
1. `tsc --noEmit` — 0 errors
2. Desktop: user with 0 credits → "insufficient credits" toast fires correctly
3. Desktop: user with ≥1 credits → analysis starts
4. Desktop: Simulate credits=null (DevTools, block credits fetch) → new error fires, not "insufficient credits"
5. Real iPhone: upload → select category → confirm analysis starts

**Revert policy:** Single hunk, easy revert: `git revert` or undo the 3-line block.

**Risks:**
- Very low. Making the gate stricter (only fires when credits are confirmed loaded) never harms users with real zero credits.
- Edge case: if creditsLoading stays true forever (React Query hangs) → handler returns early → button effectively inoperative. But this is acceptable UX (loading spinner is already showing on button).

**Score:** Impact 9/10 | Risk 1/10 | Maintainability 10/10 | Effort-Value 10/10

---

#### Fix Candidate 1B — Change `credits ?? 0` to `credits ?? null` with explicit null check

**Description:** Keep the null-coalescing but make the failure case explicit and safe. If credits is null → show a "network issue" message rather than "insufficient credits".

**Why this is second:**
- Simple pattern change but creates a separate message for null vs zero credits
- More informative to user but slightly more code

**Exact files touched:** `src/pages/Upload.tsx:340-356`

**Expected code strategy:**
```typescript
if (credits === null && !creditsLoading) {
  toast.error('Impossible de charger vos crédits. Vérifiez votre connexion.', {
    action: { label: 'Réessayer', onClick: () => window.location.reload() }
  });
  return;
}
const userCredits = credits ?? 0;
if (!isAdmin && userCredits < requiredCredits) { ... }
```

**Verification required:** Same as 1A + test with Network tab: block credits fetch → verify correct message.

**Revert policy:** Small block revert, easy.

**Risks:** Low. May display a refresh prompt when Supabase is simply slow.

**Score:** Impact 8/10 | Risk 1.5/10 | Maintainability 9/10 | Effort-Value 9/10

---

#### Fix Candidate 1C — Disable handleCategorySelect entirely when credits not loaded

**Description:** Prevent `handleCategorySelect` from running at all if credits are in an uncertain state. Instead of showing an error, show a loading state while waiting.

**Why this is third:**
- More defensive but changes UX flow slightly
- If credits never load (React Query failure), Drawer selection returns nothing → confusing UX

**Exact files touched:** `src/pages/Upload.tsx:337-356`

**Expected code strategy:**
```typescript
const handleCategorySelect = async (cat, subCat, derivs, weights) => {
  if (creditsLoading || credits === null) {
    toast.info('Chargement en cours, veuillez patienter...');
    return;
  }
  // rest unchanged
};
```

**Verification required:** Same as 1A.

**Revert policy:** Easy.

**Risks:** Medium. If credits never load (Supabase down), user can never proceed. Better to show an explicit error.

**Score:** Impact 7/10 | Risk 2/10 | Maintainability 8/10 | Effort-Value 7/10

---

### Suspect #2 — FileReader has no error handler and no timeout (S02)

*Root deficiency: `useImageAnalysis.ts:203-210` uses `new Promise<string>(resolve => { reader.onloadend = () => resolve(...) })` with no `reader.onerror` handler and no timeout. If FileReader fails, promise never settles — entire analysis hangs forever with no recovery.*

---

#### Fix Candidate 2A — Add onerror handler + reject + 15s timeout

**Description:** Wrap the FileReader promise with a `reject` callback on `reader.onerror` and a 15-second `Promise.race` timeout. If either fires → inner catch at line 296 handles it → retry → eventually outer catch → error toast + step reset.

**Why this is strongest:**
- Closest fix to the actual gap
- 15s is generous for FileReader on a 2MB file (should complete in <500ms)
- Mirrors the existing `invokeTimeout` pattern already in the file

**Exact files likely touched:** `src/hooks/useImageAnalysis.ts:203-210`

**Expected code strategy:**
```typescript
const fileReaderTimeout = new Promise<never>((_, reject) =>
  setTimeout(() => reject(new Error('FILEREADER_TIMEOUT')), 15000)
);
const compressedBase64 = await Promise.race([
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = () => reject(new Error('FILEREADER_ERROR'));
    reader.readAsDataURL(compressedFile);
  }),
  fileReaderTimeout,
]);
```

**Verification required:**
1. `tsc --noEmit` — 0 errors
2. Desktop: full analysis flow works (FileReader succeeds normally)
3. Desktop: Simulate FileReader failure (mock reader.onerror) → inner catch fires → retry or outer catch error
4. Real iPhone: upload → analysis flow reaches POST

**Revert policy:** Restore original 8-line block. Zero coupling to other code.

**Risks:** Very low. If FileReader fails, existing error path at line 296 handles it gracefully (retry + outer toast).

**Score:** Impact 8/10 | Risk 1/10 | Maintainability 10/10 | Effort-Value 10/10

---

#### Fix Candidate 2B — Convert FileReader to async file.arrayBuffer() + btoa()

**Description:** Replace FileReader entirely with the modern `file.arrayBuffer()` API which returns a proper Promise with native error handling. Available on iOS Safari 15+ (2021).

**Why this is second:**
- More modern, no need for FileReader event listener pattern
- `arrayBuffer()` is a real Promise → rejects naturally → caught by inner try-catch
- But: btoa() on binary is complex; need Uint8Array + base64 encoding

**Exact files touched:** `src/hooks/useImageAnalysis.ts:203-210`

**Expected code strategy:**
```typescript
const arrayBuffer = await compressedFile.arrayBuffer();
const uint8Array = new Uint8Array(arrayBuffer);
const binary = uint8Array.reduce((acc, byte) => acc + String.fromCharCode(byte), '');
const compressedBase64 = btoa(binary);
```

**Verification required:** Same as 2A + ensure base64 output is identical to FileReader output.

**Revert policy:** Restore original 8 lines. Easy.

**Risks:** Medium. `btoa(binary)` can fail on large files (call stack overflow) — need chunked btoa or TextDecoder for large files. Less safe than 2A for very large original-file fallbacks.

**Score:** Impact 7/10 | Risk 3/10 | Maintainability 8/10 | Effort-Value 7/10

---

#### Fix Candidate 2C — Add abort controller + error boundary around FileReader

**Description:** Use AbortController to cancel the FileReader on timeout + wrap in a local try/catch. More defensive but more complex.

**Why this is third:**
- FileReader doesn't support AbortController natively
- Achieves same result as 2A but with more code
- 2A is strictly simpler and equally effective

**Exact files touched:** `src/hooks/useImageAnalysis.ts:203-210`

**Expected code strategy:** Same pattern as 2A but with explicit cleanup.

**Revert policy:** Easy.

**Risks:** Low but more code surface than 2A.

**Score:** Impact 7/10 | Risk 1.5/10 | Maintainability 7/10 | Effort-Value 7/10

---

### Suspect #3 — Auth session expired on iOS Safari, masked by credits false gate (S03)

*Root deficiency: If Supabase localStorage session is cleared (iOS ITP) → `user = null` → `useCredits` query disabled → `credits = null` → credits false gate at Step 7 fires "insufficient credits" error. The real auth failure is completely masked. Auth gate in `useImageAnalysis.ts:145` is never reached.*

*Note: This is a combined S01+S03 issue. S01's fix (1A) already prevents the masking. What remains is: does the user actually get a useful error when session is expired?*

---

#### Fix Candidate 3A — Add explicit auth check BEFORE credits gate in handleCategorySelect

**Description:** Add `if (!user) { toast.error('Session expirée...'); navigate('/auth'); return; }` as the FIRST check in `handleCategorySelect`, before the credits gate. This mirrors the correct check order in `analyzeImage`.

**Why this is strongest:**
- Prevents auth failure from being masked by credits error
- Mirrors the existing auth check pattern at `useImageAnalysis.ts:145`
- User gets correct actionable error ("please log in") not misleading error ("no credits")

**Exact files touched:** `src/pages/Upload.tsx:337-356`

**Expected code strategy:**
```typescript
const handleCategorySelect = async (cat, subCat, derivs, weights) => {
  // Check auth FIRST — before credits gate
  if (!user) {
    toast.error(language === 'fr' ? 'Session expirée. Reconnectez-vous.' : 'Session expired. Please log in.', {
      action: { label: language === 'fr' ? 'Se connecter' : 'Log in', onClick: () => navigate('/auth') }
    });
    return;
  }
  // Then credits gate (Fix 1A applied)
  if (creditsLoading) return;
  if (credits === null) { ... }
  // ...rest unchanged
};
```

**Verification required:**
1. `tsc --noEmit` — 0 errors
2. Logged in + ≥1 credits → analysis starts
3. Not logged in (simulate: `supabase.auth.signOut()`) → "Session expirée" toast + redirect to auth
4. Logged in + 0 credits → "insufficient credits" toast
5. Real iPhone: upload → select category → analysis starts

**Revert policy:** Remove the 4-line auth check block. Zero coupling.

**Risks:** Very low. Makes auth errors visible instead of hidden.

**Score:** Impact 9/10 | Risk 1/10 | Maintainability 10/10 | Effort-Value 10/10

---

#### Fix Candidate 3B — Configure Supabase client with persistSession:false + cookie fallback

**Description:** If iOS Safari ITP is clearing localStorage, configure Supabase to use a different storage mechanism (sessionStorage or cookie). `createClient(..., { auth: { storage: sessionStorage } })`.

**Why this is second:**
- Addresses root storage issue, not just symptom
- But sessionStorage clears on tab close → worse UX
- Cookie fallback requires backend changes

**Exact files touched:** `src/integrations/supabase/client.ts`

**Expected code strategy:**
```typescript
// Consider: auth: { storage: window.sessionStorage }
// Or: auth: { persistSession: false } (loses session on close)
```

**Verification required:** Extensive — auth flow changes affect login, logout, tab persistence.

**Revert policy:** 1-line config change. Easy.

**Risks:** MEDIUM. Changing auth storage can break existing sessions. Requires full auth flow testing. Risk of regression on desktop.

**Score:** Impact 6/10 | Risk 4/10 | Maintainability 6/10 | Effort-Value 5/10

---

#### Fix Candidate 3C — Add session refresh on analysis flow entry

**Description:** Call `supabase.auth.refreshSession()` at the start of `handleCategorySelect` or `analyzeImage` to ensure the session is valid before proceeding.

**Why this is third:**
- Forces token refresh before analysis starts
- Adds latency but prevents mid-analysis auth failures
- But: `supabase.auth.getSession()` already refreshes automatically

**Exact files touched:** `src/pages/Upload.tsx` or `src/hooks/useImageAnalysis.ts`

**Expected code strategy:**
```typescript
const { data: { session } } = await supabase.auth.getSession();
if (!session) { toast.error('Session expirée'); navigate('/auth'); return; }
```

**Verification required:** Full auth flow testing.

**Revert policy:** Remove 3 lines. Easy.

**Risks:** Low-medium. Adds async latency before category selection. But Supabase handles this gracefully.

**Score:** Impact 7/10 | Risk 2/10 | Maintainability 8/10 | Effort-Value 7/10

---

## 8. EXECUTION LADDER PROPOSAL

### Priority Ladder — All Suspects Ordered

#### TIER 1 — Fix Now (proven code gaps, zero risk)

**Step 1: Fix S01 — credits ?? 0 false gate** (Fix 1A)
- File: `src/pages/Upload.tsx:337-356`
- Stop condition: tsc passes, desktop zero-credits test passes, ≥1-credits test passes
- Verification: Desktop flow + DevTools credits=null simulation
- Revert trigger: If desktop zero-credits gate breaks
- Success: Desktop analysis starts, no regression in credits guard
- Failure: Credits gate no longer fires for genuine zero-credit users

**Step 2: Fix S02 — FileReader error handler + timeout** (Fix 2A)
- File: `src/hooks/useImageAnalysis.ts:203-210`
- Stop condition: tsc passes, desktop full analysis completes
- Verification: Desktop full flow end-to-end
- Revert trigger: FileReader change causes base64 encoding issues
- Success: analysis.ts line 203 now has reject + onerror + timeout
- Failure: FileReader output different from before (unlikely)

**Step 3: Fix S03 — Auth check before credits gate** (Fix 3A)
- File: `src/pages/Upload.tsx:337-356`
- Stop condition: tsc passes, auth-expired simulation shows correct error
- Verification: `supabase.auth.signOut()` → category tap → "Session expirée" toast
- Revert trigger: Users with valid auth see wrong auth error
- Success: Auth errors visible, not masked
- Failure: False auth errors for logged-in users

**Tier 1 combined commit:** After all 3 steps pass, single commit covering all 3 files.

---

#### TIER 2 — Investigate (need mobile evidence first)

**Step 4: S04 — Credits fetch hang (button disabled)**
- Wait for: Real mobile test showing button stays disabled >10s
- Action: Add a React Query timeout option or manual timeout in fetchCreditsData
- Verification: Time how long button stays disabled on mobile

**Step 5: S05 / S09 — fetch(dataUrl) + compression chain**
- Wait for: Network tab showing POST never reaches analyze-image
- Action: Add timeout to fetch('data:...') if needed

**Step 6: S35 — Network timeout on cellular**
- Wait for: Test on cellular vs WiFi
- Action: No code change needed — 120s timeout is already in place

**Step 7: S08 — z-index / overlay blocks tap**
- Wait for: Console showing no touch events firing
- Action: Investigate CSS stacking context on mobile

**Step 8: S10/S22 — Auth JWT missing in POST**
- Wait for: Network tab showing POST 401 response
- Action: Add session validation before invoke

---

#### TIER 3 — Backlog (low probability, needs evidence)

**S11/S27 — BFCache state:** Navigate fresh → if still fails, keep investigating  
**S12/S21 — CORS:** Check OPTIONS preflight in Network tab  
**S30 — Private Mode:** Ask user if using Private Mode  
**S06 — Double compression OOM:** Check memory if Tier 1 doesn't resolve  
**S13-S18 — Compression specifics:** Only if COMPRESSION_TIMEOUT appears in Console  
**S23 — Payload shape rejected:** Check Supabase function logs  
**S24-S25 — State reset issues:** Check if step resets after failure  
**S26 — Service worker stale:** Check SW version in DevTools  
**S28 — Chunk recovery loop:** Check sessionStorage  
**S29 — Sentry noise:** Confirmed noise, ignore  
**S31-S34 — Permission/event/focus issues:** Diagnose with DevTools if Tier 1 fails  

---

## 9. REAL MOBILE EVIDENCE PLAN

### Plan A — User-Assisted Evidence Plan

**What to test on the iPhone:**
1. Navigate fresh to glowrate.io/upload (do NOT use back button — navigate fresh URL)
2. Upload a photo (from photo library, not camera)
3. Wait for button to become active (not spinning)
4. Tap "Select category"
5. Select any category inside the Drawer
6. Observe: What happens?
   - A) Nothing at all (button tap dead)?
   - B) Drawer opens but category tap does nothing?
   - C) Drawer closes, spinner appears, then... spinner never stops?
   - D) An error toast appears? If yes, WHAT DOES IT SAY?
   - E) Analysis completes?

**What screenshot/video is needed:**
- Screenshot of the error toast text (if any)
- Screenshot of the stuck state (spinner forever?)
- Video of the tap sequence from photo upload to the failure point

**What Network/Console info is needed:**
- Connect iPhone to Mac via USB → Safari on Mac → Develop menu → [phone name] → glowrate.io
- Console tab: Take screenshot — ANY red errors? ANY warnings?
- Network tab: Does an entry for `analyze-image` appear? What is its status (200, 401, 402, 0)?
- Network tab: Does an entry for the credits fetch (Supabase REST API GET profiles) appear? What is its status?

**What UI state to report:**
- Is the "Select category" button active or greyed out?
- After tapping: does anything change on screen?
- If spinner shows: how long does it spin?

---

### Plan B — Claude/Local Evidence Plan

**Mobile emulation (Playwright/Chromium):**
- Chromium with iPhone UA provides JS behavior approximation but NOT iOS Safari JS engine
- Limitation: WebKit (iOS Safari) ≠ Chromium V8 — canvas, FileReader, fetch(data:) behavior differs

**Local network phone test:**
- Run `npm run dev` → expose to local network → test on iPhone via `http://192.168.x.x:5173`
- Does NOT test real auth (Supabase auth won't work without glowrate.io domain)
- CAN test: compression behavior, FileReader, credits fetch if Supabase allows local origin

**Production asset inspection (done in previous sessions):**
- Confirmed: `UploadZone-DpZS7DME.js` contains `useWebWorker:b=!1` ✓
- Confirmed: SW v15.13 clears all caches ✓
- NOT confirmable without real device: FileReader behavior, auth session, credits fetch

**Remote debugging:**
- Only via Safari Web Inspector (requires USB + Mac) or Chrome Remote DevTools (Android)
- iOS Safari only: must have Web Inspector enabled in Settings → Safari → Advanced

**Limitations:**
- Cannot authenticate to Supabase without real glowrate.io domain
- Cannot simulate iOS WebKit behavior in Chromium
- Cannot confirm ITP session clearance without real iOS device
- **CONCLUSION: Real mobile evidence is the ONLY way to confirm root cause definitively.**

---

## 10. FILES FORBIDDEN / FILES LIKELY IMPACTED

### FORBIDDEN — Do NOT touch
- `supabase/functions/_shared/faithfulEngine.ts` — QUARANTINE v18.11
- `supabase/functions/_shared/aiClient.ts` — God-Module, 4481 lines
- `supabase/functions/enhance-image/index.ts` — God-Module, 2957 lines
- `supabase/functions/_shared/goldenMasterPrompt.ts` — God-Module
- `supabase/functions/_shared/universalMatrix.ts` — God-Module
- `supabase/functions/_shared/signatureBlend.ts` — quantum synergy
- Any scoring/calibration files
- Any homepage RWD files (HeroSection, HeroShowcaseCarousel, MobileNav)
- `package.json`, `package-lock.json` — unless absolutely proven necessary

### LIKELY IMPACTED (Tier 1 fixes)
- `src/pages/Upload.tsx:337-356` — credits gate + auth check
- `src/hooks/useImageAnalysis.ts:203-210` — FileReader gap

### POTENTIALLY IMPACTED (Tier 2, with evidence)
- `src/hooks/useCredits.tsx` — if credits fetch timeout needed
- `src/hooks/useImageAnalysis.ts:192` — if fetch(dataUrl) timeout needed
- `src/integrations/supabase/client.ts` — if auth storage change needed

---

## 11. REVERT POLICY

All Tier 1 fixes are:
- **Additive safety guards** — they add checks, not change logic
- **Isolated** — each change is in a ≤10-line block with zero coupling to other systems
- **Reversible in <5 minutes** — single hunk revert per file

Revert trigger for each fix:
| Fix | Revert Trigger |
|-----|----------------|
| 1A (credits gate) | Zero-credit users can no longer be stopped at analysis |
| 2A (FileReader) | Desktop analysis breaks or base64 encoding incorrect |
| 3A (auth check) | Logged-in users get auth errors |

Revert command: `git revert <commit>` or `git checkout HEAD~1 -- src/pages/Upload.tsx`

---

## 12. LAUNCH READINESS ASSESSMENT

| Dimension | Status | Blocker? |
|-----------|--------|---------|
| Desktop analysis | ✅ Works | No |
| Mobile analysis | ❌ Still fails after 3 commits | YES — P0 |
| Error messaging | ❌ Misleading ("no credits" for auth failures) | YES — blocks user recovery |
| FileReader gap | ❌ Proven code gap — potential infinite spinner | YES |
| Credits gate safety | ❌ `credits ?? 0` known false negative | YES |
| Real mobile test | ❌ Not yet performed with Console/Network evidence | YES |
| CSP worker | ✅ Fixed by 10252172 | No |
| Compression timeout | ✅ Fixed by bb0215ce | No |
| Service worker | ✅ v15.13 clears caches | No |

**Launch Readiness Score: 3/10 — BLOCKED on mobile analysis**

---

## 13. BUSINESS RISK

| Risk | Severity | P(trigger) |
|------|----------|-----------|
| Mobile users see "insufficient credits" and leave (false gate) | HIGH — direct revenue loss | 45% |
| Mobile users stuck on infinite spinner — abandon (FileReader gap) | HIGH — UX destruction | 30% |
| Mobile users think app broken — negative App Store sentiment | HIGH | 60% |
| Users re-purchase credits thinking they have none (false gate) | MEDIUM | 10% |
| Mobile represents >60% of web traffic globally | CRITICAL — majority affected | Near-certain |

**Business conclusion:** The P0 is causing revenue-impacting false "insufficient credits" errors on mobile. The fix is low-risk and can be applied in one session. The fix carries no risk of desktop regression. Not shipping Tier 1 fixes costs more per day than the risk of applying them.

---

## 14. FINAL RECOMMENDATION

### Root Cause (most probable, 3 concurrent issues)

1. **`credits ?? 0` false gate** (Upload.tsx:340) — Credits null triggers "insufficient credits" even when user has credits or is not logged in. This alone may account for all mobile failures.

2. **FileReader no recovery path** (useImageAnalysis.ts:203-210) — If FileReader fails after compression, the analysis hangs forever. `setAnalyzing(false)` is never called. UI is permanently stuck.

3. **Auth session masking** — When iOS ITP clears session, the credits gate fires the wrong error before the auth gate can run. User sees "no credits" not "please log in."

### Recommended First Action

Apply **Tier 1 fixes (S01-1A + S02-2A + S03-3A)** in a single commit:
- These are proven code gaps — confirmed by static analysis
- Zero risk of desktop regression  
- Zero risk of backend impact
- Each fix is a ≤10-line additive safety guard
- Combined, they address the most likely root causes

### What to do AFTER Tier 1 commit

1. Deploy to production (push to main)
2. Test on real iPhone:
   - A) If analysis now works → Tier 1 was root cause ✓
   - B) If still fails with different error → use Console/Network evidence from new error to identify Tier 2 suspect
   - C) If still infinite spinner → FileReader fix (2A) may not have caught the actual hang — check Console

### NOT RECOMMENDED

- Committing more report-only files
- Applying Tier 2 fixes before Tier 1 is tested on real device
- Touching backend, scoring, or God-Module files

---

## STATE 4 — WAITING USER VALIDATION

**Audit findings are complete. Zero code changes have been made. Zero files staged. Zero commits. Zero pushes.**

Top 3 suspects identified:
- **S01** (45%): `credits ?? 0` false gate → Upload.tsx:340
- **S02** (30%): FileReader no error/timeout → useImageAnalysis.ts:203-210  
- **S03** (25%): Auth session masked by S01 → combined issue

Tier 1 fix plan is ready for execution pending user approval.

---

## MASTER AUDIT COMPLETE — WAITING USER VALIDATION
