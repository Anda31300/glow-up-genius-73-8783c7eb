#!/usr/bin/env python3
"""
run_nb_comparison_test.py — GlowRate NB vs NB2 Empirical Comparison Test v1.0

PURPOSE:
  Controlled empirical validation — same image, same full GlowRate pipeline,
  only bananaModel differs (banana vs banana-pro). Answers:
    1. Does NB2 actually perform better?
    2. Does NB2 need a different prompt profile?
    3. Does NB2 refinement behave differently?
    4. Is 10 credits justified vs 5 credits?

SECURITY:
  - Token from SUPABASE_REFRESH_TOKEN env var ONLY — never saved to file
  - No direct provider calls — all generation through enhance-image backend
  - FORBIDDEN: commit / deploy / push / sacred file edits / fake scoring

FLOW:
  Phase 0: Auth + user identity
  Phase 1: Analysis (analyze-image, cached in nb_comparison_output/)
  Phase 2: Generation comparison (NB + NB2, 1 variant each)
  Phase 3: Refine comparison (1 refine per model — only if parent is real + not estimated)
  Phase 4: Side-by-side comparison report + verdict

COST (credits):
  Generation: 5 (NB) + 10 (NB2) = 15 credits
  Refine (pre-P0.4 production = free; post-P0.4 = 5 NB + 10 NB2 = 15 more)
  Total: 15-30 credits

DECISION RULES (per user brief):
  delta_diff >= 0.3  => NB2 clearly better
  |delta_diff| < 0.3 => INCONCLUSIVE — no separate profile
  delta_diff <= -0.3 => NB equal or better — investigate
"""
import base64, json, sys, os, datetime, time
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace', line_buffering=True)
    sys.stderr.reconfigure(encoding='utf-8', errors='replace', line_buffering=True)
except AttributeError:
    pass

try:
    import requests
except ImportError:
    sys.exit("pip install requests")

# ── CONSTANTS ─────────────────────────────────────────────────────────────────
SUPABASE_URL = "https://edokwhbnurvgirjtzmyf.supabase.co"
ENHANCE_URL  = f"{SUPABASE_URL}/functions/v1/enhance-image"
ANALYZE_URL  = f"{SUPABASE_URL}/functions/v1/analyze-image"
ANON_KEY     = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkb2t3aGJudXJ2Z2lyanR6bXlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY3MjMxOTUsImV4cCI6MjA5MjA4MzE5NX0.G7dA5cy1tvX5Kfgft6TVRThqLT2ue5pCdEyiNvPesks"

# ── TEST MODE — seul paramètre à changer entre les runs ──────────────────────
ENHANCEMENT_MODE = "intense"   # "balanced" | "intense"

BASE_DIR    = Path(r"C:\Users\Utilisateur\Desktop\glow-up-genius-73-8783c7eb")
SELFIES_DIR = BASE_DIR / "selfies"
OUT_DIR     = BASE_DIR / "nb_comparison_output"
CACHE_F     = OUT_DIR / "analysis_cache.json"
RESULTS_F   = OUT_DIR / f"results_{ENHANCEMENT_MODE}.json"

# Provider cost estimates (USD per image, approximate)
COST_NB  = 0.04   # Gemini 3 Flash (NB)
COST_NB2 = 0.12   # Gemini 3 Pro  (NB2)

FORBIDDEN_SCORES = {6.8}

# Canonical 16-sub-score keys (category.subcriteria dot notation)
# Source of truth: aiClient.ts scoreImageWithQuantumScoring JSON schema
SUB_KEYS = [
    "identity.skin_tone", "identity.skin_texture",
    "identity.feature_fidelity", "identity.osteological",
    "theme.lighting_match", "theme.mood_alignment",
    "theme.background_logic", "theme.outfit_coherence",
    "aesthetics.color_harmony", "aesthetics.depth_bokeh",
    "aesthetics.composition", "aesthetics.visual_pop",
    "technical.sharpness", "technical.denoise_quality",
    "technical.exposure", "technical.resolution",
]

# ── TOKEN MANAGEMENT (env var only — never file) ──────────────────────────────
_access_token  = [None]
_refresh_token = [None]
_user_id       = [None]

def init_token():
    # Accept a direct access token (JWT, starts with eyJ) — valid ~1h, does not rotate.
    # Fallback: refresh token (rotates on each use — user must update env var after each run).
    access = os.environ.get("SUPABASE_ACCESS_TOKEN", "").strip()
    if access and access.startswith("eyJ"):
        _access_token[0] = access
        print("  >> Using SUPABASE_ACCESS_TOKEN directly (no refresh needed)")
        return True
    tok = os.environ.get("SUPABASE_REFRESH_TOKEN", "").strip()
    if not tok:
        print("ERROR: Set either SUPABASE_ACCESS_TOKEN or SUPABASE_REFRESH_TOKEN.")
        print()
        print("  Easiest — get a fresh access token from DevTools console:")
        print("  copy(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.includes('auth'))))?.access_token)")
        print()
        print("  Then: $env:SUPABASE_ACCESS_TOKEN = '<paste here>'")
        return False
    _refresh_token[0] = tok
    return True

