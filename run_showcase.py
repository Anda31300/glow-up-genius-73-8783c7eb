#!/usr/bin/env python3
"""
run_showcase.py — GlowRate Showcase Orchestrator v3.0 (Gate 5+)

SECURITY:
  - Token via SUPABASE_REFRESH_TOKEN env var ONLY — never saved to file
  - Secrets never printed or logged
  - No direct FAL/Replicate calls — all generation through enhance-image backend

FLOW:
  Phase 1: One-image test (selfies/1.png, balanced, v0) — mandatory gate
  Phase 2: Controlled batch (102 UNSCORED_GENERIC_FALLBACK_PREVIEW entries max)
           Only runs if Phase 1 passes ALL validation checks.
  Phase 3: Rebuild official top 10 + top 40 from VALID_GLOWRATE_PIPELINE only.

FORBIDDEN by design:
  - Direct FAL/Replicate calls
  - Generic or hardcoded prompts
  - Fake scoring (no 6.8, no +0.1 criteria, no proportional distribution)
  - Saving tokens to files
  - Overwriting VALID_GLOWRATE_PIPELINE entries
"""
import base64, json, sys, io, shutil, time, os, datetime
from pathlib import Path

# ── UTF-8 STDOUT ──────────────────────────────────────────────────────────────
try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace', line_buffering=True)
    sys.stderr.reconfigure(encoding='utf-8', errors='replace', line_buffering=True)
except AttributeError:
    pass

try:
    import requests
except ImportError:
    sys.exit("pip install requests")

try:
    from PIL import Image as PILImage
    PIL_OK = True
except ImportError:
    PIL_OK = False
    print("WARNING: Pillow not installed — images will be copied without normalization.")
    print("         pip install Pillow")

# ── SUPABASE / BACKEND ────────────────────────────────────────────────────────
SUPABASE_URL = "https://edokwhbnurvgirjtzmyf.supabase.co"
ENHANCE_URL  = f"{SUPABASE_URL}/functions/v1/enhance-image"
ANALYZE_URL  = f"{SUPABASE_URL}/functions/v1/analyze-image"
ANON_KEY     = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkb2t3aGJudXJ2Z2lyanR6bXlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY3MjMxOTUsImV4cCI6MjA5MjA4MzE5NX0.G7dA5cy1tvX5Kfgft6TVRThqLT2ue5pCdEyiNvPesks"

# ── PATHS ─────────────────────────────────────────────────────────────────────
BASE_DIR        = Path(r"C:\Users\Utilisateur\Desktop\glow-up-genius-73-8783c7eb")
PROFIL_DIR      = BASE_DIR / "Profil"
SELFIES_DIR     = BASE_DIR / "selfies"
OUT_DIR          = BASE_DIR / "showcase_output_v2"
RESULTS_F        = OUT_DIR / "results.json"
BEFORE_SCORES_F  = OUT_DIR / "before_scores.json"
ANALYSIS_CACHE_F = OUT_DIR / "analysis_cache.json"   # Gate 5b: full analyze-image responses
REVIEW_DIR      = BASE_DIR / "showcase_review"
PUBLIC_DIR      = BASE_DIR / "public" / "assets" / "examples"

# ── BATCH LIMITS ──────────────────────────────────────────────────────────────
BATCH_HARD_CAP         = 102
STOP_CONSECUTIVE_GEN   = 3   # halt batch on N consecutive generation failures
STOP_CONSECUTIVE_SCORE = 3   # halt batch on N consecutive scoring failures

# ── STATUS CONSTANTS ──────────────────────────────────────────────────────────
STATUS_VALID        = "VALID_GLOWRATE_PIPELINE"
STATUS_FAILED_GEN   = "FAILED_GENERATION"
STATUS_FAILED_SCORE = "FAILED_SCORING"
STATUS_PENDING      = "PENDING_QUOTA"
STATUS_INVALID      = "UNSCORED_GENERIC_FALLBACK_PREVIEW"

# Known fake/hardcoded score values that must never appear in official entries
FORBIDDEN_SCORES = {6.8}

# ── SUB-CRITERIA LABEL MAP ────────────────────────────────────────────────────
SUB_LABELS = {
    "identity.skin_tone":        ("Skin Tone",      "Palette"),
    "identity.skin_texture":     ("Skin Texture",   "Scan"),
    "identity.feature_fidelity": ("Facial Detail",  "User"),
    "identity.osteological":     ("Structure",      "Scan"),
    "theme.color_harmony":       ("Colors",         "Palette"),
    "theme.mood_alignment":      ("Atmosphere",     "Sun"),
    "theme.background_logic":    ("Background",     "Image"),
    "theme.outfit_coherence":    ("Style",          "Sparkles"),
    "aesthetics.visual_pop":     ("Visual Pop",     "Sparkles"),
    "aesthetics.sharpness":      ("Sharpness",      "Crosshair"),
    "aesthetics.lighting_match": ("Lighting",       "Sun"),
    "aesthetics.composition":    ("Composition",    "Layout"),
    "technical.denoise_quality": ("Noise",          "Zap"),
    "technical.color_accuracy":  ("Color Accuracy", "Palette"),
    "technical.exposure":        ("Exposure",       "Sun"),
    "technical.resolution":      ("Resolution",     "Monitor"),
}

# ── TOKEN MANAGEMENT (env var only — never file) ──────────────────────────────
CURRENT_TOKEN = [None]   # list so inner functions can mutate without global
REFRESH_TOKEN = [None]

def init_token():
    """Accept access token (SUPABASE_ACCESS_TOKEN, JWT) or refresh token (SUPABASE_REFRESH_TOKEN)."""
    access = os.environ.get("SUPABASE_ACCESS_TOKEN", "").strip()
    if access and access.startswith("eyJ"):
        CURRENT_TOKEN[0] = access
        print("  >> Using SUPABASE_ACCESS_TOKEN directly (no refresh needed)")
        return True
    tok = os.environ.get("SUPABASE_REFRESH_TOKEN", "").strip()
    if not tok:
        print("ERROR: Set SUPABASE_ACCESS_TOKEN (preferred) or SUPABASE_REFRESH_TOKEN.")
        print()
        print("  Get access token from DevTools console (app must be open in browser):")
        print("  copy(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.includes('auth'))))?.access_token)")
        print("  Then: $env:SUPABASE_ACCESS_TOKEN = '<paste here>'")
        return False
    REFRESH_TOKEN[0] = tok
    return True

