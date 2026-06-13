#!/usr/bin/env python3
"""
Step 1 — Analyze original (before) images to get real before-scores + sub-scores.
Step 2 — Analyze the best after images from showcase_output.
Step 3 — Compute delta, select TOP 12 unique people, copy to TOP_12 folder.

Usage:
    python analyze_scores.py <YOUR_JWT_TOKEN>
"""
import base64, json, sys, io, shutil
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

try:
    import requests
except ImportError:
    sys.exit("pip install requests")

if len(sys.argv) < 2:
    sys.exit("Usage: python analyze_scores.py <JWT_TOKEN>")

TOKEN        = sys.argv[1]
SUPABASE_URL = "https://edokwhbnurvgirjtzmyf.supabase.co"
ANALYZE_URL  = f"{SUPABASE_URL}/functions/v1/analyze-image"

BASE_DIR    = Path(r"C:\Users\Utilisateur\Desktop\glow-up-genius-73-8783c7eb")
PROFIL_DIR  = BASE_DIR / "Profil"
SELFIES_DIR = BASE_DIR / "selfies"
OUT_DIR     = BASE_DIR / "showcase_output"
RESULTS_F   = OUT_DIR / "results.json"
SCORES_F    = OUT_DIR / "scores.json"
TOP12_DIR   = BASE_DIR / "TOP 12"
PUBLIC_DIR  = BASE_DIR / "public" / "assets" / "examples"

HEADERS = {
    "Content-Type":  "application/json",
    "Authorization": f"Bearer {TOKEN}",
}

# ── HELPERS ───────────────────────────────────────────────────────────────────
def img_to_b64(path: Path) -> str:
    raw  = path.read_bytes()
    mime = 'image/jpeg' if path.suffix.lower() in ('.jpg', '.jpeg') else 'image/png'
    return f"data:{mime};base64,{base64.b64encode(raw).decode()}"

def analyze(img_path: Path) -> dict | None:
    print(f"  Analyzing {img_path.parent.name}/{img_path.name}...")
    b64 = img_to_b64(img_path)
    payload = {
        "imageBase64":  b64,
        "category":     "Selfie/Portrait",
        "subCategory":  "full image",
        "language":     "fr",
    }
    try:
        r = requests.post(ANALYZE_URL, headers=HEADERS, json=payload, timeout=120)
        if r.status_code == 401:
            print("  x TOKEN EXPIRED - re-authenticate")
            sys.exit(1)
        r.raise_for_status()
        data = r.json()
        return data
    except Exception as e:
        print(f"  x Error: {e}")
        return None

def extract_scores(data: dict) -> dict:
    """Extract final_score and quantum sub-scores from analyze-image response."""
    result = {"final_score": None, "sub_scores": {}, "category_scores": {}}
    if not data:
        return result

    # final_score is at top level (v24.1 aligns legacy + quantum)
    result["final_score"] = data.get("final_score")

    # quantum_scores: { identity: { score, skin_tone, skin_texture, ... }, theme: {...}, ... }
    qs = data.get("quantum_scores") or {}
    for cat_key, cat_data in qs.items():
        if not isinstance(cat_data, dict):
            continue
        cat_score = cat_data.get("score")
        if cat_score is not None:
            result["category_scores"][cat_key] = round(float(cat_score), 2)
        for sub_key, sub_val in cat_data.items():
            if sub_key == "score":
                continue
            if isinstance(sub_val, (int, float)):
                result["sub_scores"][f"{cat_key}.{sub_key}"] = round(float(sub_val), 2)

    return result

# Sub-score friendly names + icons for the showcase
SUB_LABELS = {
    "identity.skin_tone":           ("Skin Tone",       "Palette"),
    "identity.skin_texture":        ("Skin Texture",    "Scan"),
    "identity.facial_features":     ("Facial Features", "User"),
    "identity.osteological":        ("Bone Structure",  "Scan"),
    "theme.color_harmony":          ("Color Harmony",   "Palette"),
    "theme.atmosphere":             ("Atmosphere",      "Sun"),
    "theme.background_coherence":   ("Background",      "Image"),
    "theme.style_coherence":        ("Style",           "Sparkles"),
    "aesthetics.visual_pop":        ("Visual Pop",      "Sparkles"),
    "aesthetics.sharpness":         ("Sharpness",       "Crosshair"),
    "aesthetics.lighting_quality":  ("Lighting",        "Sun"),
    "aesthetics.composition":       ("Composition",     "Layout"),
    "technical.noise_grain":        ("Noise/Grain",     "Zap"),
    "technical.color_accuracy":     ("Color Accuracy",  "Palette"),
    "technical.dynamic_range":      ("Dynamic Range",   "Sun"),
    "technical.focus_clarity":      ("Focus Clarity",   "Eye"),
}

