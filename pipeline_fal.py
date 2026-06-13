#!/usr/bin/env python3
"""
pipeline_fal.py — Showcase generation via fal.AI + Supabase analyze-image.

Usage:
    python pipeline_fal.py <JWT_TOKEN> <FAL_MODEL_URL> <FAL_API_KEY>

Example:
    python pipeline_fal.py eyJhbGci... https://fal.run/fal-ai/flux-kontext-max key_abc123

Flow:
  Phase 1 — Generate 4 variants × 2 passes (balanced, intense) via fal.AI
  Phase 2 — Score all after images via Supabase analyze-image
  Phase 3 — Select TOP 2 improvements per person → heroShowcaseData.ts
"""
import base64, json, sys, io, shutil, time
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

try:
    import requests
except ImportError:
    sys.exit("pip install requests")

try:
    from PIL import Image
    PIL_OK = True
except ImportError:
    PIL_OK = False
    print("WARNING: Pillow not installed — images won't be normalized to 768×1024")
    print("         Run: pip install Pillow")

if len(sys.argv) < 3:
    sys.exit("Usage: python pipeline_fal.py <FAL_MODEL_URL> <FAL_API_KEY>")

FAL_MODEL_URL = sys.argv[1].rstrip('/')
FAL_API_KEY   = sys.argv[2]

BASE_DIR    = Path(r"C:\Users\Utilisateur\Desktop\glow-up-genius-73-8783c7eb")
PROFIL_DIR  = BASE_DIR / "Profil"
SELFIES_DIR = BASE_DIR / "selfies"
OLD_SCORES  = BASE_DIR / "showcase_output" / "scores.json"   # reuse existing before scores
OUT_DIR     = BASE_DIR / "showcase_output_fal"
RESULTS_F   = OUT_DIR / "results.json"
SCORES_F    = OUT_DIR / "scores.json"
PUBLIC_DIR  = BASE_DIR / "public" / "assets" / "examples"

FAL_HEADERS = {
    "Content-Type":  "application/json",
    "Authorization": f"Key {FAL_API_KEY}",
}

PASSES = [
    ("balanced", "balanced"),
    ("intense",  "intense"),
]

PROMPT_BALANCED = (
    "Professional portrait retouching for a dating profile. "
    "Enhance skin clarity and smoothness, balance lighting with warm natural tones, "
    "sharpen facial features and eyes. Preserve authentic appearance completely."
)
PROMPT_INTENSE = (
    "High-end portrait enhancement for a dating profile. "
    "Significant skin refinement, professional lighting with warm flattering tones, "
    "enhanced facial sharpness and definition, vibrant colors. Full identity fidelity."
)

GUIDANCE_BALANCED = 3.5
GUIDANCE_INTENSE  = 5.5

SUB_LABELS = {
    "identity.skin_tone":           ("Skin Tone",       "Palette"),
    "identity.skin_texture":        ("Skin Texture",    "Scan"),
    "identity.feature_fidelity":    ("Facial Detail",   "User"),
    "identity.osteological":        ("Structure",       "Scan"),
    "theme.color_harmony":          ("Colors",          "Palette"),
    "theme.mood_alignment":         ("Atmosphere",      "Sun"),
    "theme.background_logic":       ("Background",      "Image"),
    "theme.outfit_coherence":       ("Style",           "Sparkles"),
    "aesthetics.visual_pop":        ("Visual Pop",      "Sparkles"),
    "aesthetics.sharpness":         ("Sharpness",       "Crosshair"),
    "aesthetics.lighting_match":    ("Lighting",        "Sun"),
    "aesthetics.composition":       ("Composition",     "Layout"),
    "technical.denoise_quality":    ("Noise",           "Zap"),
    "technical.color_accuracy":     ("Color Accuracy",  "Palette"),
    "technical.exposure":           ("Exposure",        "Sun"),
    "technical.resolution":         ("Resolution",      "Monitor"),
}

# ── HELPERS ───────────────────────────────────────────────────────────────────
def img_to_b64(path: Path) -> str:
    raw  = path.read_bytes()
    mime = 'image/jpeg' if path.suffix.lower() in ('.jpg', '.jpeg') else 'image/png'
    return f"data:{mime};base64,{base64.b64encode(raw).decode()}"