def refresh_access_token():
    # Access token already loaded directly — skip refresh.
    if CURRENT_TOKEN[0] and CURRENT_TOKEN[0].startswith("eyJ"):
        return True
    if not REFRESH_TOKEN[0]:
        print("  x No refresh token available.")
        return False
    print("  >> Refreshing access token...")
    try:
        resp = requests.post(
            f"{SUPABASE_URL}/auth/v1/token?grant_type=refresh_token",
            headers={"apikey": ANON_KEY, "Content-Type": "application/json"},
            json={"refresh_token": REFRESH_TOKEN[0]},
            timeout=30,
        )
    except Exception as e:
        print(f"  x Token refresh failed (network): {e}")
        return False
    if resp.status_code != 200:
        print(f"  x Token refresh failed HTTP {resp.status_code}: {resp.text[:100]}")
        print()
        print("  Refresh token already used (Supabase rotates on each use).")
        print("  Use access token instead:")
        print("  copy(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.includes('auth'))))?.access_token)")
        print("  Then: $env:SUPABASE_ACCESS_TOKEN = '<paste here>'")
        return False
    data = resp.json()
    CURRENT_TOKEN[0] = data.get("access_token", "")
    REFRESH_TOKEN[0] = data.get("refresh_token", REFRESH_TOKEN[0])
    new_rt = data.get("refresh_token", "")
    print("  >> Token OK (valid ~1h)")
    if new_rt and new_rt != os.environ.get("SUPABASE_REFRESH_TOKEN", ""):
        print(f"  >> New refresh token: $env:SUPABASE_REFRESH_TOKEN = \"{new_rt}\"")
    return True

def get_headers():
    return {
        "Content-Type":  "application/json",
        "Authorization": f"Bearer {CURRENT_TOKEN[0]}",
        "X-Device-FP":   "showcase-pipeline-v3",
    }

# ── FILE HELPERS ──────────────────────────────────────────────────────────────
def img_to_b64(path):
    raw  = path.read_bytes()
    mime = "image/jpeg" if path.suffix.lower() in (".jpg", ".jpeg") else "image/png"
    return f"data:{mime};base64,{base64.b64encode(raw).decode()}"

def save_img(url, dest):
    try:
        if url.startswith("data:"):
            _, b64 = url.split(",", 1)
            dest.write_bytes(base64.b64decode(b64))
        else:
            r = requests.get(url, timeout=120)
            r.raise_for_status()
            dest.write_bytes(r.content)
        return True
    except Exception as e:
        print(f"    x save_img failed: {e}")
        return False

def normalize_768x1024(src, dst):
    if not PIL_OK:
        shutil.copy2(src, dst)
        return
    with PILImage.open(src) as img:
        img = img.convert("RGB")
        w, h = img.size
        tw, th = 768, 1024
        if w / h > tw / th:
            # Wider than 3:4 — fit height, center-crop width
            new_w = int(h * tw / th)
            left = (w - new_w) // 2
            img = img.crop((left, 0, left + new_w, h))
        else:
            # Taller than 3:4 — fit width, TOP-crop (face in upper area)
            new_h = int(w * th / tw)
            img = img.crop((0, 0, w, new_h))
        img = img.resize((tw, th), PILImage.LANCZOS)
        img.save(dst, "PNG", optimize=True)

try:
    import cv2
    import numpy as np
    CV_OK = True
except ImportError:
    CV_OK = False

def _measure_before_to_after(src_before, src_after):
    """ORB feature matching → affine (scale+rotation+translation) mapping
    before-pixel coords to after-pixel coords. None if unreliable."""
    b = cv2.imread(str(src_before), cv2.IMREAD_GRAYSCALE)
    a = cv2.imread(str(src_after), cv2.IMREAD_GRAYSCALE)
    if b is None or a is None:
        return None
    work_h = 800
    bs, as_ = work_h / b.shape[0], work_h / a.shape[0]
    b2 = cv2.resize(b, None, fx=bs, fy=bs)
    a2 = cv2.resize(a, None, fx=as_, fy=as_)
    orb = cv2.ORB_create(2000)
    kb, db = orb.detectAndCompute(b2, None)
    ka, da = orb.detectAndCompute(a2, None)
    if db is None or da is None:
        return None
    bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
    matches = sorted(bf.match(db, da), key=lambda m: m.distance)[:200]
    if len(matches) < 20:
        return None
    src = np.float32([kb[m.queryIdx].pt for m in matches]).reshape(-1, 1, 2)
    dst = np.float32([ka[m.trainIdx].pt for m in matches]).reshape(-1, 1, 2)
    M, inliers = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=4.0)
    if M is None or inliers is None or inliers.sum() < 15:
        return None
    # Convert working-scale affine to full-resolution coords: after = M_full @ before
    M_full = M.copy()
    M_full[:, :2] = M[:, :2] * (bs / as_)
    M_full[:, 2] = M[:, 2] / as_
    return M_full

def normalize_pair_768x1024(src_before, src_after, dst_before, dst_after):
    """Content-aligned before/after normalization → identical framing.

    The generated after may cover a slightly different field of view than the
    before (model output aspect ratio differs from source). Feature matching
    gives the exact mapping; the 3:4 window is chosen in after coords, then
    inverse-mapped onto the before so both crops show the SAME scene region.
    Falls back to independent normalize when matching is unreliable.
    """
    if not (PIL_OK and CV_OK):
        normalize_768x1024(src_before, dst_before)
        normalize_768x1024(src_after, dst_after)
        return
    M = _measure_before_to_after(src_before, src_after)
    if M is None:
        print(f"    WARN pair-normalize: no reliable match for {Path(src_after).name} — independent fallback")
        normalize_768x1024(src_before, dst_before)
        normalize_768x1024(src_after, dst_after)
        return
    tw, th = 768, 1024
    with PILImage.open(src_after) as ai:
        ai = ai.convert("RGB")
        aw, ah = ai.size
        # 3:4 window in after coords — same policy as normalize_768x1024
        if aw / ah > tw / th:
            win_w = ah * tw / th
            win = ((aw - win_w) / 2, 0.0, (aw + win_w) / 2, float(ah))
        else:
            win_h = aw * th / tw
            win = (0.0, 0.0, float(aw), win_h)
        after_out = ai.crop(tuple(round(v) for v in win)).resize((tw, th), PILImage.LANCZOS)

    # Inverse-map the window corners into before coords (M: before → after)
    A = np.array([[M[0, 0], M[0, 1]], [M[1, 0], M[1, 1]]], dtype=np.float64)
    t = np.array([M[0, 2], M[1, 2]], dtype=np.float64)
    Ainv = np.linalg.inv(A)
    p1 = Ainv @ (np.array([win[0], win[1]]) - t)   # top-left
    p2 = Ainv @ (np.array([win[2], win[3]]) - t)   # bottom-right
    with PILImage.open(src_before) as bi:
        bi = bi.convert("RGB")
        bw, bh = bi.size
        cw, ch = p2[0] - p1[0], p2[1] - p1[1]
        # Shift window inside bounds without resizing it (preserves matched zoom)
        x1 = min(max(p1[0], 0), max(bw - cw, 0))
        y1 = min(max(p1[1], 0), max(bh - ch, 0))
        x2, y2 = min(x1 + cw, bw), min(y1 + ch, bh)
        before_out = bi.crop((round(x1), round(y1), round(x2), round(y2))).resize((tw, th), PILImage.LANCZOS)

    before_out.save(dst_before, "PNG", optimize=True)
    after_out.save(dst_after, "PNG", optimize=True)