# ── MAIN ──────────────────────────────────────────────────────────────────────
if __name__ == '__main__':

    # Load existing pipeline results
    results = json.loads(RESULTS_F.read_text(encoding='utf-8'))

    # Load or init scores cache
    scores_cache = {}
    if SCORES_F.exists():
        scores_cache = json.loads(SCORES_F.read_text(encoding='utf-8'))

    # ── STEP 1: Analyze all 19 original images ────────────────────────────────
    print("\n=== STEP 1: Analyzing original (before) images ===")
    originals = []
    for d in [PROFIL_DIR, SELFIES_DIR]:
        for f in sorted(d.iterdir()):
            if f.suffix.lower() in ('.png', '.jpg', '.jpeg'):
                originals.append(f)

    for img in originals:
        key = f"before_{img.parent.name}_{img.name}"
        if key in scores_cache and scores_cache[key].get("final_score"):
            print(f"  skip (cached) {img.parent.name}/{img.name}")
            continue
        data = analyze(img)
        if data:
            scores_cache[key] = {"raw": data, **extract_scores(data)}
            SCORES_F.write_text(json.dumps(scores_cache, indent=2, ensure_ascii=False), encoding='utf-8')

    # ── STEP 2: Analyze top after images (best per person) ────────────────────
    print("\n=== STEP 2: Analyzing after images (best per person) ===")

    # For each person (source+image), pick the best result across medium+intense
    best_per_person: dict[str, dict] = {}
    for key, entry in results.items():
        if not entry.get('done') or not entry.get('best_score'):
            continue
        person_id = f"{entry['source']}_{entry['image']}"
        if (person_id not in best_per_person
                or entry['best_score'] > best_per_person[person_id]['best_score']):
            best_per_person[person_id] = entry

    for person_id, entry in best_per_person.items():
        after_rel = entry['variants'][0]['file']
        after_path = BASE_DIR / after_rel.replace('\\', '/')
        akey = f"after_{entry['source']}_{entry['image']}_{entry['pass']}"
        if akey in scores_cache and scores_cache[akey].get("final_score"):
            print(f"  skip (cached) {person_id}/{entry['pass']}")
            continue
        if not after_path.exists():
            print(f"  x missing: {after_path}")
            continue
        data = analyze(after_path)
        if data:
            scores_cache[akey] = {"raw": data, **extract_scores(data)}
            SCORES_F.write_text(json.dumps(scores_cache, indent=2, ensure_ascii=False), encoding='utf-8')

    # ── STEP 3: Compute deltas and select TOP 12 ─────────────────────────────
    print("\n=== STEP 3: Computing deltas and selecting TOP 12 ===")

    candidates = []
    for person_id, entry in best_per_person.items():
        bkey = f"before_{entry['source']}_{entry['image']}"
        akey = f"after_{entry['source']}_{entry['image']}_{entry['pass']}"

        before_data = scores_cache.get(bkey, {})
        after_data  = scores_cache.get(akey, {})

        before_fs = before_data.get("final_score")
        after_fs  = after_data.get("final_score") or entry.get("best_score")

        if before_fs is None or after_fs is None:
            print(f"  skip {person_id}: missing scores (before={before_fs}, after={after_fs})")
            continue

        delta = after_fs - before_fs

        # Compute per-sub-score deltas
        before_subs = before_data.get("sub_scores", {})
        after_subs  = after_data.get("sub_scores", {})
        sub_deltas  = {}
        for k in set(list(before_subs.keys()) + list(after_subs.keys())):
            b = before_subs.get(k, 0)
            a = after_subs.get(k, 0)
            if b and a:
                sub_deltas[k] = round(a - b, 2)

        # Pick top 4 most improved sub-scores
        top_subs = sorted(sub_deltas.items(), key=lambda x: x[1], reverse=True)[:4]

        # Resolve after image path
        after_rel  = entry['variants'][0]['file']
        after_path = BASE_DIR / after_rel.replace('\\', '/')
        before_path = BASE_DIR / entry['before'].replace('\\', '/')

        candidates.append({
            "person_id":    person_id,
            "source":       entry["source"],
            "image":        entry["image"],
            "pass":         entry["pass"],
            "intensity":    entry["intensity"],
            "before_score": round(before_fs, 1),
            "after_score":  round(after_fs, 1),
            "delta":        round(delta, 2),
            "sub_deltas":   sub_deltas,
            "top_subs":     top_subs,
            "before_path":  str(before_path),
            "after_path":   str(after_path),
        })

    # Sort by delta descending, take top 12 unique people
    candidates.sort(key=lambda x: x["delta"], reverse=True)
    top12 = []
    seen_people = set()
    for c in candidates:
        pid = c["person_id"]
        if pid in seen_people:
            continue
        seen_people.add(pid)
        top12.append(c)
        if len(top12) == 12:
            break

    print(f"\nTOP 12 selected:")
    for i, c in enumerate(top12, 1):
        print(f"  {i:2}. {c['person_id']:20} {c['pass']:8} delta={c['delta']:+.2f} ({c['before_score']} -> {c['after_score']})")

    # ── STEP 4: Copy to TOP 12 folder ─────────────────────────────────────────
    print("\n=== STEP 4: Copying to TOP 12 folder ===")
    TOP12_DIR.mkdir(exist_ok=True)
    for f in TOP12_DIR.iterdir():
        if f.is_file():
            f.unlink()

    # Also prep public/assets/examples
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    for f in PUBLIC_DIR.iterdir():
        if f.is_file():
            f.unlink()

    ts_entries = []
    for i, c in enumerate(top12, 1):
        slug = f"{i:02d}_{c['source']}_{c['image'].replace('.png','')}"
        bp   = Path(c['before_path'])
        ap   = Path(c['after_path'])

        # Copy to TOP 12
        shutil.copy2(bp, TOP12_DIR / f"{slug}_before.png")
        shutil.copy2(ap, TOP12_DIR / f"{slug}_after.png")

        # Copy to public for the app
        before_pub = PUBLIC_DIR / f"{slug}_before.png"
        after_pub  = PUBLIC_DIR / f"{slug}_after.png"
        shutil.copy2(bp, before_pub)
        shutil.copy2(ap, after_pub)

        # Build criteria list for heroShowcaseData
        criteria = []
        for sub_key, gain in c["top_subs"]:
            if sub_key in SUB_LABELS:
                label, icon = SUB_LABELS[sub_key]
                criteria.append({
                    "key":     sub_key.replace(".", "_"),
                    "label":   label,
                    "gainPts": gain,
                    "icon":    icon,
                })

        ts_entries.append({
            "id":          f"case-{i:02d}",
            "beforeImage": f"/assets/examples/{slug}_before.png",
            "afterImage":  f"/assets/examples/{slug}_after.png",
            "beforeScore": c["before_score"],
            "afterScore":  c["after_score"],
            "totalGain":   min(round(c["delta"], 1), 3.0),
            "criteria":    criteria,
        })

    # ── STEP 5: Generate heroShowcaseData.ts ─────────────────────────────────
    print("\n=== STEP 5: Writing heroShowcaseData.ts ===")

    def ts_criterion(cr: dict) -> str:
        return (f"      {{ key: '{cr['key']}', label: '{cr['label']}', "
                f"gainPts: {cr['gainPts']}, icon: '{cr['icon']}' }}")

    def ts_entry(e: dict) -> str:
        lines = [
            f"  {{",
            f"    id: '{e['id']}',",
            f"    beforeImage: '{e['beforeImage']}',",
            f"    afterImage:  '{e['afterImage']}',",
            f"    beforeScore: {e['beforeScore']},",
            f"    afterScore:  {e['afterScore']},",
            f"    totalGain:   {e['totalGain']},",
            f"    criteria: [",
        ]
        for cr in e['criteria']:
            lines.append(f"{ts_criterion(cr)},")
        lines.append("    ],")
        lines.append("  },")
        return "\n".join(lines)

    ts_content = (
        "// Real before/after data — AI-generated illustrative examples\n"
        "// Generated by analyze_scores.py\n"
        "export interface ShowcaseCriterion {\n"
        "  key: string;\n"
        "  label: string;\n"
        "  gainPts: number;\n"
        "  icon: string;\n"
        "}\n"
        "\n"
        "export interface ShowcaseExample {\n"
        "  id: string;\n"
        "  beforeImage: string;\n"
        "  afterImage: string;\n"
        "  beforeScore: number; // 0-10\n"
        "  afterScore: number;  // 0-10\n"
        "  totalGain: number;   // capped at 3.0 for display\n"
        "  criteria: ShowcaseCriterion[];\n"
        "}\n"
        "\n"
        "export const SHOWCASE_MOCK: ShowcaseExample[] = [\n"
    )
    ts_content += "\n".join(ts_entry(e) for e in ts_entries)
    ts_content += "\n];\n"

    ts_path = BASE_DIR / "src" / "lib" / "heroShowcaseData.ts"
    ts_path.write_text(ts_content, encoding='utf-8')
    print(f"  Written: {ts_path.relative_to(BASE_DIR)}")

    print("\n=== DONE ===")
    print(f"TOP 12 files: {TOP12_DIR}")
    print(f"Public assets: {PUBLIC_DIR}")
    print(f"heroShowcaseData.ts updated with {len(ts_entries)} entries")