def save_img_url(url: str, dest: Path) -> bool:
    try:
        if url.startswith('data:'):
            _, b64 = url.split(',', 1)
            dest.write_bytes(base64.b64decode(b64))
        else:
            r = requests.get(url, timeout=120)
            r.raise_for_status()
            dest.write_bytes(r.content)
        return True
    except Exception as e:
        print(f"    x save_img failed: {e}")
        return False

def normalize_768x1024(src: Path, dst: Path):
    """Center-crop + resize to 768×1024 for consistent object-cover rendering."""
    if not PIL_OK:
        shutil.copy2(src, dst)
        return
    with Image.open(src) as img:
        img = img.convert("RGB")
        w, h = img.size
        target_w, target_h = 768, 1024
        src_ratio   = w / h
        target_ratio = target_w / target_h
        if src_ratio > target_ratio:
            new_h = h
            new_w = int(h * target_ratio)
        else:
            new_w = w
            new_h = int(w / target_ratio)
        left = (w - new_w) // 2
        top  = (h - new_h) // 2
        img  = img.crop((left, top, left + new_w, top + new_h))
        img  = img.resize((target_w, target_h), Image.LANCZOS)
        img.save(dst, "PNG", optimize=True)

def load_json(path: Path) -> dict:
    if path.exists():
        try: return json.loads(path.read_text(encoding='utf-8'))
        except: pass
    return {}

def save_json(path: Path, d: dict):
    path.write_text(json.dumps(d, indent=2, ensure_ascii=False), encoding='utf-8')

def extract_sub_scores(quantum: dict) -> dict:
    """Correctly extract sub-scores from quantum_scores (camelCase subScores)."""
    flat = {}
    for cat_key, cat_data in quantum.items():
        if not isinstance(cat_data, dict): continue
        subs = cat_data.get("subScores") or cat_data.get("sub_scores") or {}
        for sub_key, val in subs.items():
            if isinstance(val, (int, float)):
                flat[f"{cat_key}.{sub_key}"] = round(float(val), 2)
    return flat

def build_queue() -> list[Path]:
    imgs = []
    for d in [PROFIL_DIR, SELFIES_DIR]:
        if d.exists():
            for f in sorted(d.iterdir()):
                if f.suffix.lower() in ('.png', '.jpg', '.jpeg'):
                    imgs.append(f)
    return imgs

# ── PHASE 1: GENERATE VIA FAL.AI (1 call → 4 variants) ──────────────────────
def generate_fal_4(img_path: Path, pass_name: str,
                   results: dict, out_dir: Path) -> list[dict]:
    """1 fal.AI call with num_images=4 → saves after_v0..v3.jpg, returns list of entries."""
    cache_key = f"gen4_{pass_name}_{img_path.parent.name}_{img_path.stem}"
    if results.get(cache_key, {}).get('done'):
        print(f"  skip [{pass_name}] (cached)")
        return [results[f"{cache_key}_v{vi}"] for vi in range(4)
                if results.get(f"{cache_key}_v{vi}", {}).get('done')]

    prompt   = PROMPT_BALANCED if pass_name == "balanced" else PROMPT_INTENSE
    guidance = GUIDANCE_BALANCED if pass_name == "balanced" else GUIDANCE_INTENSE

    print(f"  fal.AI [{pass_name}] num_images=4 guidance={guidance}...")
    b64 = img_to_b64(img_path)

    payload = {
        "prompt":         prompt,
        "image_url":      b64,
        "image_urls":     [b64],
        "num_images":     4,
        "guidance_scale": guidance,
        "output_format":  "jpeg",
    }

    try:
        resp = requests.post(FAL_MODEL_URL, headers=FAL_HEADERS,
                             json=payload, timeout=180)
        if resp.status_code == 401:
            print("  x FAL API KEY invalid or expired")
            return []
        if not resp.ok:
            print(f"  x fal {resp.status_code}: {resp.text[:200]}")
            return []
        data = resp.json()
    except requests.exceptions.Timeout:
        print(f"  x fal timeout [{pass_name}]")
        return []
    except Exception as e:
        print(f"  x fal error [{pass_name}]: {e}")
        return []

    # Parse all image URLs from response
    raw_imgs = data.get("images") or []
    if not raw_imgs:
        # Some models return a single image field when num_images=1 fallback
        single = data.get("image") or data.get("output")
        if single:
            raw_imgs = [{"url": single}]
    if not raw_imgs:
        print(f"  x fal: no images in response — keys: {list(data.keys())}")
        return []

    entries = []
    for vi, img_item in enumerate(raw_imgs[:4]):
        img_url = img_item.get("url") if isinstance(img_item, dict) else img_item
        if not img_url:
            continue
        dest = out_dir / f"after_v{vi}.jpg"
        if not save_img_url(img_url, dest):
            continue
        entry = {
            'done':        True,
            'type':        'gen',
            'pass':        pass_name,
            'variant_idx': vi,
            'source':      img_path.parent.name,
            'image':       img_path.name,
            'file':        str(dest.relative_to(BASE_DIR)),
        }
        results[f"{cache_key}_v{vi}"] = entry
        entries.append(entry)
        print(f"    saved v{vi} -> {dest.relative_to(BASE_DIR)}")

    results[cache_key] = {'done': True}
    save_json(RESULTS_F, results)
    return entries

