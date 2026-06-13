#!/usr/bin/env python3
"""
complete_pipeline.py — Generates missing variants 1 and 2 for all images,
captures full quantum scores directly from SSE, then selects TOP 12 and
writes heroShowcaseData.ts.

Usage:
    python complete_pipeline.py <JWT_TOKEN>
"""
import base64, json, sys, io, shutil, time
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

try:
    import requests
except ImportError:
    sys.exit("pip install requests")

if len(sys.argv) < 2:
    sys.exit("Usage: python complete_pipeline.py <JWT_TOKEN>")

TOKEN        = sys.argv[1]
SUPABASE_URL = "https://edokwhbnurvgirjtzmyf.supabase.co"
ENHANCE_URL  = f"{SUPABASE_URL}/functions/v1/enhance-image"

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
    "X-Device-FP":   "complete-pipeline-v1",
}

PLATFORMS = ["social_media", "dating_apps"]

SUB_LABELS = {
    "identity.skin_tone":          ("Skin Tone",       "Palette"),
    "identity.skin_texture":       ("Skin Texture",    "Scan"),
    "identity.facial_features":    ("Facial Features", "User"),
    "identity.osteological":       ("Bone Structure",  "Scan"),
    "theme.color_harmony":         ("Color Harmony",   "Palette"),
    "theme.atmosphere":            ("Atmosphere",      "Sun"),
    "theme.background_coherence":  ("Background",      "Image"),
    "theme.style_coherence":       ("Style",           "Sparkles"),
    "aesthetics.visual_pop":       ("Visual Pop",      "Sparkles"),
    "aesthetics.sharpness":        ("Sharpness",       "Crosshair"),
    "aesthetics.lighting_quality": ("Lighting",        "Sun"),
    "aesthetics.composition":      ("Composition",     "Layout"),
    "technical.noise_grain":       ("Clarity",         "Zap"),
    "technical.color_accuracy":    ("Color Accuracy",  "Palette"),
    "technical.dynamic_range":     ("Dynamic Range",   "Sun"),
    "technical.focus_clarity":     ("Focus",           "Eye"),
}

# ── HELPERS ───────────────────────────────────────────────────────────────────
def img_to_b64(path: Path) -> str:
    raw  = path.read_bytes()
    mime = 'image/jpeg' if path.suffix.lower() in ('.jpg', '.jpeg') else 'image/png'
    return f"data:{mime};base64,{base64.b64encode(raw).decode()}"

def save_img(url: str, dest: Path) -> bool:
    try:
        if url.startswith('data:'):
            _, b64 = url.split(',', 1)
            dest.write_bytes(base64.b64decode(b64))
        else:
            r = requests.get(url, timeout=60)
            r.raise_for_status()
            dest.write_bytes(r.content)
        return True
    except Exception as e:
        print(f"    x save failed: {e}")
        return False

def load_json(path: Path) -> dict:
    if path.exists():
        try: return json.loads(path.read_text(encoding='utf-8'))
        except: pass
    return {}

def save_json(path: Path, d: dict):
    path.write_text(json.dumps(d, indent=2, ensure_ascii=False), encoding='utf-8')

def flatten_quantum(quantum: dict) -> dict:
    """Flatten quantum_scores into dot-notation sub_scores dict."""
    flat = {}
    for cat_key, cat_data in quantum.items():
        if not isinstance(cat_data, dict):
            continue
        for sub_key, val in cat_data.items():
            if sub_key == "score":
                continue
            if isinstance(val, (int, float)):
                flat[f"{cat_key}.{sub_key}"] = round(float(val), 2)
    return flat

