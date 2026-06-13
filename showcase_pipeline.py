#!/usr/bin/env python3
"""
GlowUp Genius - Showcase Generation Pipeline
Pass 1: all images, 3 variants, balanced (medium), faithful
Pass 2: all images, 3 variants, intense, faithful
"""
import base64, json, os, sys, time, io, shutil
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

try:
    import requests
except ImportError:
    sys.exit("pip install requests")

# ── CONFIG ────────────────────────────────────────────────────────────────────
SUPABASE_URL = "https://edokwhbnurvgirjtzmyf.supabase.co"
USER_TOKEN   = "eyJhbGciOiJIUzI1NiIsImtpZCI6Ik9EUUd1R0ltMWZvMUZCYjUiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2Vkb2t3aGJudXJ2Z2lyanR6bXlmLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIwYzAwMWU4OC04NmYzLTRiN2ItYWM2OC1lOTBjMjE2NmI4YzAiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzgxMTI2NzI2LCJpYXQiOjE3ODExMjMxMjYsImVtYWlsIjoiYWRtaW5AZ2xvd3JhdGUuYXBwIiwicGhvbmUiOiIiLCJhcHBfbWV0YWRhdGEiOnsicHJvdmlkZXIiOiJlbWFpbCIsInByb3ZpZGVycyI6WyJlbWFpbCJdfSwidXNlcl9tZXRhZGF0YSI6eyJiaXJ0aF9kYXRlIjoiMTk5Ni0wMS0yMiIsImNvdW50cnkiOiJGcmFuY2UiLCJlbWFpbCI6ImFkbWluQGdsb3dyYXRlLmFwcCIsImVtYWlsX3ZlcmlmaWVkIjpmYWxzZSwibGFuZ3VhZ2UiOiJmciIsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwic3ViIjoiMGMwMDFlODgtODZmMy00YjdiLWFjNjgtZTkwYzIxNjZiOGMwIiwidXNlcm5hbWUiOiJBZG1pbiJ9LCJyb2xlIjoiYXV0aGVudGljYXRlZCIsImFhbCI6ImFhbDEiLCJhbXIiOlt7Im1ldGhvZCI6InBhc3N3b3JkIiwidGltZXN0YW1wIjoxNzgxMTIzMTI2fV0sInNlc3Npb25faWQiOiI1YTIwYjFlOS03OTgwLTRjZjgtOGIwOC0yYmE4ODA1YzVkMDUiLCJpc19hbm9ueW1vdXMiOmZhbHNlfQ.iBpoa3B5AikMxDQwVJI6YsolzRa1YfIFiPFcnvJ6dlQ"
FUNCTION_URL = f"{SUPABASE_URL}/functions/v1/enhance-image"

BASE_DIR   = Path(r"C:\Users\Utilisateur\Desktop\glow-up-genius-73-8783c7eb")
PROFIL_DIR = BASE_DIR / "Profil"
SELFIES_DIR= BASE_DIR / "selfies"
OUT_DIR    = BASE_DIR / "showcase_output"
RESULTS    = OUT_DIR / "results.json"

# Alternate platforms across images
PLATFORMS = ["social_media", "dating_apps"]

# ── HELPERS ───────────────────────────────────────────────────────────────────
def img_to_b64(path: Path) -> str:
    raw  = path.read_bytes()
    mime = 'image/jpeg' if path.suffix.lower() in ('.jpg','.jpeg') else 'image/png'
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

def load_results() -> dict:
    if RESULTS.exists():
        try: return json.loads(RESULTS.read_text(encoding='utf-8'))
        except: pass
    return {}

def save_results(d: dict):
    RESULTS.write_text(json.dumps(d, indent=2, ensure_ascii=False), encoding='utf-8')