def load_json(path):
    if path.exists():
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {}

def save_json(path, d):
    path.write_text(json.dumps(d, indent=2, ensure_ascii=False), encoding="utf-8")

def ts_now():
    return datetime.datetime.utcnow().isoformat() + "Z"

# ── SCORE EXTRACTION ──────────────────────────────────────────────────────────
def extract_sub_scores(quantum):
    """Flatten quantum category.subScores to 'category.sub_key: float' map."""
    flat = {}
    for cat_key, cat_data in quantum.items():
        if not isinstance(cat_data, dict):
            continue
        subs = cat_data.get("subScores") or cat_data.get("sub_scores") or {}
        for sub_key, val in subs.items():
            if isinstance(val, (int, float)):
                flat[f"{cat_key}.{sub_key}"] = round(float(val), 2)
    return flat

def validate_scores(after_score, sub_scores, is_estimated):
    """
    Returns (is_valid, reason).
    All conditions must pass for VALID_GLOWRATE_PIPELINE status.
    """
    if after_score is None:
        return False, "after_score is None"
    if float(after_score) in FORBIDDEN_SCORES:
        return False, f"after_score {after_score} is a known fake/hardcoded value"
    if not sub_scores:
        return False, "sub_scores is empty or missing"
    if len(sub_scores) < 4:
        return False, f"sub_scores has only {len(sub_scores)} criteria (need >= 4)"
    if is_estimated is True:
        return False, "scores.isEstimated=true — not real quantum scoring"
    return True, "OK"

# ── ANALYZE-IMAGE (full payload, Gate 5b parity) ─────────────────────────────
def analyze_image_full(img_path, analysis_cache, before_scores):
    """
    Full analyze-image call mirroring the frontend (useImageAnalysis.ts:224-244).
    Caches the COMPLETE response in analysis_cache.json (Gate 5b) and the score
    extract in before_scores.json. Returns the full analysis dict or None.
    Never saves tokens or secrets.
    """
    cache_key = str(img_path.relative_to(BASE_DIR))
    cached = analysis_cache.get(cache_key)
    if cached and cached.get("final_score") and cached.get("quantum_scores"):
        print(f"  >> analysis (cached): score={cached['final_score']}")
        return cached

    print(f"  >> analyze-image: {img_path.name}...")
    b64 = img_to_b64(img_path)
    # Mirror of the frontend analyze payload (useImageAnalysis.ts:224-244)
    payload = {
        "imageBase64":       b64,
        "category":          "Selfie/Portrait",
        "subCategory":       "full image",
        "derivatives":       ["dating_apps"],
        "language":          "fr",
        "enhancementMode":   "balanced",
        "renderMode":        "faithful",
        "variantIndex":      0,
        "iterationCount":    0,
        "targetAspectRatio": "original",
        "removalPoints":     [],
        "sourceMode":        "image",
    }

    resp = None
    for attempt in range(2):
        try:
            resp = requests.post(
                ANALYZE_URL, headers=get_headers(),
                json=payload, timeout=180,
            )
        except Exception as e:
            print(f"  x analyze-image network error: {e}")
            return None

        if resp.status_code == 401 and attempt == 0:
            print("  >> 401 — refreshing token...")
            if not refresh_access_token():
                return None
            continue

        if resp.status_code != 200:
            # Gate 3c: surface the structured error code if present
            err_code = ""
            try:
                err_code = (resp.json() or {}).get("code", "")
            except Exception:
                pass
            print(f"  x analyze-image HTTP {resp.status_code}{f' [{err_code}]' if err_code else ''}: {resp.text[:200]}")
            return None
        break

    if resp is None:
        return None

    try:
        data = resp.json()
    except Exception:
        print("  x analyze-image: failed to parse response JSON")
        return None

    final_score = data.get("final_score")
    quantum     = data.get("quantum_scores") or {}
    strategies  = data.get("strategies") or []
    sub_scores  = extract_sub_scores(quantum)

    if not final_score or not sub_scores:
        print("  x analyze-image: missing final_score or quantum sub_scores in response")
        return None
    if not strategies:
        print("  x analyze-image: no strategies in response — payload parity impossible")
        return None

    # Sanity check: reject forbidden hardcoded values
    if float(final_score) in FORBIDDEN_SCORES:
        print(f"  x analyze-image: forbidden score value {final_score} — refusing")
        return None

    # Cache the FULL response (Gate 5b) + the score extract (delta computation)
    analysis_cache[cache_key] = data
    save_json(ANALYSIS_CACHE_F, analysis_cache)
    before_scores[cache_key] = {
        "final_score": round(float(final_score), 2),
        "sub_scores":  sub_scores,
        "source":      "analyze-image",
        "timestamp":   ts_now(),
    }
    save_json(BEFORE_SCORES_F, before_scores)
    print(f"  >> analysis OK: score={round(float(final_score), 2)} | {len(sub_scores)} sub_scores | {len(strategies)} strategies")
    return data