# ── GENERATE ONE VARIANT ──────────────────────────────────────────────────────
def generate_variant(img_path: Path, intensity: str, pass_label: str,
                     platform: str, variant_slot: int,
                     results: dict, out_dir: Path) -> dict | None:
    """
    Generate one variant using resumeFromVariant=variant_slot.
    Returns dict with score data, or None on failure.
    """
    key = f"{pass_label}_{img_path.parent.name}_{img_path.name}_v{variant_slot}"
    if results.get(key, {}).get('done'):
        print(f"  skip v{variant_slot} (cached)")
        return results[key]

    print(f"  generating v{variant_slot} (resumeFrom={variant_slot})...")
    b64 = img_to_b64(img_path)

    payload = {
        "image":              b64,
        "mode":               intensity,
        "renderMode":         "faithful",
        "category":           "Selfie/Portrait",
        "subCategory":        "full image",
        "derivatives":        [platform],
        "bananaModel":        "banana",
        "userLanguage":       "fr",
        "requestedVariants":  4,
        "resumeFromVariant":  variant_slot,
    }

    try:
        resp = requests.post(ENHANCE_URL, headers=HEADERS, json=payload,
                             stream=True, timeout=300)
    except requests.exceptions.Timeout:
        print(f"  x timeout v{variant_slot}")
        return None
    except Exception as e:
        print(f"  x request error v{variant_slot}: {e}")
        return None

    if resp.status_code == 401:
        print("  x TOKEN EXPIRED")
        sys.exit(1)
    if resp.status_code == 402:
        print(f"  x insufficient credits")
        return None
    if resp.status_code != 200:
        print(f"  x HTTP {resp.status_code}: {resp.text[:200]}")
        return None

    # Parse SSE — take first variant event
    variant_data = None
    buf = ""
    stream_done = False
    last_status = ""

    try:
        for chunk in resp.iter_content(chunk_size=8192, decode_unicode=True):
            if stream_done:
                break
            if not chunk:
                continue
            buf += chunk
            while '\n\n' in buf:
                block, buf = buf.split('\n\n', 1)
                for line in block.splitlines():
                    line = line.strip()
                    if not line.startswith('data:'):
                        continue
                    raw = line[5:].strip()
                    if not raw or raw == '[DONE]':
                        continue
                    try:
                        ev = json.loads(raw)
                    except:
                        continue

                    t = ev.get('type', '')
                    if t == 'variant':
                        url     = ev.get('url', '')
                        scores  = ev.get('scores') or {}
                        quantum = scores.get('quantum') or {}
                        final   = scores.get('final_score')
                        variant_data = {
                            'url':         url,
                            'final_score': final,
                            'quantum':     quantum,
                        }
                        print(f"    + v{variant_slot} score={final}")
                        stream_done = True
                        break
                    elif t == 'status':
                        msg = ev.get('message', '')
                        if msg != last_status:
                            print(f"    > {msg[:80]}")
                            last_status = msg
                    elif t == 'complete':
                        stream_done = True
                        break
                    elif t == 'error':
                        print(f"    x SSE error: {ev.get('error','')}")
                if stream_done:
                    break
    except Exception as e:
        if variant_data:
            print(f"    > stream ended early (v{variant_slot} captured): {e}")
        else:
            print(f"    x stream error v{variant_slot}: {e}")
    finally:
        try: resp.close()
        except: pass

    if not variant_data or not variant_data['url']:
        print(f"  x no variant received for v{variant_slot}")
        results[key] = {'done': False}
        save_json(RESULTS_F, results)
        return None

    # Save image
    dest = out_dir / f"after_{variant_slot + 1}.png"
    if not save_img(variant_data['url'], dest):
        return None

    entry = {
        'done':        True,
        'pass':        pass_label,
        'intensity':   intensity,
        'platform':    platform,
        'source':      img_path.parent.name,
        'image':       img_path.name,
        'variant_slot': variant_slot,
        'file':        str(dest.relative_to(BASE_DIR)),
        'final_score': variant_data['final_score'],
        'quantum':     variant_data['quantum'],
        'sub_scores':  flatten_quantum(variant_data['quantum']),
    }
    results[key] = entry
    save_json(RESULTS_F, results)
    print(f"  saved v{variant_slot} -> {dest.relative_to(BASE_DIR)}")
    return entry

# ── BUILD IMAGE QUEUE ─────────────────────────────────────────────────────────
def build_queue():
    imgs = []
    for d in [PROFIL_DIR, SELFIES_DIR]:
        if d.exists():
            for f in sorted(d.iterdir()):
                if f.suffix.lower() in ('.png', '.jpg', '.jpeg'):
                    imgs.append(f)
    return imgs