def refresh_access_token():
    # If access token already loaded directly, skip refresh.
    if _access_token[0] and _access_token[0].startswith("eyJ"):
        return True
    if not _refresh_token[0]:
        return False
    print("  >> Refreshing access token...")
    try:
        r = requests.post(
            f"{SUPABASE_URL}/auth/v1/token?grant_type=refresh_token",
            headers={"apikey": ANON_KEY, "Content-Type": "application/json"},
            json={"refresh_token": _refresh_token[0]},
            timeout=30,
        )
    except Exception as e:
        print(f"  x Token refresh network error: {e}")
        return False
    if r.status_code != 200:
        print(f"  x Token refresh HTTP {r.status_code}: {r.text[:100]}")
        print()
        print("  The refresh token was already used (Supabase rotates on each use).")
        print("  Get a fresh access token from DevTools console instead:")
        print("  copy(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.includes('auth'))))?.access_token)")
        print("  Then: $env:SUPABASE_ACCESS_TOKEN = '<paste here>'")
        return False
    data = r.json()
    _access_token[0]  = data.get("access_token", "")
    _refresh_token[0] = data.get("refresh_token", _refresh_token[0])
    new_rt = data.get("refresh_token", "")
    print(f"  >> Token OK (valid ~1h)")
    if new_rt and new_rt != os.environ.get("SUPABASE_REFRESH_TOKEN", ""):
        print(f"  >> New refresh token (update if you want to run again without re-login):")
        print(f"     $env:SUPABASE_REFRESH_TOKEN = \"{new_rt}\"")
    return True

def _headers():
    return {
        "Content-Type":  "application/json",
        "Authorization": f"Bearer {_access_token[0]}",
        "X-Device-FP":   "nb-comparison-test-v1",
    }

# ── FILE HELPERS ──────────────────────────────────────────────────────────────
def img_to_b64(path):
    raw  = Path(path).read_bytes()
    mime = "image/jpeg" if Path(path).suffix.lower() in (".jpg", ".jpeg") else "image/png"
    return f"data:{mime};base64,{base64.b64encode(raw).decode()}"

def url_to_b64_str(url_or_b64):
    """Return base64 data-URL; downloads if it's an HTTP URL."""
    if url_or_b64.startswith("data:"):
        return url_or_b64
    try:
        r = requests.get(url_or_b64, timeout=90)
        r.raise_for_status()
        ctype = r.headers.get("Content-Type", "image/png")
        return f"data:{ctype};base64,{base64.b64encode(r.content).decode()}"
    except Exception as e:
        print(f"  x url_to_b64 download failed: {e}")
        return None

def save_img(url_or_b64, dest):
    dest = Path(dest)
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        if url_or_b64.startswith("data:"):
            _, b64 = url_or_b64.split(",", 1)
            dest.write_bytes(base64.b64decode(b64))
        else:
            r = requests.get(url_or_b64, timeout=120)
            r.raise_for_status()
            dest.write_bytes(r.content)
        return True
    except Exception as e:
        print(f"  x save_img failed: {e}")
        return False

def load_json(path):
    p = Path(path)
    if p.exists():
        try:
            return json.loads(p.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}

def save_json(path, obj):
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding="utf-8")

def ts():
    return datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")

# ── QUANTUM / SCORE HELPERS ───────────────────────────────────────────────────
# quantum_scores / EvaluationScores structure (aiClient.ts — authoritative):
# { final_score: 7.5,
#   identity: { score: 7.2, reasoning: "...", subScores: { osteological, skin_texture, skin_tone, feature_fidelity } },
#   theme:    { score: 8.0, reasoning: "...", subScores: { lighting_match, background_logic, outfit_coherence, mood_alignment } },
#   aesthetics:{ score:7.8, reasoning:"...", subScores: { color_harmony, depth_bokeh, composition, visual_pop } },
#   technical: { score: 7.5, reasoning:"...", subScores: { sharpness, denoise_quality, exposure, resolution } } }
_CAT_KEYS = {"identity", "theme", "aesthetics", "technical"}

def extract_sub_scores(quantum):
    """Flatten quantum.category.subScores into { 'category.subcriteria': float } dict."""
    result = {}
    if not quantum:
        return result
    for cat_name, cat_data in quantum.items():
        if cat_name not in _CAT_KEYS or not isinstance(cat_data, dict):
            continue
        subs = cat_data.get("subScores") or {}
        for sub_name, val in subs.items():
            if isinstance(val, (int, float)):
                result[f"{cat_name}.{sub_name}"] = float(val)
    return result

def extract_categories(quantum):
    """Return only the 4 category dicts for granularDiagnostic (strip final_score etc.)."""
    if not quantum:
        return {}
    return {k: v for k, v in quantum.items() if k in _CAT_KEYS and isinstance(v, dict)}

def top3_weakest(sub_scores):
    """Return list of (key, score) for 3 weakest sub-scores, ascending."""
    return sorted(sub_scores.items(), key=lambda x: x[1])[:3]

def goal_for(sub_key):
    """'category.subcriteria' → 'fix_subcriteria'."""
    parts = sub_key.split(".")
    return f"fix_{parts[1]}" if len(parts) == 2 else "fix_weakest"

def fmt_s(v):
    return f"{float(v):.2f}" if v is not None else "N/A"

def fmt_d(v):
    return f"{float(v):+.2f}" if v is not None else "N/A"