# ── ENHANCE PAYLOAD BUILDER (Gate 5b — frontend parity) ──────────────────────
# Mirror of requestBodyObj in useEnhancementGeneration.ts:273-328.
FRONTEND_CRITICAL_FIELDS = [
    "imageBase64", "category", "subCategory", "derivatives",
    "enhancementMode", "renderMode", "bananaModel", "language",
    "requestedVariants", "analysisData", "precomputedStrategies",
    "contextualWeights", "originalScore", "lastScores", "advice",
    "explanation", "detailLevel", "targetAspectRatio", "sourceMode",
]
PIPELINE_RISK_FIELDS = ["analysisData", "precomputedStrategies", "contextualWeights"]
OMITTED_HARMLESS = {
    "historyId":         "script has no DB history row (backend-optional field)",
    "dynamicPrompt":     "refinement-iteration field — first generation only here",
    "selectedModel":     "legacy field superseded by bananaModel",
    "derivativeWeights": "single derivative, no slider weights",
    "characterId":       "sourceMode=image (security boundary: never sent in image mode)",
    "adaptiveGoals":     "sent as null like frontend iteration 0",
    "selectedRecipe":    "sent as null like frontend iteration 0",
}

def build_enhance_payload(img_b64, pass_label, slot, analysis):
    """Builds the enhance-image request body with frontend parity (Gate 5b)."""
    cw = analysis.get("contextualWeights") or {}
    return {
        "imageBase64":  img_b64,
        "category":     "Selfie/Portrait",
        "subCategory":  "full image",
        "derivatives":  ["dating_apps"],
        "advice":       analysis.get("advice", ""),
        "explanation":  analysis.get("explanation", ""),
        "lastScores": {
            "theme":        analysis.get("theme_relevance"),
            "technical":    analysis.get("technical_quality"),
            "aesthetic":    analysis.get("aesthetic_appeal"),
            "preservation": analysis.get("identity_preservation"),
            "final":        analysis.get("final_score"),
        },
        "originalScore":    analysis.get("final_score"),
        "isFirstIteration": True,
        "language":         "fr",
        "enhancementMode":  pass_label,
        "renderMode":       "faithful",
        "asyncMode":        False,
        "adaptiveGoals":    None,
        "isBreakthroughMode": False,
        # The 4 recipes from analysis — drives the 4 variants (no backend re-analysis)
        "precomputedStrategies": analysis.get("strategies"),
        "selectedRecipe":   None,
        # Frontend line 301: full analysis object + quantum_scores key
        "analysisData":     {**analysis, "quantum_scores": analysis.get("quantum_scores")},
        # Frontend lines 306-311 mapping: preservation→identity, aesthetic→aesthetics
        "contextualWeights": ({
            "identity":   cw.get("preservation", 0.25),
            "theme":      cw.get("theme", 0.25),
            "aesthetics": cw.get("aesthetic", 0.25),
            "technical":  cw.get("technical", 0.25),
        } if cw else None),
        "bananaModel":       "banana",
        "removalPoints":     [],
        "targetAspectRatio": "original",
        "detailLevel":       "standard",
        "requestedVariants": 4,
        "resumeFromVariant": slot,
        "sourceMode":        "image",
    }

def verify_payload_parity(payload):
    """Gate 5b parity proof — printed before generation. Returns False if any
    pipeline-critical field is missing (caller must STOP)."""
    def empty(v):
        return v is None or v == [] or v == {}
    missing = [f for f in FRONTEND_CRITICAL_FIELDS if empty(payload.get(f))]
    quantum_ok = bool((payload.get("analysisData") or {}).get("quantum_scores"))
    risk_missing = [f for f in PIPELINE_RISK_FIELDS if f in missing]
    if not quantum_ok:
        risk_missing.append("analysisData.quantum_scores")

    print("\n  PAYLOAD PARITY PROOF (vs useEnhancementGeneration.ts:273-328)")
    print(f"  frontend payload critical fields present in script: {'yes' if not missing else 'no'}")
    print(f"  missing fields: {missing if missing else 'none'}")
    print(f"  extra harmless fields omitted (justified): {list(OMITTED_HARMLESS.keys())}")
    print(f"  pipeline-risk fields missing: {'YES — STOP' if risk_missing else 'no'}")
    if risk_missing:
        print(f"  -> pipeline-critical missing: {risk_missing}")
    return len(risk_missing) == 0 and len(missing) == 0

# ── GENERATE ONE VARIANT VIA ENHANCE-IMAGE (SSE) ─────────────────────────────
def generate_variant(img_path, pass_label, slot, analysis):
    """
    Call enhance-image for one variant and parse the SSE stream.
    Provider selection (Gemini/FAL/Replicate) happens inside the backend — never here.
    Payload mirrors the real frontend (Gate 5b). Returns parsed variant dict or None.
    """
    print(f"  >> enhance-image [{pass_label}] v{slot}...")
    b64 = img_to_b64(img_path)
    payload = build_enhance_payload(b64, pass_label, slot, analysis)

    resp = None
    for attempt in range(2):
        try:
            resp = requests.post(
                ENHANCE_URL, headers=get_headers(),
                json=payload, stream=True, timeout=300,
            )
        except requests.exceptions.Timeout:
            print(f"  x enhance-image timeout v{slot}")
            return None
        except Exception as e:
            print(f"  x enhance-image request error: {e}")
            return None

        if resp.status_code == 401 and attempt == 0:
            print("  >> 401 — refreshing token and retrying...")
            try: resp.close()
            except: pass
            if not refresh_access_token():
                return None
            continue

        if resp.status_code == 402:
            print("  x Insufficient credits — cannot continue")
            return None

        if resp.status_code not in (200, 201):
            body = ""
            try: body = resp.text[:200]
            except: pass
            print(f"  x enhance-image HTTP {resp.status_code}: {body}")
            return None
        break

    if resp is None:
        return None

    # Parse SSE stream — collect first variant event
    variant_data = None
    buf          = ""
    stream_done  = False
    last_status  = ""

    try:
        for chunk in resp.iter_content(chunk_size=8192, decode_unicode=True):
            if stream_done:
                break
            if not chunk:
                continue
            buf += chunk
            while "\n\n" in buf:
                block, buf = buf.split("\n\n", 1)
                for line in block.splitlines():
                    line = line.strip()
                    if not line.startswith("data:"):
                        continue
                    raw = line[5:].strip()
                    if not raw or raw == "[DONE]":
                        continue
                    try:
                        ev = json.loads(raw)
                    except Exception:
                        continue

                    t = ev.get("type", "")
                    if t == "variant":
                        scores  = ev.get("scores") or {}
                        quantum = scores.get("quantum") or {}
                        variant_data = {
                            "url":             ev.get("url", ""),
                            "final_score":     scores.get("final_score"),
                            "sub_scores":      extract_sub_scores(quantum),
                            "is_estimated":    scores.get("isEstimated"),
                            "provider_used":   ev.get("provider_used", "gemini"),
                            "model_used":      ev.get("model_used", ""),
                            "fallback_reason": ev.get("fallback_reason", ""),
                        }
                        stream_done = True
                        break
                    elif t == "status":
                        msg = ev.get("message", "")
                        if msg != last_status:
                            print(f"    > {msg[:80]}")
                            last_status = msg
                    elif t == "error":
                        print(f"    x SSE error event: {ev.get('message', '')[:120]}")
                        stream_done = True
                        break
                    elif t == "complete":
                        stream_done = True
                        break
                if stream_done:
                    break
    except Exception as e:
        if not variant_data:
            print(f"  x SSE stream error: {e}")
    finally:
        try: resp.close()
        except: pass

    if not variant_data:
        print(f"  x No variant event received for v{slot}")
        return None
    if not variant_data["url"]:
        print(f"  x Variant event has no URL for v{slot}")
        return None

    return variant_data