# ── MAIN ──────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    results = load_json(RESULTS_F)
    scores  = load_json(SCORES_F)
    imgs    = build_queue()
    total   = len(imgs)

    # ── STEP 1: Generate missing variants 1 and 2 ────────────────────────────
    print(f"\n{'='*60}")
    print(f"STEP 1 — Generate variants 1 and 2 ({total} images x 2 passes x 2 slots)")
    print(f"{'='*60}")

    for pass_label, intensity in [('medium', 'balanced'), ('intense', 'intense')]:
        print(f"\n--- PASS: {pass_label.upper()} ---")
        for i, img in enumerate(imgs, 1):
            platform = PLATFORMS[i % 2]
            out_dir  = OUT_DIR / pass_label / img.parent.name / img.stem
            out_dir.mkdir(parents=True, exist_ok=True)
            print(f"\n[{i}/{total}] {img.parent.name}/{img.name} | {pass_label}")
            for slot in [1, 2]:  # variant 0 already exists
                generate_variant(img, intensity, pass_label, platform, slot, results, out_dir)
                if slot < 2:
                    time.sleep(2)
            if i < total:
                time.sleep(3)

    # ── STEP 2: Build best-variant-per-person-per-pass ───────────────────────
    print(f"\n{'='*60}")
    print("STEP 2 — Best variant per person per pass → TOP 19")
    print(f"{'='*60}")

    def resolve_after_score(entry, scores):
        fs = entry.get('final_score') or entry.get('best_score')
        if fs is None:
            akey = f"after_{entry.get('source')}_{entry.get('image')}_{entry.get('pass','medium')}"
            fs = scores.get(akey, {}).get('final_score')
        return fs

    def resolve_after_subs(entry, scores):
        subs = entry.get('sub_scores', {})
        if not subs:
            akey = f"after_{entry.get('source')}_{entry.get('image')}_{entry.get('pass','medium')}"
            subs = scores.get(akey, {}).get('sub_scores', {})
        return subs

    def resolve_after_file(entry):
        f = entry.get('file')
        if f:
            return f
        variants = entry.get('variants', [])
        if variants:
            return variants[0].get('file', '')
        return ''

    # person+pass -> best entry (highest after score)
    best_per_pass = {}  # key: (source, image, pass_label)
    for key, entry in results.items():
        if not entry.get('done'):
            continue
        source = entry.get('source')
        image  = entry.get('image')
        pass_l = entry.get('pass')
        if not all([source, image, pass_l]):
            continue
        after_fs = resolve_after_score(entry, scores)
        if after_fs is None:
            continue
        combo = (source, image, pass_l)
        if (combo not in best_per_pass
                or after_fs > best_per_pass[combo].get('_fs', 0)):
            entry['_fs'] = after_fs
            best_per_pass[combo] = entry

    def build_candidate(entry):
        source    = entry['source']
        image     = entry['image']
        pass_l    = entry['pass']
        after_fs  = entry['_fs']
        bkey      = f"before_{source}_{image}"
        bd        = scores.get(bkey, {})
        before_fs = bd.get('final_score')
        if before_fs is None:
            return None
        delta = round(after_fs - before_fs, 2)
        before_subs = bd.get('sub_scores', {})
        after_subs  = resolve_after_subs(entry, scores)
        sub_deltas  = {}
        for k in set(list(before_subs) + list(after_subs)):
            b = before_subs.get(k)
            a = after_subs.get(k)
            if b is not None and a is not None:
                sub_deltas[k] = round(float(a) - float(b), 2)
        top_subs   = sorted(sub_deltas.items(), key=lambda x: x[1], reverse=True)[:4]
        after_file = resolve_after_file(entry)
        before_file = (entry.get('before')
                       or str(OUT_DIR / pass_l / source / Path(image).stem / f"before{Path(image).suffix}"))
        return {
            "person_id":    f"{source}_{image}",
            "source":       source,
            "image":        image,
            "pass":         pass_l,
            "intensity":    entry.get('intensity'),
            "variant_slot": entry.get('variant_slot', 0),
            "before_score": round(float(before_fs), 1),
            "after_score":  round(float(after_fs), 1),
            "delta":        delta,
            "top_subs":     top_subs,
            "before_path":  str(BASE_DIR / before_file.replace('\\', '/')),
            "after_path":   str(BASE_DIR / after_file.replace('\\', '/')) if after_file else "",
        }

    top19_medium  = []
    top19_intense = []
    for (source, image, pass_l), entry in sorted(best_per_pass.items()):
        c = build_candidate(entry)
        if c is None:
            print(f"  skip {source}/{image} {pass_l}: no before score")
            continue
        if pass_l == 'medium':
            top19_medium.append(c)
        else:
            top19_intense.append(c)

    top19_medium.sort(key=lambda x: x['delta'], reverse=True)
    top19_intense.sort(key=lambda x: x['delta'], reverse=True)

    print(f"\nTOP 19 MEDIUM:")
    for i, c in enumerate(top19_medium, 1):
        print(f"  {i:2}. {c['person_id']:22} v{c['variant_slot']} "
              f"delta={c['delta']:+.2f} ({c['before_score']} -> {c['after_score']})")
    print(f"\nTOP 19 INTENSE:")
    for i, c in enumerate(top19_intense, 1):
        print(f"  {i:2}. {c['person_id']:22} v{c['variant_slot']} "
              f"delta={c['delta']:+.2f} ({c['before_score']} -> {c['after_score']})")

    # ── STEP 4: Copy to folders + public ─────────────────────────────────────
    print(f"\n{'='*60}")
    print("STEP 4 — Copying files")
    print(f"{'='*60}")

    def copy_set(candidates, folder_name):
        dest_dir = BASE_DIR / folder_name
        dest_dir.mkdir(exist_ok=True)
        for f in dest_dir.iterdir():
            if f.is_file(): f.unlink()
        for rank, c in enumerate(candidates, 1):
            slug = f"{rank:02d}_{c['source']}_{c['image'].replace('.png','')}"
            bp, ap = Path(c['before_path']), Path(c['after_path'])
            if not bp.exists(): print(f"  x missing before: {bp}"); continue
            if not ap.exists(): print(f"  x missing after: {ap}"); continue
            shutil.copy2(bp, dest_dir / f"{slug}_before.png")
            shutil.copy2(ap, dest_dir / f"{slug}_after.png")
            print(f"  {folder_name} {rank:2}. {slug} delta={c['delta']:+.2f}")

    copy_set(top19_medium,  "TOP 19 MEDIUM")
    copy_set(top19_intense, "TOP 19 INTENSE")

    # ── STEP 5: Write heroShowcaseData.ts (best overall, 1 per person) ───────
    print(f"\n{'='*60}")
    print("STEP 5 — Writing heroShowcaseData.ts (best per person overall)")
    print(f"{'='*60}")

    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    for f in PUBLIC_DIR.iterdir():
        if f.is_file(): f.unlink()

    # best per person across both passes
    best_overall = {}
    for c in top19_medium + top19_intense:
        pid = c['person_id']
        if pid not in best_overall or c['delta'] > best_overall[pid]['delta']:
            best_overall[pid] = c
    showcase_list = sorted(best_overall.values(), key=lambda x: x['delta'], reverse=True)

    def ts_crit(cr):
        return (f"      {{ key: '{cr['key']}', label: '{cr['label']}', "
                f"gainPts: {cr['gainPts']}, icon: '{cr['icon']}' }}")

    def ts_entry(e, rank):
        lines = [
            f"  {{",
            f"    id: 'case-{rank:02d}',",
            f"    beforeImage: '{e['beforeImage']}',",
            f"    afterImage:  '{e['afterImage']}',",
            f"    beforeScore: {e['beforeScore']},",
            f"    afterScore:  {e['afterScore']},",
            f"    totalGain:   {e['totalGain']},",
            f"    criteria: [",
        ]
        for cr in e['criteria']:
            lines.append(f"{ts_crit(cr)},")
        lines.append("    ],")
        lines.append("  },")
        return "\n".join(lines)

    ts_entries = []
    for rank, c in enumerate(showcase_list, 1):
        slug = f"{rank:02d}_{c['source']}_{c['image'].replace('.png','')}"
        bp, ap = Path(c['before_path']), Path(c['after_path'])
        if not bp.exists() or not ap.exists():
            continue
        shutil.copy2(bp, PUBLIC_DIR / f"{slug}_before.png")
        shutil.copy2(ap, PUBLIC_DIR / f"{slug}_after.png")
        criteria = []
        for sub_key, gain in c['top_subs']:
            if gain <= 0 or sub_key not in SUB_LABELS:
                continue
            label, icon = SUB_LABELS[sub_key]
            criteria.append({"key": sub_key.replace(".", "_"),
                              "label": label, "gainPts": round(gain, 1), "icon": icon})
        ts_entries.append({
            "id":          f"case-{rank:02d}",
            "beforeImage": f"/assets/examples/{slug}_before.png",
            "afterImage":  f"/assets/examples/{slug}_after.png",
            "beforeScore": c['before_score'],
            "afterScore":  c['after_score'],
            "totalGain":   min(round(c['delta'], 1), 3.0),
            "criteria":    criteria,
        })

    ts = (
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
    ts += "\n".join(ts_entry(e, i+1) for i, e in enumerate(ts_entries))
    ts += "\n];\n"

    ts_path = BASE_DIR / "src" / "lib" / "heroShowcaseData.ts"
    ts_path.write_text(ts, encoding='utf-8')
    print(f"  Written {len(ts_entries)} entries -> {ts_path.relative_to(BASE_DIR)}")

    print(f"\n=== DONE ===")
    print(f"TOP 19 MEDIUM:  {BASE_DIR / 'TOP 19 MEDIUM'}")
    print(f"TOP 19 INTENSE: {BASE_DIR / 'TOP 19 INTENSE'}")
    print(f"Public assets:  {PUBLIC_DIR}")