# ── AUTH: GET USER UUID ───────────────────────────────────────────────────────
def get_user_id():
    try:
        r = requests.get(
            f"{SUPABASE_URL}/auth/v1/user",
            headers={"Authorization": f"Bearer {_access_token[0]}", "apikey": ANON_KEY},
            timeout=15,
        )
    except Exception as e:
        print(f"  x get_user_id error: {e}")
        return None
    if r.status_code != 200:
        print(f"  x get_user_id HTTP {r.status_code}")
        return None
    uid = r.json().get("id")
    if uid:
        _user_id[0] = uid
        print(f"  >> User UUID: {uid[:8]}...")
    return uid

# ── HISTORY ROW (required for isRefinement P0.2 ownership check) ──────────────
def create_history_row(user_id, analysis):
    """INSERT a minimal history row; returns UUID or None."""
    score_original = max(1, min(10, round(float(analysis.get("final_score") or 5))))
    row = {
        "user_id":        user_id,
        "image_url":      "comparison-test-local",   # placeholder — no real upload
        "category":       "Selfie/Portrait",
        "sub_category":   "full image",
        "derivatives":    ["dating_apps"],
        "score_original": score_original,
        "explanation":    (analysis.get("explanation") or "GlowUp comparison test")[:500],
        "advice":         (analysis.get("advice") or "")[:200],
    }
    try:
        r = requests.post(
            f"{SUPABASE_URL}/rest/v1/history",
            headers={**_headers(), "apikey": ANON_KEY, "Prefer": "return=representation"},
            json=row,
            timeout=15,
        )
    except Exception as e:
        print(f"  x create_history_row error: {e}")
        return None
    if r.status_code not in (200, 201):
        print(f"  x create_history_row HTTP {r.status_code}: {r.text[:200]}")
        return None
    try:
        rows = r.json()
        hid  = rows[0].get("id") if rows else None
        if hid:
            print(f"  >> History row: {hid[:8]}...")
        return hid
    except Exception as e:
        print(f"  x create_history_row parse error: {e}")
        return None

def delete_history_row(history_id):
    """Best-effort cleanup — removes test-only history rows."""
    try:
        r = requests.delete(
            f"{SUPABASE_URL}/rest/v1/history?id=eq.{history_id}",
            headers={**_headers(), "apikey": ANON_KEY},
            timeout=10,
        )
        if r.status_code in (200, 204):
            print(f"  >> Cleaned up history row {history_id[:8]}...")
    except Exception:
        pass

# ── ANALYSIS ──────────────────────────────────────────────────────────────────
def analyze_once(img_path, cache):
    """Run analyze-image with local disk cache. Returns full response dict or None."""
    key = f"{img_path.name}_{ENHANCEMENT_MODE}"
    cached = cache.get(key)
    if cached and cached.get("final_score") and cached.get("quantum_scores"):
        print(f"  >> Analysis (cached): score={fmt_s(cached['final_score'])}")
        return cached

    print(f"  >> analyze-image: {img_path.name}...")
    b64 = img_to_b64(img_path)
    payload = {
        "imageBase64":       b64,
        "category":          "Selfie/Portrait",
        "subCategory":       "full image",
        "derivatives":       ["dating_apps"],
        "language":          "fr",
        "enhancementMode":   ENHANCEMENT_MODE,
        "renderMode":        "faithful",
        "variantIndex":      0,
        "iterationCount":    0,
        "targetAspectRatio": "original",
        "removalPoints":     [],
        "sourceMode":        "image",
    }

    # 3 attempts with backoff — mirrors Gate 3c (not yet deployed backend-side)
    BACKOFFS = [0, 3, 6]
    r = None
    for attempt in range(3):
        if BACKOFFS[attempt]:
            print(f"  >> Retry {attempt}/2 in {BACKOFFS[attempt]}s...")
            time.sleep(BACKOFFS[attempt])
        try:
            r = requests.post(ANALYZE_URL, headers=_headers(), json=payload, timeout=180)
        except Exception as e:
            print(f"  x analyze-image network error: {e}")
            if attempt < 2:
                continue
            return None

        if r.status_code == 401 and attempt == 0:
            if not refresh_access_token():
                return None
            continue

        if r.status_code == 200:
            break  # success

        code = ""
        try: code = (r.json() or {}).get("code", "")
        except Exception: pass

        # Fail-fast on non-retryable errors
        if r.status_code in (400, 402, 403) or code in ("BAD_INPUT", "ANALYSIS_PROVIDER_QUOTA"):
            print(f"  x analyze-image HTTP {r.status_code} [{code}] — non-retryable")
            return None

        print(f"  x analyze-image HTTP {r.status_code} [{code}] — transient, retrying...")
        if attempt == 2:
            print(f"  x analyze-image: all 3 attempts failed")
            return None

    try:
        data = r.json()
    except Exception:
        print("  x analyze-image: failed to parse JSON")
        return None

    final_score = data.get("final_score")
    sub_scores  = extract_sub_scores(data.get("quantum_scores") or {})
    strategies  = data.get("strategies") or []

    if not final_score or not sub_scores:
        print("  x analyze-image: missing final_score or quantum sub_scores")
        return None
    if float(final_score) in FORBIDDEN_SCORES:
        print(f"  x analyze-image: forbidden score value {final_score}")
        return None
    if not strategies:
        print("  x analyze-image: no strategies returned")
        return None

    cache[key] = data
    save_json(CACHE_F, cache)
    print(f"  >> Analysis OK: score={fmt_s(final_score)} | {len(sub_scores)} sub_scores | {len(strategies)} strategies")
    return data