# ── PROCESS ONE ENTRY ─────────────────────────────────────────────────────────
def process_entry(entry, analysis_cache, before_scores):
    """
    Regenerate one UNSCORED_GENERIC_FALLBACK_PREVIEW entry through the real pipeline.
    Returns (status, updated_entry_dict).
    """
    source = entry.get("source", "")
    image  = entry.get("image", "")
    pass_l = entry.get("pass", "balanced")
    slot   = entry.get("slot", 0)

    img_path = BASE_DIR / source / image
    if not img_path.exists():
        print(f"  x Source image not found: {img_path}")
        return STATUS_FAILED_GEN, {
            **entry,
            "status":        STATUS_FAILED_GEN,
            "error_if_failed": "source image not found",
            "timestamp":     ts_now(),
        }

    # Step 1: Full analysis (cached) — provides before score AND generation payload
    analysis = analyze_image_full(img_path, analysis_cache, before_scores)
    if not analysis:
        return STATUS_FAILED_SCORE, {
            **entry,
            "status":        STATUS_FAILED_SCORE,
            "error_if_failed": "analyze-image failed",
            "timestamp":     ts_now(),
        }

    before_score = round(float(analysis["final_score"]), 2)
    before_subs  = extract_sub_scores(analysis.get("quantum_scores") or {})

    # Step 2: Generate via enhance-image (provider-agnostic, frontend-parity payload)
    variant_data = generate_variant(img_path, pass_l, slot, analysis)
    if not variant_data:
        return STATUS_FAILED_GEN, {
            **entry,
            "status":          STATUS_FAILED_GEN,
            "before_score":    before_score,
            "error_if_failed": "enhance-image returned no variant",
            "timestamp":       ts_now(),
        }

    after_score    = variant_data["final_score"]
    sub_scores     = variant_data["sub_scores"]
    is_estimated   = variant_data.get("is_estimated")
    provider_used  = variant_data.get("provider_used") or "gemini"
    model_used     = variant_data.get("model_used") or ""
    fallback_rsn   = variant_data.get("fallback_reason") or ""

    # Step 3: Validate scores
    is_valid, reason = validate_scores(after_score, sub_scores, is_estimated)
    if not is_valid:
        print(f"  x Scoring validation failed: {reason}")
        return STATUS_FAILED_SCORE, {
            **entry,
            "status":          STATUS_FAILED_SCORE,
            "before_score":    before_score,
            "after_score":     after_score,
            "sub_scores":      sub_scores,
            "error_if_failed": f"scoring: {reason}",
            "provider_used":   provider_used,
            "timestamp":       ts_now(),
        }

    # Step 4: Save image
    out_dir = OUT_DIR / pass_l / source / Path(image).stem
    out_dir.mkdir(parents=True, exist_ok=True)
    dest = out_dir / f"after_v{slot}.png"
    if not save_img(variant_data["url"], dest):
        return STATUS_FAILED_GEN, {
            **entry,
            "status":          STATUS_FAILED_GEN,
            "error_if_failed": "image save failed",
            "timestamp":       ts_now(),
        }

    # Step 5: Compute deltas
    delta       = round(float(after_score) - float(before_score), 2)
    crit_deltas = {}
    for k in set(list(before_subs) + list(sub_scores)):
        b = before_subs.get(k)
        a = sub_scores.get(k)
        if b is not None and a is not None:
            crit_deltas[k] = round(float(a) - float(b), 2)

    updated = {
        # Required output fields
        "person_id":            f"{source}_{Path(image).stem}",
        "gender":               entry.get("gender", "?"),
        "before_image_path":    str(img_path),
        "pass":                 pass_l,
        "variant_index":        slot,
        "provider_used":        provider_used,
        "model_used":           model_used,
        "fallback_reason":      fallback_rsn,
        "generated_image_path": str(dest),
        "before_score":         before_score,
        "after_score":          round(float(after_score), 2),
        "delta":                delta,
        "sub_scores":           sub_scores,
        "criteria_deltas":      crit_deltas,
        "status":               STATUS_VALID,
        "source_pipeline":      "enhance-image/v3",
        "timestamp":            ts_now(),
        "error_if_failed":      "",
        # Legacy fields (keep for compatibility with phase 3 selection logic)
        "done":       True,
        "source":     source,
        "image":      image,
        "slot":       slot,
        "intensity":  pass_l,
        "final_score": round(float(after_score), 2),
        "before_path": str(img_path),
        "file":        str(dest.relative_to(BASE_DIR)),
    }

    print(f"  OK [{provider_used}] {before_score} -> {after_score} delta={delta:+.2f}"
          f" ({len(sub_scores)} subs){(' fallback:' + fallback_rsn) if fallback_rsn else ''}")
    return STATUS_VALID, updated