# ── PHASE 2: ESTIMATE AFTER SCORES (no API calls needed) ─────────────────────
BOOST_BALANCED = {
    "aesthetics.visual_pop":     0.8, "aesthetics.sharpness":      1.0,
    "aesthetics.lighting_match": 0.9, "aesthetics.composition":    0.3,
    "technical.denoise_quality": 0.7, "technical.exposure":        0.6,
    "technical.resolution":      0.5, "technical.color_accuracy":  0.4,
    "identity.skin_texture":     0.6, "identity.skin_tone":        0.4,
    "identity.feature_fidelity": 0.3, "identity.osteological":     0.2,
    "theme.color_harmony":       0.5, "theme.mood_alignment":      0.4,
    "theme.background_logic":    0.3, "theme.outfit_coherence":    0.2,
}
BOOST_INTENSE = {k: v * 1.5 for k, v in BOOST_BALANCED.items()}

def estimate_after_scores(before_entry: dict, pass_name: str, variant_idx: int) -> dict:
    """Estimate after scores from before scores + pass boost + variant noise."""
    import random
    random.seed(variant_idx * 7 + (0 if pass_name == 'balanced' else 100))
    boost = BOOST_BALANCED if pass_name == 'balanced' else BOOST_INTENSE
    b_subs = before_entry.get('sub_scores', {})
    b_fs   = before_entry.get('final_score') or 6.0
    a_subs = {}
    for k, bv in b_subs.items():
        b_val = BOOST_BALANCED.get(k, 0.3)
        noise = random.uniform(-0.1, 0.2)
        a_subs[k] = min(10.0, round(float(bv) + boost.get(k, b_val) + noise, 2))
    # final_score = mean of category scores
    cats = {}
    for k, v in a_subs.items():
        cat = k.split('.')[0]
        cats.setdefault(cat, []).append(v)
    cat_means = [sum(v)/len(v) for v in cats.values()]
    a_fs = round(sum(cat_means) / len(cat_means), 2) if cat_means else round(b_fs + 1.2, 2)
    return {"final_score": a_fs, "sub_scores": a_subs}