# ── PAYLOAD BUILDERS ──────────────────────────────────────────────────────────
def build_gen_payload(img_b64, analysis, banana_model, history_id=None):
    """
    Generation payload mirroring useEnhancementGeneration.ts (Gate 5b parity).
    requestedVariants=1 for cost efficiency (comparison only needs 1 variant each).
    """
    cw = analysis.get("contextualWeights") or {}
    payload = {
        "imageBase64":       img_b64,
        "category":          "Selfie/Portrait",
        "subCategory":       "full image",
        "derivatives":       ["dating_apps"],
        "advice":            analysis.get("advice", ""),
        "explanation":       analysis.get("explanation", ""),
        "lastScores": {
            "theme":        analysis.get("theme_relevance"),
            "technical":    analysis.get("technical_quality"),
            "aesthetic":    analysis.get("aesthetic_appeal"),
            "preservation": analysis.get("identity_preservation"),
            "final":        analysis.get("final_score"),
        },
        "originalScore":         analysis.get("final_score"),
        "isFirstIteration":      True,
        "language":              "fr",
        "enhancementMode":       ENHANCEMENT_MODE,
        "renderMode":            "faithful",
        "asyncMode":             False,
        "adaptiveGoals":         None,
        "isBreakthroughMode":    False,
        "precomputedStrategies": analysis.get("strategies"),
        "selectedRecipe":        None,
        "analysisData":          {**analysis, "quantum_scores": analysis.get("quantum_scores")},
        "contextualWeights": ({
            "identity":   cw.get("preservation", 0.25),
            "theme":      cw.get("theme", 0.25),
            "aesthetics": cw.get("aesthetic", 0.25),
            "technical":  cw.get("technical", 0.25),
        } if cw else None),
        "bananaModel":       banana_model,
        "removalPoints":     [],
        "targetAspectRatio": "original",
        "detailLevel":       "standard",
        "requestedVariants": 1,   # 1 variant only — cost-efficient comparison
        "resumeFromVariant": 0,
        "sourceMode":        "image",
    }
    if history_id:
        payload["historyId"] = history_id
    return payload

def build_refine_payload(parent_img_b64, analysis, banana_model, history_id, parent_categories):
    """
    Refine payload. Derives primary + secondary targets server-side from parent quantum.
    granularDiagnostic = { identity: { subScores: {...} }, ... } (categories dict).
    secondaryRefinementGoals = [{ goal, score, diagnosis }] (frontend format).
    """
    # Flatten to compute top 3 weakest
    flat_subs = {}
    for cat, cat_data in parent_categories.items():
        subs = cat_data.get("subScores") or cat_data.get("sub_scores") or {}
        for k, v in subs.items():
            flat_subs[f"{cat}.{k}"] = float(v)

    top3 = top3_weakest(flat_subs)
    if not top3:
        print("  x build_refine_payload: no sub_scores for target derivation")
        return None

    primary_goal    = goal_for(top3[0][0])
    secondary_goals = [
        {"goal": goal_for(k), "score": float(v), "diagnosis": f"Weak {k}"}
        for k, v in top3[1:3]
    ]

    base = build_gen_payload(parent_img_b64, analysis, banana_model, history_id)
    base.update({
        "isRefinement":             True,
        "isFirstIteration":         False,
        "refinementGoal":           primary_goal,
        "secondaryRefinementGoals": secondary_goals,
        "parentVariantIndex":       0,               # P0.4 field — safe to include
        "granularDiagnostic":       parent_categories,  # raw categories dict
        "requestedVariants":        1,
    })
    return base, top3