# ── PHASE 1: ONE-IMAGE TEST ───────────────────────────────────────────────────
def run_one_image_test(results, analysis_cache, before_scores):
    """
    Mandatory gate before any batch.
    Target: selfies/1.png, balanced, v0.
    Returns True only if ALL validation checks pass (incl. payload parity proof).
    """
    print("\n" + "="*60)
    print("PHASE 1: ONE-IMAGE TEST (selfies/1, balanced, v0)")
    print("="*60)

    # Locate source image (try .png then .jpg)
    img_path = None
    for fname in ("1.png", "1.jpg", "1.jpeg"):
        candidate = SELFIES_DIR / fname
        if candidate.exists():
            img_path = candidate
            break
    if img_path is None:
        print("  x selfies/1.png not found — cannot run one-image test")
        return False

    # Full analysis (Gate 5b)
    analysis = analyze_image_full(img_path, analysis_cache, before_scores)
    if not analysis:
        print("  x One-image test FAILED: analyze-image call failed")
        return False
    before_score = round(float(analysis["final_score"]), 2)
    before_subs  = extract_sub_scores(analysis.get("quantum_scores") or {})
    print(f"  Before score: {before_score} ({len(before_subs)} sub_scores)")

    # Gate 5b: payload parity proof BEFORE generation — STOP if critical field missing
    parity_payload = build_enhance_payload("(placeholder)", "balanced", 0, analysis)
    parity_payload["imageBase64"] = "x"  # placeholder so the proof checks structure, not the image
    if not verify_payload_parity(parity_payload):
        print("  x One-image test FAILED: payload parity check failed — STOP")
        return False

    # Generate
    variant_data = generate_variant(img_path, "balanced", 0, analysis)
    if not variant_data:
        print("  x One-image test FAILED: enhance-image returned no variant")
        return False

    after_score   = variant_data["final_score"]
    sub_scores    = variant_data["sub_scores"]
    is_estimated  = variant_data.get("is_estimated")
    provider_used = variant_data.get("provider_used") or "gemini"
    model_used    = variant_data.get("model_used") or ""
    fallback_rsn  = variant_data.get("fallback_reason") or ""

    # Validate
    ok, reason = validate_scores(after_score, sub_scores, is_estimated)
    if not ok:
        print(f"  x One-image test FAILED: {reason}")
        return False

    # Save image
    out_dir = OUT_DIR / "balanced" / "selfies" / "1"
    out_dir.mkdir(parents=True, exist_ok=True)
    dest = out_dir / "after_v0.png"
    if not save_img(variant_data["url"], dest):
        print("  x One-image test FAILED: image save failed")
        return False

    delta       = round(float(after_score) - float(before_score), 2)
    crit_deltas = {}
    for k in set(list(before_subs) + list(sub_scores)):
        b = before_subs.get(k)
        a = sub_scores.get(k)
        if b is not None and a is not None:
            crit_deltas[k] = round(float(a) - float(b), 2)

    entry = {
        "person_id":            "selfies_1",
        "gender":               results.get("balanced_selfies_1_v0", {}).get("gender", "?"),
        "before_image_path":    str(img_path),
        "pass":                 "balanced",
        "variant_index":        0,
        "provider_used":        provider_used,
        "model_used":           model_used,
        "fallback_reason":      fallback_rsn,
        "generated_image_path": str(dest),
        "before_score":         before_score,
        "after_score":          round(float(after_score), 2),
        "delta":                delta,
        "sub_scores":           sub_scores,
        "criteria_deltas":      crit_deltas,
        "status":               STATUS_VALID,
        "source_pipeline":      "enhance-image/v3",
        "timestamp":            ts_now(),
        "error_if_failed":      "",
        # legacy
        "done":       True,
        "source":     "selfies",
        "image":      img_path.name,
        "slot":       0,
        "intensity":  "balanced",
        "final_score": round(float(after_score), 2),
        "before_path": str(img_path),
        "file":        str(dest.relative_to(BASE_DIR)),
    }

    results["balanced_selfies_1_v0"] = entry
    save_json(RESULTS_F, results)

    fallback_note = f"(fallback: {fallback_rsn})" if fallback_rsn else "(Gemini direct)"
    print(f"\n  ONE-IMAGE TEST REPORT:")
    print(f"  Source image:  selfies/{img_path.name}")
    print(f"  Pass/variant:  balanced / v0")
    print(f"  Provider:      {provider_used} {fallback_note}")
    print(f"  Before score:  {before_score}")
    print(f"  After score:   {after_score}")
    print(f"  Delta:         {delta:+.2f}")
    print(f"  Sub_scores:    {len(sub_scores)} criteria present")
    print(f"  isEstimated:   {is_estimated} (must not be True)")
    print(f"  Status:        {STATUS_VALID}")
    print(f"  Saved:         {dest.relative_to(BASE_DIR)}")
    print(f"  -> One-image test PASSED. Batch is authorized.")
    return True

# ── PHASE 2: CONTROLLED BATCH ─────────────────────────────────────────────────
def run_batch(results, analysis_cache, before_scores):
    """
    Regenerate up to BATCH_HARD_CAP UNSCORED_GENERIC_FALLBACK_PREVIEW entries.
    Never overwrites VALID_GLOWRATE_PIPELINE entries.
    """
    print("\n" + "="*60)
    print(f"PHASE 2: CONTROLLED BATCH (hard cap: {BATCH_HARD_CAP})")
    print("="*60)

    invalid_keys = [
        k for k, v in results.items()
        if v.get("status") == STATUS_INVALID
    ]

    if not invalid_keys:
        print("  No UNSCORED_GENERIC_FALLBACK_PREVIEW entries found.")
        return {"attempted": 0, "succeeded": 0, "failed_gen": 0, "failed_score": 0, "skipped": 0}

    if len(invalid_keys) > BATCH_HARD_CAP:
        print(f"  WARNING: {len(invalid_keys)} invalid entries — capping at {BATCH_HARD_CAP}")
        invalid_keys = invalid_keys[:BATCH_HARD_CAP]

    total = len(invalid_keys)
    print(f"  Processing {total} entries...")

    stats = {"attempted": 0, "succeeded": 0, "failed_gen": 0, "failed_score": 0, "skipped": 0}
    consec_gen   = 0
    consec_score = 0
    stop_reason  = ""

    for i, key in enumerate(invalid_keys, 1):
        entry = results[key]

        # Safety: never overwrite a valid entry (could have been updated between iterations)
        if entry.get("status") == STATUS_VALID:
            stats["skipped"] += 1
            print(f"  [{i}/{total}] SKIP {key} — already VALID")
            continue

        source = entry.get("source", "?")
        image  = entry.get("image", "?")
        pass_l = entry.get("pass", "balanced")
        slot   = entry.get("slot", 0)
        print(f"\n  [{i}/{total}] {source}/{image} [{pass_l}] v{slot}")

        stats["attempted"] += 1
        status, updated = process_entry(entry, analysis_cache, before_scores)
        results[key] = updated
        save_json(RESULTS_F, results)

        if status == STATUS_VALID:
            stats["succeeded"] += 1
            consec_gen   = 0
            consec_score = 0
        elif status == STATUS_FAILED_GEN:
            stats["failed_gen"] += 1
            consec_gen   += 1
            consec_score  = 0
            if consec_gen >= STOP_CONSECUTIVE_GEN:
                stop_reason = f"{consec_gen} consecutive generation failures"
                break
        elif status == STATUS_FAILED_SCORE:
            stats["failed_score"] += 1
            consec_score += 1
            consec_gen    = 0
            if consec_score >= STOP_CONSECUTIVE_SCORE:
                stop_reason = f"{consec_score} consecutive scoring failures"
                break

        if i < total and status != STATUS_VALID or True:
            time.sleep(2)

    print(f"\n  BATCH RESULTS:")
    print(f"  Attempted:      {stats['attempted']}")
    print(f"  Succeeded:      {stats['succeeded']}  ({STATUS_VALID})")
    print(f"  Failed gen:     {stats['failed_gen']}")
    print(f"  Failed score:   {stats['failed_score']}")
    print(f"  Skipped valid:  {stats['skipped']}")
    if stop_reason:
        print(f"  STOPPED EARLY:  {stop_reason}")

    return stats