# ── GENERATE ONE IMAGE ────────────────────────────────────────────────────────
def run(img_path: Path, intensity: str, pass_label: str, platform: str, results: dict) -> bool:
    key = f"{pass_label}_{img_path.parent.name}_{img_path.name}"

    if results.get(key, {}).get('done'):
        print(f"  skip (already done)")
        return True

    out_dir = OUT_DIR / pass_label / img_path.parent.name / img_path.stem
    out_dir.mkdir(parents=True, exist_ok=True)

    before_dest = out_dir / f"before{img_path.suffix}"
    if not before_dest.exists():
        shutil.copy2(img_path, before_dest)

    kb = img_path.stat().st_size // 1024
    print(f"  encoding ({kb}KB)...")
    b64 = img_to_b64(img_path)

    payload = {
        "image":       b64,
        "mode":        intensity,
        "renderMode":  "faithful",
        "category":    "Selfie/Portrait",
        "bananaModel": "banana",
        "userLanguage":"fr",
    }
    headers = {
        "Content-Type":  "application/json",
        "Authorization": f"Bearer {USER_TOKEN}",
        "X-Device-FP":   "showcase-pipeline-v2",
    }

    print(f"  calling API (intensity={intensity}, platform={platform})...")
    try:
        resp = requests.post(FUNCTION_URL, headers=headers, json=payload,
                             stream=True, timeout=300)
    except requests.exceptions.Timeout:
        print("  x timeout (300s)")
        return False
    except Exception as e:
        print(f"  x request error: {e}")
        return False

    if resp.status_code == 401:
        print("  x TOKEN EXPIRED - re-authenticate and re-run")
        sys.exit(1)
    if resp.status_code == 402:
        print("  x insufficient credits")
        return False
    if resp.status_code != 200:
        print(f"  x HTTP {resp.status_code}: {resp.text[:200]}")
        return False

    # ── Parse SSE ─────────────────────────────────────────────────────────────
    variants   = []
    buf        = ""
    last_status= ""
    stream_done = False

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

                    t = ev.get('type','')

                    if t == 'variant':
                        url = ev.get('url','')
                        idx = ev.get('variantIndex', len(variants))
                        sc  = (ev.get('scores') or {}).get('final_score')
                        variants.append({'index': idx, 'url': url, 'score': sc})
                        print(f"    + variant {idx+1} score={sc}")
                        if len(variants) >= 3:
                            stream_done = True
                            break

                    elif t == 'status':
                        msg = ev.get('message','')
                        if msg != last_status:
                            print(f"    > {msg[:80]}")
                            last_status = msg

                    elif t == 'complete':
                        print(f"    > complete ({len(variants)} variants)")
                        stream_done = True
                        break

                    elif t == 'error':
                        print(f"    x SSE error: {ev.get('error','')}")

                if stream_done:
                    break
    except Exception as e:
        if variants:
            print(f"    > stream ended early (have {len(variants)} variants): {e}")
        else:
            print(f"    x stream error: {e}")
    finally:
        try: resp.close()
        except: pass

    if not variants:
        print("  x no variants received")
        results[key] = {'done': False}
        save_results(results)
        return False

    # ── Save variants ─────────────────────────────────────────────────────────
    saved = []
    for v in variants:
        if not v['url']:
            continue
        ext  = '.jpg' if (v['url'].startswith('http') and '.jpg' in v['url']) else '.png'
        dest = out_dir / f"after_{v['index']+1}{ext}"
        print(f"    saving variant {v['index']+1}...")
        if save_img(v['url'], dest):
            saved.append({'index': v['index'], 'score': v['score'],
                          'file': str(dest.relative_to(BASE_DIR))})

    results[key] = {
        'done': True, 'pass': pass_label, 'intensity': intensity,
        'platform': platform, 'source': img_path.parent.name,
        'image': img_path.name,
        'before': str(before_dest.relative_to(BASE_DIR)),
        'variants': saved,
        'best_score': max((v['score'] for v in saved if v['score']), default=None),
    }
    save_results(results)
    print(f"  saved {len(saved)} variants -> {out_dir.relative_to(BASE_DIR)}")
    return True

# ── BUILD QUEUE ───────────────────────────────────────────────────────────────
def build_queue():
    imgs = []
    for d in [PROFIL_DIR, SELFIES_DIR]:
        if d.exists():
            for f in sorted(d.iterdir()):
                if f.suffix.lower() in ('.png','.jpg','.jpeg'):
                    imgs.append(f)
    return imgs

# ── MAIN ──────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    results = load_results()
    imgs    = build_queue()
    total   = len(imgs)

    print(f"\n{'='*60}")
    print(f"GlowUp Showcase Pipeline - {total} images x 2 passes = {total*2} batches")
    print(f"{'='*60}\n")

    for pass_label, intensity in [('medium','balanced'), ('intense','intense')]:
        print(f"\n{'='*60}")
        print(f"PASS: {pass_label.upper()} ({intensity})")
        print(f"{'='*60}")

        for i, img in enumerate(imgs, 1):
            platform = PLATFORMS[i % 2]  # alternate social_media / dating_apps
            label = f"[{i}/{total}] {img.parent.name}/{img.name}"
            print(f"\n{label} | {pass_label} | {platform}")
            print(f"{'─'*50}")
            run(img, intensity, pass_label, platform, results)
            if i < total:
                time.sleep(3)

    # ── FINAL REPORT ─────────────────────────────────────────────────────────
    print(f"\n{'='*60}")
    print("PIPELINE COMPLETE - TOP TRANSFORMATIONS")
    print(f"{'='*60}\n")

    all_entries = [v for v in results.values() if v.get('done') and v.get('best_score')]
    all_entries.sort(key=lambda x: x['best_score'] or 0, reverse=True)

    print(f"{'Rank':<5} {'Score':<7} {'Pass':<8} {'Image':<20} {'Intensity':<10}")
    print(f"{'─'*60}")
    for rank, e in enumerate(all_entries[:20], 1):
        print(f"{rank:<5} {e['best_score']:<7.1f} {e['pass']:<8} "
              f"{e['source']}/{e['image']:<18} {e['intensity']}")

    print(f"\nFull results: {RESULTS}")
    print(f"Output folder: {OUT_DIR}")