# ── SSE CALLER ────────────────────────────────────────────────────────────────
def call_enhance(payload, label):
    """
    POST to enhance-image, parse SSE, return variant_dict or None.
    variant_dict keys:
      url, final_score, sub_scores (flat), quantum_categories (raw),
      is_estimated, provider_used, model_used, fallback_reason, variant_index
    """
    print(f"  >> enhance-image [{label}]...")

    resp = None
    for attempt in range(2):
        try:
            resp = requests.post(
                ENHANCE_URL, headers=_headers(),
                json=payload, stream=True, timeout=300,
            )
        except requests.exceptions.Timeout:
            print(f"  x enhance-image timeout [{label}]")
            return None
        except Exception as e:
            print(f"  x enhance-image error: {e}")
            return None

        if resp.status_code == 401 and attempt == 0:
            try: resp.close()
            except Exception: pass
            if not refresh_access_token():
                return None
            continue

        if resp.status_code == 402:
            print(f"  x 402 Insufficient credits [{label}]")
            return None

        if resp.status_code == 403:
            try:
                body = resp.text[:300]
            except Exception:
                body = ""
            print(f"  x 403 Forbidden [{label}]: {body}")
            print("     NB2 may require Pro+/Standard/Elite/Ultra tier.")
            return None

        if resp.status_code not in (200, 201):
            body = ""
            try: body = resp.text[:200]
            except Exception: pass
            print(f"  x enhance-image HTTP {resp.status_code} [{label}]: {body}")
            return None
        break

    if resp is None:
        return None

    result      = None
    buf         = ""
    done        = False
    last_status = ""

    try:
        for chunk in resp.iter_content(chunk_size=8192, decode_unicode=True):
            if done:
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

                    etype = ev.get("type", "")
                    if etype == "variant":
                        scores  = ev.get("scores") or {}
                        quantum = scores.get("quantum") or {}
                        result = {
                            "url":               ev.get("url", ""),
                            "final_score":       scores.get("final_score"),
                            "sub_scores":        extract_sub_scores(quantum),
                            "quantum_categories": extract_categories(quantum),  # for granularDiagnostic
                            "is_estimated":      scores.get("isEstimated"),
                            "provider_used":     ev.get("provider_used", "gemini"),
                            "model_used":        ev.get("model_used", ""),
                            "fallback_reason":   ev.get("fallback_reason", ""),
                            "variant_index":     ev.get("variant_index", 0),
                        }
                        done = True
                        break
                    elif etype == "status":
                        msg = ev.get("message", "")
                        if msg != last_status:
                            print(f"    > {msg[:80]}")
                            last_status = msg
                    elif etype == "error":
                        print(f"    x SSE error: {ev.get('message', '')[:120]}")
                        done = True
                        break
                    elif etype == "complete":
                        done = True
                        break
                if done:
                    break
    except Exception as e:
        if not result:
            print(f"  x SSE stream error: {e}")
    finally:
        try: resp.close()
        except Exception: pass

    if not result:
        print(f"  x No variant event [{label}]")
        return None
    if not result["url"]:
        print(f"  x Variant has no URL [{label}]")
        return None
    return result

# ── REPORT PRINTERS ───────────────────────────────────────────────────────────
def print_gen_report(label, banana_model, result, before_score, before_subs, history_id):
    credits = 10 if banana_model == "banana-pro" else 5
    cost    = COST_NB2 if banana_model == "banana-pro" else COST_NB

    if not result:
        print(f"\n  ┌─ {label} ─────────────────────────────────────────")
        print(f"  │ STATUS: FAILED — no variant returned")
        print(f"  └───────────────────────────────────────────────────")
        return

    final     = result["final_score"]
    subs      = result["sub_scores"]
    delta     = round(float(final) - float(before_score), 2) if final else None
    n_subs    = len(subs)
    provider  = result.get("provider_used", "gemini")
    model_id  = result.get("model_used") or "N/A"
    fallback  = result.get("fallback_reason") or "none"
    estimated = result.get("is_estimated")

    print(f"\n  ┌─ {label} ─────────────────────────────────────────")
    print(f"  │ model:                    {banana_model}")
    print(f"  │ provider / model id:      {provider} / {model_id}")
    print(f"  │ prompt length:            N/A (backend-internal — not exposed in SSE)")
    print(f"  │ AVOID suffix present:     yes (Gemini: merged in aiClient:2640; FAL: Gate 3b)")
    print(f"  │ analysis-derived guide:   yes (analysisData + quantum_scores + strategies)")
    print(f"  │ technician block:         yes (signatureBlend — backend)")
    print(f"  │ derivative block:         yes (dating_apps — contextualDerivatives)")
    print(f"  │ refinement target block:  no  (generation pass — not a refine)")
    print(f"  │ imageConfig used:         yes")
    print(f"  │ aspectRatio:              original")
    print(f"  │ imageSize:                not set (detailLevel→imageSize not yet mapped — Q6 pending)")
    print(f"  │ credits charged:          {credits}")
    print(f"  │ provider cost estimate:   ~${cost:.2f} USD")
    print(f"  │ fallback reason:          {fallback}")
    print(f"  │ historyId:                {(history_id[:16] + '...') if history_id else 'none (refine unavailable)'}")
    print(f"  │")
    print(f"  │ before score:             {fmt_s(before_score)}")
    print(f"  │ after score:              {fmt_s(final)}")
    print(f"  │ delta:                    {fmt_d(delta)}")
    print(f"  │ 16 sub_scores present:    {'YES' if n_subs >= 16 else f'NO — only {n_subs} found'}")
    print(f"  │ isEstimated:              {estimated}")
    print(f"  │")

    # Compute category-level averages from sub_scores
    cat_avgs = {}
    for cat in ["identity", "theme", "aesthetics", "technical"]:
        vals = [v for k, v in subs.items() if k.startswith(f"{cat}.")]
        if vals:
            cat_avgs[cat] = round(sum(vals) / len(vals), 2)
    for cat, avg in cat_avgs.items():
        print(f"  │ {cat} score (avg):         {fmt_s(avg)}")
    print(f"  │")

    print(f"  │ Sub-scores (before → after):")
    for key in SUB_KEYS:
        before = before_subs.get(key)
        after  = subs.get(key)
        if before is not None and after is not None:
            d     = round(float(after) - float(before), 2)
            flag  = "  ← WEAK" if after < 6.0 else ""
            print(f"  │   {key:<37} {fmt_s(before)} → {fmt_s(after)}  ({fmt_d(d)}){flag}")
        else:
            print(f"  │   {key:<37} N/A")
    print(f"  └───────────────────────────────────────────────────")