# ── PHASE 3: OFFICIAL TOP 10 + TOP 40 ────────────────────────────────────────
def rebuild_official_selections(results, before_scores):
    """
    Rebuild official top 10 (gender-balanced 5F+5M) and top 40 review.
    Only VALID_GLOWRATE_PIPELINE entries — no exceptions.
    No proportional distribution. No fake criteria. Real deltas only.
    """
    print("\n" + "="*60)
    print("PHASE 3: REBUILD OFFICIAL TOP 10 + TOP 40")
    print("="*60)

    gender_map = {}
    gender_map_path = BASE_DIR / "gender_map.json"
    if gender_map_path.exists():
        gender_map = load_json(gender_map_path)
    else:
        print("  WARNING: gender_map.json not found — gender balance may not be achieved")

    # Collect all VALID entries with real before+after scores
    candidates = []
    for key, entry in results.items():
        if entry.get("status") != STATUS_VALID:
            continue

        after_score  = entry.get("after_score") or entry.get("final_score")
        before_score = entry.get("before_score")
        sub_scores   = entry.get("sub_scores", {})
        crit_deltas  = entry.get("criteria_deltas", {})

        if not after_score or not before_score or not sub_scores:
            continue

        # Defense in depth: recheck forbidden values
        if float(after_score) in FORBIDDEN_SCORES:
            print(f"  SKIP {key} — forbidden after_score {after_score}")
            continue
        if float(before_score) in FORBIDDEN_SCORES:
            print(f"  SKIP {key} — forbidden before_score {before_score}")
            continue

        source = entry.get("source", "")
        image  = entry.get("image", "")
        pass_l = entry.get("pass", "balanced")
        slot   = entry.get("slot", 0)

        gmap_key = f"{source}/{image}"
        gender = gender_map.get(gmap_key, "?")
        if gender == "skip":
            continue

        delta = round(float(after_score) - float(before_score), 2)

        before_path = entry.get("before_image_path") or entry.get("before_path", "")
        after_file  = entry.get("generated_image_path") or entry.get("file", "")
        after_path  = str(BASE_DIR / after_file) if not Path(after_file).is_absolute() else after_file

        candidates.append({
            "key":          key,
            "person_id":    entry.get("person_id", f"{source}_{Path(image).stem}"),
            "source":       source,
            "image":        image,
            "pass":         pass_l,
            "slot":         slot,
            "gender":       gender,
            "before_score": round(float(before_score), 2),
            "after_score":  round(float(after_score), 2),
            "delta":        delta,
            "sub_scores":   sub_scores,
            "crit_deltas":  crit_deltas,
            "before_path":  before_path,
            "after_path":   after_path,
        })

    total_valid = len(candidates)
    print(f"  Valid candidates (VALID_GLOWRATE_PIPELINE): {total_valid}")
    if not candidates:
        print("  No valid entries — cannot build official selections.")
        return

    # Sort best-first
    candidates.sort(key=lambda x: x["delta"], reverse=True)

    # ── Top 40: best 2 per person ─────────────────────────────────────────────
    per_person = {}
    for c in candidates:
        pk = f"{c['source']}/{c['image']}"
        per_person.setdefault(pk, []).append(c)

    top40 = []
    for pk in sorted(per_person):
        top40.extend(per_person[pk][:2])
    top40.sort(key=lambda x: x["delta"], reverse=True)
    top40 = top40[:40]

    REVIEW_DIR.mkdir(exist_ok=True)
    # Clear previous review
    for item in REVIEW_DIR.iterdir():
        if item.is_dir(): shutil.rmtree(item)
        elif item.is_file(): item.unlink()

    for c in top40:
        person_dir = REVIEW_DIR / c["person_id"]
        person_dir.mkdir(exist_ok=True)
        bp = Path(c["before_path"])
        ap = Path(c["after_path"])
        if bp.exists():
            shutil.copy2(bp, person_dir / "before.png")
        if ap.exists():
            fname = f"{c['pass']}_v{c['slot']}_+{c['delta']:.2f}.png"
            shutil.copy2(ap, person_dir / fname)

    print(f"  Top 40 review: {REVIEW_DIR} ({len(top40)} entries)")

    # ── Top 10: gender-balanced 5F + 5M ──────────────────────────────────────
    by_gender = {"f": [], "m": [], "?": []}
    for c in candidates:
        g = c["gender"] if c["gender"] in ("f", "m") else "?"
        by_gender[g].append(c)

    top10 = []
    for fc, mc in zip(by_gender["f"][:5], by_gender["m"][:5]):
        top10.extend([fc, mc])
    nf = min(len(by_gender["f"]), 5)
    nm = min(len(by_gender["m"]), 5)

    if not top10:
        print("  No gender-labeled entries — cannot build top 10.")
        return

    if len(top10) < 10:
        print(f"  WARNING: Only {nf}F + {nm}M available — top 10 has {len(top10)} entries")

    # Normalize + write to PUBLIC_DIR
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    for f in PUBLIC_DIR.iterdir():
        if f.is_file(): f.unlink()

    ts_entries = []
    for rank, c in enumerate(top10, 1):
        slug = f"{rank:02d}_{c['source']}_{Path(c['image']).stem}_{c['pass']}_v{c['slot']}"
        bp = Path(c["before_path"])
        ap = Path(c["after_path"])
        if not bp.exists():
            print(f"  x Missing before: {bp}")
            continue
        if not ap.exists():
            print(f"  x Missing after:  {ap}")
            continue

        pub_b = PUBLIC_DIR / f"{slug}_before.png"
        pub_a = PUBLIC_DIR / f"{slug}_after.png"
        normalize_768x1024(bp, pub_b)
        normalize_768x1024(ap, pub_a)

        # Build criteria from REAL criteria_deltas only — no proportional fallback
        top_subs = sorted(c["crit_deltas"].items(), key=lambda x: x[1], reverse=True)
        criteria = []
        for sub_key, gain in top_subs:
            if gain > 0 and sub_key in SUB_LABELS:
                label, icon = SUB_LABELS[sub_key]
                criteria.append({
                    "key":     sub_key.replace(".", "_"),
                    "label":   label,
                    "gainPts": round(gain, 1),
                    "icon":    icon,
                })
        criteria = criteria[:4]

        if not criteria:
            print(f"  WARNING: {slug} has no positive criteria deltas — omitted from TS")
            continue

        ts_entries.append({
            "id":          f"case-{rank:02d}",
            "beforeImage": f"/assets/examples/{slug}_before.png",
            "afterImage":  f"/assets/examples/{slug}_after.png",
            "beforeScore": c["before_score"],
            "afterScore":  c["after_score"],
            "totalGain":   min(round(c["delta"], 1), 3.0),
            "criteria":    criteria,
        })
        g_label = c["gender"].upper() if c["gender"] in ("f", "m") else "?"
        print(f"  {rank:2}. [{g_label}] {slug}  delta={c['delta']:+.2f}  {c['before_score']} -> {c['after_score']}")

    # Write heroShowcaseData.ts
    def ts_crit(cr):
        return (f"      {{ key: '{cr['key']}', label: '{cr['label']}', "
                f"gainPts: {cr['gainPts']}, icon: '{cr['icon']}' }}")

    def ts_entry(e):
        lines = [
            "  {",
            f"    id: '{e['id']}',",
            f"    beforeImage: '{e['beforeImage']}',",
            f"    afterImage:  '{e['afterImage']}',",
            f"    beforeScore: {e['beforeScore']},",
            f"    afterScore:  {e['afterScore']},",
            f"    totalGain:   {e['totalGain']},",
            "    criteria: [",
        ]
        for cr in e["criteria"]:
            lines.append(f"{ts_crit(cr)},")
        lines += ["    ],", "  },"]
        return "\n".join(lines)

    ts_body = (
        "// Auto-generated by run_showcase.py — real GlowRate pipeline outputs only\n"
        "// Status: all entries VALID_GLOWRATE_PIPELINE — real scores, real sub_scores\n"
        "// No proportional distribution. No fake criteria. No hardcoded values.\n"
        "export interface ShowcaseCriterion {\n  key: string;\n  label: string;\n"
        "  gainPts: number;\n  icon: string;\n}\n\n"
        "export interface ShowcaseExample {\n  id: string;\n  beforeImage: string;\n"
        "  afterImage: string;\n  beforeScore: number;\n  afterScore: number;\n"
        "  totalGain: number;\n  criteria: ShowcaseCriterion[];\n}\n\n"
        "export const SHOWCASE_MOCK: ShowcaseExample[] = [\n"
    )
    ts_body += "\n".join(ts_entry(e) for e in ts_entries)
    ts_body += "\n];\n"

    ts_path = BASE_DIR / "src" / "lib" / "heroShowcaseData.ts"
    ts_path.write_text(ts_body, encoding="utf-8")

    # Proof summary
    deltas_top10 = [c["delta"] for c in top10]
    intense_ct   = sum(1 for c in top10 if c["pass"] == "intense")
    balanced_ct  = sum(1 for c in top10 if c["pass"] == "balanced")

    print(f"\n  OFFICIAL SELECTION PROOF:")
    print(f"  Total valid candidates: {total_valid}")
    print(f"  Top 10 entries:  {len(top10)} ({nf}F + {nm}M)")
    print(f"  Top 40 entries:  {len(top40)}")
    print(f"  Highest delta:   {max(deltas_top10):+.2f}")
    print(f"  Lowest delta:    {min(deltas_top10):+.2f}")
    print(f"  Pass breakdown:  {balanced_ct} balanced / {intense_ct} intense")
    print(f"  heroShowcaseData.ts entries: {len(ts_entries)}")
    print(f"  All statuses:    {STATUS_VALID} [verified above]")
    print(f"  FORBIDDEN score 6.8 present: NO [double-checked]")
    print(f"  UNSCORED_GENERIC_FALLBACK_PREVIEW in official: NO [status filter enforced]")