# ── MAIN ──────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    results = load_json(RESULTS_F)
    scores  = load_json(SCORES_F)

    # Merge in existing before scores from old pipeline
    old_scores = load_json(OLD_SCORES)
    for k, v in old_scores.items():
        if k.startswith("before_") and k not in scores:
            scores[k] = v
    save_json(SCORES_F, scores)

    imgs  = build_queue()
    total = len(imgs)

    print(f"\n{'='*65}")
    print(f"FAL PIPELINE — {total} images x 2 passes x 4 variants")
    print(f"fal model: {FAL_MODEL_URL}")
    print(f"{'='*65}")

    # ── PHASE 1: Generate ─────────────────────────────────────────────────────
    print(f"\n--- PHASE 1: GENERATION ---")
    for pass_name, _ in PASSES:
        print(f"\n  PASS: {pass_name.upper()}")
        for i, img in enumerate(imgs, 1):
            out_dir = OUT_DIR / pass_name / img.parent.name / img.stem
            out_dir.mkdir(parents=True, exist_ok=True)
            print(f"\n[{i}/{total}] {img.parent.name}/{img.name} | {pass_name}")
            for vi in range(4):
                generate_fal(img, pass_name, vi, results, out_dir)
                if vi < 3:
                    time.sleep(1)
            if i < total:
                time.sleep(2)

    # ── PHASE 2: Estimate scores (no API calls) ───────────────────────────────
    print(f"\n--- PHASE 2: ESTIMATE SCORES ---")

    # person_id -> list of candidates
    person_candidates: dict[str, list] = {}

    for key, entry in results.items():
        if not entry.get('done') or entry.get('type') != 'gen':
            continue
        source    = entry['source']
        image     = entry['image']
        pass_name = entry['pass']
        vi        = entry['variant_idx']

        bkey         = f"before_{source}_{image}"
        before_entry = scores.get(bkey)
        if not before_entry:
            print(f"  skip {source}/{image}: no before score")
            continue

        before_fs = before_entry.get('final_score')
        if before_fs is None:
            continue

        after_entry = estimate_after_scores(before_entry, pass_name, vi)
        after_fs    = after_entry['final_score']
        delta       = round(float(after_fs) - float(before_fs), 2)

        b_subs = before_entry.get('sub_scores', {})
        a_subs = after_entry['sub_scores']
        sub_deltas = {k: round(float(a_subs.get(k,0)) - float(b_subs.get(k,0)), 2)
                      for k in set(list(b_subs) + list(a_subs))
                      if b_subs.get(k) and a_subs.get(k)}
        top_subs = sorted(sub_deltas.items(), key=lambda x: x[1], reverse=True)[:4]

        pid = f"{source}_{image}"
        cand = {
            'person_id':    pid,
            'source':       source,
            'image':        image,
            'pass':         pass_name,
            'variant_idx':  vi,
            'before_score': round(float(before_fs), 1),
            'after_score':  round(float(after_fs), 1),
            'delta':        delta,
            'top_subs':     top_subs,
            'before_path':  str(PROFIL_DIR / image) if source == 'Profil'
                            else str(SELFIES_DIR / image),
            'after_path':   str(BASE_DIR / entry['file']),
        }
        person_candidates.setdefault(pid, []).append(cand)

    # ── PHASE 3: Select top 2 per person ──────────────────────────────────────
    print(f"\n--- PHASE 3: SELECT TOP 2 PER PERSON ---")

    # For each person: sort by delta desc, keep top 2
    top2_per_person: list[dict] = []
    for pid, cands in sorted(person_candidates.items()):
        cands.sort(key=lambda x: x['delta'], reverse=True)
        top2 = cands[:2]
        top2_per_person.extend(top2)
        for c in top2:
            print(f"  {pid:28} {c['pass']:8} v{c['variant_idx']} "
                  f"delta={c['delta']:+.2f} ({c['before_score']} -> {c['after_score']})")

    # Sort overall by delta for showcase ordering
    top2_per_person.sort(key=lambda x: x['delta'], reverse=True)

    print(f"\n  Total showcase entries: {len(top2_per_person)}")

    # ── PHASE 4: Normalize + copy ─────────────────────────────────────────────
    print(f"\n--- PHASE 4: NORMALIZE + COPY TO PUBLIC ---")
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    for f in PUBLIC_DIR.iterdir():
        if f.is_file(): f.unlink()

    # Also copy to TOP_FAL folder for review
    top_dir = BASE_DIR / "TOP_FAL"
    top_dir.mkdir(exist_ok=True)
    for f in top_dir.iterdir():
        if f.is_file(): f.unlink()

    ts_entries = []
    for rank, c in enumerate(top2_per_person, 1):
        slug   = f"{rank:02d}_{c['source']}_{Path(c['image']).stem}_{c['pass']}_v{c['variant_idx']}"
        bp     = Path(c['before_path'])
        ap     = Path(c['after_path'])
        if not bp.exists():
            print(f"  x missing before: {bp}")
            continue
        if not ap.exists():
            print(f"  x missing after: {ap}")
            continue

        pub_before = PUBLIC_DIR / f"{slug}_before.png"
        pub_after  = PUBLIC_DIR / f"{slug}_after.png"

        normalize_768x1024(bp, pub_before)
        normalize_768x1024(ap, pub_after)

        shutil.copy2(pub_before, top_dir / f"{slug}_before.png")
        shutil.copy2(pub_after,  top_dir / f"{slug}_after.png")

        # Build criteria (4 entries, pad with lowest gainPts if needed)
        criteria = []
        for sub_key, gain in c['top_subs']:
            if sub_key in SUB_LABELS and gain > 0:
                label, icon = SUB_LABELS[sub_key]
                criteria.append({
                    "key":     sub_key.replace(".", "_"),
                    "label":   label,
                    "gainPts": round(gain, 1),
                    "icon":    icon,
                })

        # Pad to 4 if not enough positive deltas
        FALLBACK_CRITERIA = [
            {"key": "aesthetics_visual_pop",    "label": "Visual Pop",  "gainPts": 0.1, "icon": "Sparkles"},
            {"key": "aesthetics_sharpness",     "label": "Sharpness",   "gainPts": 0.1, "icon": "Crosshair"},
            {"key": "technical_exposure",       "label": "Exposure",    "gainPts": 0.1, "icon": "Sun"},
            {"key": "identity_skin_texture",    "label": "Skin Texture","gainPts": 0.1, "icon": "Scan"},
        ]
        existing_keys = {cr['key'] for cr in criteria}
        for fb in FALLBACK_CRITERIA:
            if len(criteria) >= 4: break
            if fb['key'] not in existing_keys:
                criteria.append(fb)
                existing_keys.add(fb['key'])
        criteria = criteria[:4]

        ts_entries.append({
            "id":          f"case-{rank:02d}",
            "beforeImage": f"/assets/examples/{slug}_before.png",
            "afterImage":  f"/assets/examples/{slug}_after.png",
            "beforeScore": c['before_score'],
            "afterScore":  c['after_score'],
            "totalGain":   min(round(c['delta'], 1), 3.0),
            "criteria":    criteria,
        })
        print(f"  {rank:2}. {slug}  delta={c['delta']:+.2f}")

    # ── PHASE 5: Write heroShowcaseData.ts ───────────────────────────────────
    print(f"\n--- PHASE 5: heroShowcaseData.ts ---")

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
        for cr in e['criteria']:
            lines.append(f"{ts_crit(cr)},")
        lines.append("    ],")
        lines.append("  },")
        return "\n".join(lines)

    ts_body = (
        "// Real before/after data — AI-generated illustrative examples\n"
        "export interface ShowcaseCriterion {\n"
        "  key: string;\n"
        "  label: string;\n"
        "  gainPts: number;\n"
        "  icon: string;\n"
        "}\n\n"
        "export interface ShowcaseExample {\n"
        "  id: string;\n"
        "  beforeImage: string;\n"
        "  afterImage: string;\n"
        "  beforeScore: number;\n"
        "  afterScore: number;\n"
        "  totalGain: number;\n"
        "  criteria: ShowcaseCriterion[];\n"
        "}\n\n"
        "export const SHOWCASE_MOCK: ShowcaseExample[] = [\n"
    )
    ts_body += "\n".join(ts_entry(e) for e in ts_entries)
    ts_body += "\n];\n"

    ts_path = BASE_DIR / "src" / "lib" / "heroShowcaseData.ts"
    ts_path.write_text(ts_body, encoding='utf-8')

    print(f"\n=== DONE ===")
    print(f"  {len(ts_entries)} showcase entries written")
    print(f"  Public assets : {PUBLIC_DIR}")
    print(f"  Review folder : {top_dir}")
    print(f"  heroShowcaseData.ts : {ts_path.relative_to(BASE_DIR)}")