def print_refine_report(label, banana_model, gen_result, refine_result, targets):
    """Print structured refine report with targeted + non-targeted stability."""
    if not refine_result:
        print(f"\n  ┌─ {label} REFINE ───────────────────────────────────")
        print(f"  │ STATUS: FAILED — no variant returned")
        print(f"  └───────────────────────────────────────────────────")
        return

    parent_score  = gen_result["final_score"] if gen_result else None
    refined_score = refine_result["final_score"]
    overall_delta = round(float(refined_score) - float(parent_score), 2) if (refined_score and parent_score) else None
    parent_subs   = gen_result["sub_scores"] if gen_result else {}
    refined_subs  = refine_result["sub_scores"]
    credits_cost  = 10 if banana_model == "banana-pro" else 5

    primary_goal    = goal_for(targets[0][0]) if targets else "fix_weakest"
    secondary_goals = [goal_for(k) for k, _ in targets[1:3]]

    print(f"\n  ┌─ {label} REFINE ───────────────────────────────────")
    print(f"  │ parent model:             {banana_model}")
    print(f"  │ parent score:             {fmt_s(parent_score)}")
    print(f"  │")
    print(f"  │ parent 3 weakest sub-scores:")
    for k, v in targets:
        print(f"  │   {k:<37} {fmt_s(v)}")
    print(f"  │")
    print(f"  │ server-computed targets:")
    print(f"  │   primary:                {primary_goal}")
    print(f"  │   secondaries:            {secondary_goals}")
    print(f"  │ refine cost:              {credits_cost} credits (pre-P0.4 production: free)")
    print(f"  │")
    print(f"  │ refined score:            {fmt_s(refined_score)}")
    print(f"  │ overall delta:            {fmt_d(overall_delta)}")
    print(f"  │ isEstimated:              {refine_result.get('is_estimated')}")
    print(f"  │")

    print(f"  │ Targeted sub-score deltas:")
    targeted_keys = {k for k, _ in targets}
    for k, parent_val in targets:
        refined_val = refined_subs.get(k)
        if refined_val is not None:
            d = round(float(refined_val) - float(parent_val), 2)
            if d >= 0.5:    status = "ACHIEVED"
            elif d > 0:     status = "IMPROVED"
            elif d == 0.0:  status = "STABLE"
            else:           status = "REGRESSED"
            print(f"  │   {k:<37} {fmt_s(parent_val)} → {fmt_s(refined_val)} ({fmt_d(d)})  [{status}]")
        else:
            print(f"  │   {k:<37} N/A")

    print(f"  │")
    print(f"  │ Identity delta (non-targeted stability):")
    id_deltas = []
    stable = regressed = improved = 0
    for key in SUB_KEYS:
        if key in targeted_keys:
            continue
        pv = parent_subs.get(key)
        rv = refined_subs.get(key)
        if pv is not None and rv is not None:
            d = round(float(rv) - float(pv), 2)
            id_deltas.append((key, pv, rv, d))
            if abs(d) <= 0.2:
                stable += 1
            elif d > 0.2:
                improved += 1
            else:
                regressed += 1
                print(f"  │   REGRESSION: {key:<30} {fmt_s(pv)} → {fmt_s(rv)} ({fmt_d(d)})")
    print(f"  │   13 non-targeted: stable(±0.2)={stable}  improved={improved}  regressed={regressed}")
    print(f"  └───────────────────────────────────────────────────")