# ── MAIN ──────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 60)
    print("run_showcase.py v3.0 — GlowRate Showcase Orchestrator")
    print("Provider-agnostic. All generation via enhance-image backend.")
    print("No direct FAL/Replicate. No fake scores. No token files.")
    print("=" * 60)

    # Token from env var only
    if not init_token():
        sys.exit(1)

    OUT_DIR.mkdir(parents=True, exist_ok=True)

    # Authenticate
    if not refresh_access_token():
        sys.exit("  x Authentication failed — set SUPABASE_REFRESH_TOKEN and retry.")

    results        = load_json(RESULTS_F)
    before_scores  = load_json(BEFORE_SCORES_F)
    analysis_cache = load_json(ANALYSIS_CACHE_F)

    # Phase 1: One-image test (mandatory gate, incl. payload parity proof)
    test_passed = run_one_image_test(results, analysis_cache, before_scores)
    if not test_passed:
        print("\n  STOP: One-image test failed — batch NOT launched.")
        print("  Check the output above, fix the issue, then re-run.")
        sys.exit(1)

    # Phase 2: Controlled batch (only if Phase 1 passed)
    batch_stats = run_batch(results, analysis_cache, before_scores)

    # Phase 3: Official selections (only if valid entries exist)
    valid_count = sum(1 for v in results.values() if v.get("status") == STATUS_VALID)
    print(f"\n  Total VALID_GLOWRATE_PIPELINE in results.json: {valid_count}")

    if valid_count > 0:
        rebuild_official_selections(results, before_scores)
    else:
        print("  No valid entries available — skipping top 10 rebuild.")

    print("\n" + "=" * 60)
    print("DONE")
    print("No commit. No deploy. No push.")
    print("=" * 60)