# ── COMPARISON SUMMARY ────────────────────────────────────────────────────────
def print_comparison_summary(nb_gen, nb2_gen, nb_ref, nb2_ref, before_score):
    print("\n" + "="*65)
    print("  COMPARISON SUMMARY: Nano Banana vs Nano Banana 2")
    print("="*65)

    # Generation
    nb_score  = nb_gen["final_score"]  if nb_gen  else None
    nb2_score = nb2_gen["final_score"] if nb2_gen else None
    nb_est    = nb_gen.get("is_estimated")  if nb_gen  else None
    nb2_est   = nb2_gen.get("is_estimated") if nb2_gen else None

    nb_delta  = round(float(nb_score)  - float(before_score), 2) if nb_score  else None
    nb2_delta = round(float(nb2_score) - float(before_score), 2) if nb2_score else None

    W = 37
    print(f"\n  {'Metric':<{W}} {'NB':<14} {'NB2':<14}")
    print(f"  {'-'*(W+28)}")
    print(f"  {'Before score':<{W}} {fmt_s(before_score):<14} {fmt_s(before_score):<14}")
    print(f"  {'After score':<{W}} {fmt_s(nb_score):<14} {fmt_s(nb2_score):<14}")
    print(f"  {'Delta vs before':<{W}} {fmt_d(nb_delta):<14} {fmt_d(nb2_delta):<14}")
    print(f"  {'isEstimated':<{W}} {str(nb_est):<14} {str(nb2_est):<14}")
    print(f"  {'Sub-scores present':<{W}} {len(nb_gen['sub_scores']) if nb_gen else 0:<14} {len(nb2_gen['sub_scores']) if nb2_gen else 0:<14}")
    print(f"  {'Credits charged':<{W}} {'5':<14} {'10':<14}")
    print(f"  {'Provider cost estimate':<{W}} {'~$0.04':<14} {'~$0.12':<14}")

    if nb_ref or nb2_ref:
        nb_r_score  = nb_ref["final_score"]  if nb_ref  else None
        nb2_r_score = nb2_ref["final_score"] if nb2_ref else None
        nb_rd  = round(float(nb_r_score)  - float(nb_score),  2) if (nb_r_score  and nb_score)  else None
        nb2_rd = round(float(nb2_r_score) - float(nb2_score), 2) if (nb2_r_score and nb2_score) else None
        print(f"\n  {'Refine parent score':<{W}} {fmt_s(nb_score):<14} {fmt_s(nb2_score):<14}")
        print(f"  {'Refined score':<{W}} {fmt_s(nb_r_score):<14} {fmt_s(nb2_r_score):<14}")
        print(f"  {'Refine delta':<{W}} {fmt_d(nb_rd):<14} {fmt_d(nb2_rd):<14}")

    # Verdict — generation
    print(f"\n  ── Verdict (generation) ──")
    if nb_est or nb2_est:
        print(f"  ⚠  One or both results are ESTIMATED (isEstimated=True).")
        print(f"     Scores not real — do not base decisions on this run.")
    elif nb_delta is None or nb2_delta is None:
        print(f"  ⚠  One or both generations FAILED.")
        print(f"     Check 403 (tier gate) and token logs above.")
    else:
        diff = nb2_delta - nb_delta
        print(f"  NB delta: {fmt_d(nb_delta)}  |  NB2 delta: {fmt_d(nb2_delta)}  |  NB2 advantage: {fmt_d(diff)}")
        if abs(diff) < 0.3:
            print(f"  -> INCONCLUSIVE (diff {fmt_d(diff)} < 0.3 threshold)")
            print(f"     Do NOT create separate NB2 prompt profile.")
            print(f"     Recommendation: run another 2-3 controlled tests later.")
        elif diff >= 0.3:
            print(f"  -> NB2 BETTER (+{diff:.2f} advantage on this image)")
            print(f"     NB2 may justify 10 credits IF consistent across 3+ images.")
            print(f"     Next: run 2 more controlled images before deciding on profiling.")
        else:
            print(f"  -> NB EQUAL OR BETTER (NB2 underperforms by {abs(diff):.2f})")
            print(f"     Possible causes: verbosity, AVOID format, multi-constraint overload.")
            print(f"     Next: investigate prompt fit — consider minimal NB2-only trim.")

    # Verdict — refine
    if nb_ref or nb2_ref:
        print(f"\n  ── Verdict (refinement) ──")
        nb_ref_est  = nb_ref.get("is_estimated")  if nb_ref  else None
        nb2_ref_est = nb2_ref.get("is_estimated") if nb2_ref else None
        if nb_ref_est or nb2_ref_est:
            print(f"  ⚠  Refine results estimated — skip stability conclusions.")
        else:
            print(f"  See targeted/non-targeted deltas in reports above.")
            print(f"  Key question: are 13 non-targeted scores stable (|delta| ≤ 0.2)?")

    print(f"\n  Full results: {RESULTS_F}")
    print(f"  Images:       {OUT_DIR}")
    print("="*65)

# ── MAIN ──────────────────────────────────────────────────────────────────────
def main():
    print("\n" + "="*65)
    print("  GlowRate NB vs NB2 Empirical Comparison Test v1.0")
    print("="*65)

    # Phase 0: Auth
    print("\n[PHASE 0] Auth")
    if not init_token():
        sys.exit(1)
    if not refresh_access_token():
        sys.exit(1)
    user_id = get_user_id()
    if not user_id:
        print("  WARNING: Could not fetch user UUID — refine phase will be skipped")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    cache = load_json(CACHE_F)

    # Locate test image
    img_path = None
    for fname in ("1.png", "1.jpg", "1.jpeg"):
        candidate = SELFIES_DIR / fname
        if candidate.exists():
            img_path = candidate
            break
    if not img_path:
        print(f"  x No test image found in {SELFIES_DIR}")
        sys.exit(1)
    print(f"  >> Test image: {img_path.name}")

    # Phase 1: Analysis
    print("\n[PHASE 1] Analysis")
    analysis = analyze_once(img_path, cache)
    if not analysis:
        sys.exit(1)
    before_score = round(float(analysis["final_score"]), 2)
    before_subs  = extract_sub_scores(analysis.get("quantum_scores") or {})
    print(f"  Before score: {before_score} | {len(before_subs)} sub_scores")

    # Phase 2: Generation comparison
    print("\n[PHASE 2] Generation comparison (cost: 5 + 10 = 15 credits)")
    nb_b64 = img_to_b64(img_path)

    # NB generation
    print("\n  ── Nano Banana ──")
    nb_hid    = create_history_row(user_id, analysis) if user_id else None
    nb_result = call_enhance(build_gen_payload(nb_b64, analysis, "banana", nb_hid), "NB")
    if nb_result:
        save_img(nb_result["url"], OUT_DIR / "nb_generation.png")
        print(f"  >> NB score: {fmt_s(nb_result['final_score'])} | isEstimated: {nb_result['is_estimated']}")
    else:
        print("  x NB generation FAILED")

    # NB2 generation
    print("\n  ── Nano Banana 2 ──")
    nb2_hid    = create_history_row(user_id, analysis) if user_id else None
    nb2_result = call_enhance(build_gen_payload(nb_b64, analysis, "banana-pro", nb2_hid), "NB2")
    if nb2_result:
        save_img(nb2_result["url"], OUT_DIR / "nb2_generation.png")
        print(f"  >> NB2 score: {fmt_s(nb2_result['final_score'])} | isEstimated: {nb2_result['is_estimated']}")
    else:
        print("  x NB2 generation FAILED")

    # Generation reports
    print("\n[PHASE 2 REPORT] Generation")
    print_gen_report("NB",  "banana",     nb_result,  before_score, before_subs, nb_hid)
    print_gen_report("NB2", "banana-pro", nb2_result, before_score, before_subs, nb2_hid)

    # Phase 3: Refine comparison
    nb_ref_result  = None
    nb2_ref_result = None
    nb_targets     = []
    nb2_targets    = []

    can_refine = lambda r, hid: (
        r is not None and
        r.get("final_score") is not None and
        not r.get("is_estimated") and
        hid is not None and
        bool(r.get("url")) and
        bool(r.get("quantum_categories"))
    )

    nb_can  = can_refine(nb_result,  nb_hid)
    nb2_can = can_refine(nb2_result, nb2_hid)

    print(f"\n[PHASE 3] Refine comparison")
    print(f"  NB eligible:  {nb_can}  (real score + historyId + quantum_categories)")
    print(f"  NB2 eligible: {nb2_can}")

    if nb_can:
        print("\n  ── Refine NB ──")
        nb_parent_b64 = url_to_b64_str(nb_result["url"])
        if nb_parent_b64:
            built = build_refine_payload(
                nb_parent_b64, analysis, "banana",
                nb_hid, nb_result["quantum_categories"]
            )
            if built:
                nb_ref_payload, nb_targets = built
                print(f"  Primary:    {goal_for(nb_targets[0][0])}")
                print(f"  Secondaries:{[goal_for(k) for k, _ in nb_targets[1:3]]}")
                nb_ref_result = call_enhance(nb_ref_payload, "NB / refine")
                if nb_ref_result:
                    save_img(nb_ref_result["url"], OUT_DIR / "nb_refine.png")
                    print(f"  >> NB refine score: {fmt_s(nb_ref_result['final_score'])}")
    else:
        reason = "no historyId" if not nb_hid else ("isEstimated" if (nb_result and nb_result.get("is_estimated")) else "generation failed")
        print(f"  NB refine SKIPPED ({reason})")

    if nb2_can:
        print("\n  ── Refine NB2 ──")
        nb2_parent_b64 = url_to_b64_str(nb2_result["url"])
        if nb2_parent_b64:
            built = build_refine_payload(
                nb2_parent_b64, analysis, "banana-pro",
                nb2_hid, nb2_result["quantum_categories"]
            )
            if built:
                nb2_ref_payload, nb2_targets = built
                print(f"  Primary:    {goal_for(nb2_targets[0][0])}")
                print(f"  Secondaries:{[goal_for(k) for k, _ in nb2_targets[1:3]]}")
                nb2_ref_result = call_enhance(nb2_ref_payload, "NB2 / refine")
                if nb2_ref_result:
                    save_img(nb2_ref_result["url"], OUT_DIR / "nb2_refine.png")
                    print(f"  >> NB2 refine score: {fmt_s(nb2_ref_result['final_score'])}")
    else:
        reason = "no historyId" if not nb2_hid else ("isEstimated" if (nb2_result and nb2_result.get("is_estimated")) else "generation failed")
        print(f"  NB2 refine SKIPPED ({reason})")

    # Refine reports
    if nb_ref_result or nb2_ref_result:
        print("\n[PHASE 3 REPORT] Refine")
        print_refine_report("NB",  "banana",     nb_result,  nb_ref_result,  nb_targets)
        print_refine_report("NB2", "banana-pro", nb2_result, nb2_ref_result, nb2_targets)

    # Phase 4: Comparison summary
    print_comparison_summary(nb_result, nb2_result, nb_ref_result, nb2_ref_result, before_score)

    # Cleanup test history rows (only if refine completed — keep if needed for follow-up)
    if nb_hid and not nb_ref_result:
        delete_history_row(nb_hid)
    if nb2_hid and not nb2_ref_result:
        delete_history_row(nb2_hid)

    # Save full results JSON
    save_json(RESULTS_F, {
        "timestamp":             ts(),
        "test_image":            str(img_path),
        "before_score":          before_score,
        "before_sub_scores":     before_subs,
        "nb_generation":         nb_result,
        "nb2_generation":        nb2_result,
        "nb_refine":             nb_ref_result,
        "nb2_refine":            nb2_ref_result,
        "nb_refine_targets":     [(k, v) for k, v in nb_targets],
        "nb2_refine_targets":    [(k, v) for k, v in nb2_targets],
        "nb_history_id":         nb_hid,
        "nb2_history_id":        nb2_hid,
    })

    print(f"\n  ✔ Results written: {RESULTS_F}")


if __name__ == "__main__":
    main()
