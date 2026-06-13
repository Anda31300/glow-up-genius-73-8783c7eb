#!/usr/bin/env python3
"""
run_matrix.py — GlowRate Model×Intensity Matrix Orchestrator v1.0

Runs the validated run_showcase.py pipeline 4 times:
  (Nano Banana, Balanced) (Nano Banana, Intense)
  (Nano Banana 2, Balanced) (Nano Banana 2, Intense)

Output structure:
  Models/Nano Banana/Balanced/{top10, top40}
  Models/Nano Banana/Intense/{top10, top40}
  Models/Nano Banana 2/Balanced/{top10, top40}
  Models/Nano Banana 2/Intense/{top10, top40}

Hero showcase: NB-intense top10 interleaved with NB2-intense (same photo pairs)
  → public/assets/examples/ + src/lib/heroShowcaseData.ts (with model badge field)

SECURITY (inherited from run_showcase.py):
  - Token via env var only — never saved to file
  - No direct FAL/Replicate calls — all generation through enhance-image backend
  - No fake scoring, no proportional distribution, no forbidden 6.8
"""
import json, sys, shutil, time
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace', line_buffering=True)
except AttributeError:
    pass

import run_showcase as rs

# ── MATRIX CONFIG ─────────────────────────────────────────────────────────────
COMBOS = [
    ("banana",     "balanced", "Nano Banana",   "Balanced"),
    ("banana",     "intense",  "Nano Banana",   "Intense"),
    ("banana-pro", "balanced", "Nano Banana 2", "Balanced"),
    ("banana-pro", "intense",  "Nano Banana 2", "Intense"),
]
SLOTS_PER_PERSON   = 2     # v0 + v1 → top40 = best 2 per person
STOP_CONSECUTIVE   = 3     # abort a combo after N consecutive failures
SLEEP_BETWEEN_GENS = 2

MATRIX_DIR  = rs.BASE_DIR / "showcase_matrix"
MODELS_DIR  = rs.BASE_DIR / "Models"
HERO_TS     = rs.BASE_DIR / "src" / "lib" / "heroShowcaseData.ts"
PUBLIC_DIR  = rs.PUBLIC_DIR

# ── PARITY PATCH: advice/explanation may legitimately be '' ──────────────────
# Proof (2026-06-12): useImageAnalysis.ts:474-475 maps advice/explanation verbatim
# from the analyze-image response; current backend returns '' for both → the real
# frontend sends '' too. Empty IS parity. They are not PIPELINE_RISK_FIELDS.
rs.FRONTEND_CRITICAL_FIELDS = [f for f in rs.FRONTEND_CRITICAL_FIELDS if f not in ("advice", "explanation")]

# ── bananaModel PATCH (only divergence from run_showcase payload) ─────────────
CURRENT_MODEL = ["banana"]
_orig_build = rs.build_enhance_payload
def _patched_build(img_b64, pass_label, slot, analysis):
    p = _orig_build(img_b64, pass_label, slot, analysis)
    p["bananaModel"] = CURRENT_MODEL[0]
    return p
rs.build_enhance_payload = _patched_build

# ── SOURCE IMAGES ─────────────────────────────────────────────────────────────
def list_sources():
    out = []
    for src_dir, src_name in ((rs.SELFIES_DIR, "selfies"), (rs.PROFIL_DIR, "Profil")):
        if not src_dir.exists():
            continue
        for f in sorted(src_dir.iterdir()):
            if f.suffix.lower() in (".png", ".jpg", ".jpeg"):
                out.append((src_name, f))
    return out

# ── ONE COMBO RUN ─────────────────────────────────────────────────────────────
def run_combo(banana_model, pass_label, results, analysis_cache, before_scores):
    CURRENT_MODEL[0] = banana_model
    sources = list_sources()
    print(f"\n{'='*60}\nCOMBO: model={banana_model} pass={pass_label} — {len(sources)} persons × {SLOTS_PER_PERSON} slots\n{'='*60}")

    consec_fail = 0
    for idx, (source, img_path) in enumerate(sources, 1):
        for slot in range(SLOTS_PER_PERSON):
            key = f"{banana_model}_{pass_label}_{source}_{img_path.stem}_v{slot}"
            if results.get(key, {}).get("status") == rs.STATUS_VALID:
                print(f"  [{idx}] SKIP {key} — already VALID")
                continue

            print(f"\n  [{idx}/{len(sources)}] {source}/{img_path.name} [{banana_model}|{pass_label}] v{slot}")
            analysis = rs.analyze_image_full(img_path, analysis_cache, before_scores)
            if not analysis:
                consec_fail += 1
                results[key] = {"status": rs.STATUS_FAILED_SCORE, "error_if_failed": "analyze failed"}
                rs.save_json(MATRIX_RESULTS_F, results)
                if consec_fail >= STOP_CONSECUTIVE:
                    print(f"  STOP combo: {consec_fail} consecutive failures"); return False
                continue

            before_score = round(float(analysis["final_score"]), 2)
            before_subs  = rs.extract_sub_scores(analysis.get("quantum_scores") or {})

            variant = rs.generate_variant(img_path, pass_label, slot, analysis)
            if not variant:
                consec_fail += 1
                results[key] = {"status": rs.STATUS_FAILED_GEN, "error_if_failed": "generation failed"}
                rs.save_json(MATRIX_RESULTS_F, results)
                if consec_fail >= STOP_CONSECUTIVE:
                    print(f"  STOP combo: {consec_fail} consecutive failures"); return False
                time.sleep(SLEEP_BETWEEN_GENS); continue

            ok, reason = rs.validate_scores(variant["final_score"], variant["sub_scores"], variant.get("is_estimated"))
            if not ok:
                consec_fail += 1
                results[key] = {"status": rs.STATUS_FAILED_SCORE, "error_if_failed": reason}
                rs.save_json(MATRIX_RESULTS_F, results)
                if consec_fail >= STOP_CONSECUTIVE:
                    print(f"  STOP combo: {consec_fail} consecutive failures"); return False
                time.sleep(SLEEP_BETWEEN_GENS); continue

            out_dir = MATRIX_DIR / banana_model / pass_label / source / img_path.stem
            out_dir.mkdir(parents=True, exist_ok=True)
            dest = out_dir / f"after_v{slot}.png"
            if not rs.save_img(variant["url"], dest):
                consec_fail += 1
                results[key] = {"status": rs.STATUS_FAILED_GEN, "error_if_failed": "image save failed"}
                rs.save_json(MATRIX_RESULTS_F, results)
                time.sleep(SLEEP_BETWEEN_GENS); continue

            consec_fail = 0
            after = round(float(variant["final_score"]), 2)
            delta = round(after - before_score, 2)
            crit_deltas = {}
            for k in set(list(before_subs) + list(variant["sub_scores"])):
                b, a = before_subs.get(k), variant["sub_scores"].get(k)
                if b is not None and a is not None:
                    crit_deltas[k] = round(float(a) - float(b), 2)

            results[key] = {
                "status": rs.STATUS_VALID, "model": banana_model, "pass": pass_label,
                "source": source, "image": img_path.name, "slot": slot,
                "provider_used": variant.get("provider_used", ""), "model_used": variant.get("model_used", ""),
                "before_image_path": str(img_path), "generated_image_path": str(dest),
                "before_score": before_score, "after_score": after, "delta": delta,
                "sub_scores": variant["sub_scores"], "criteria_deltas": crit_deltas,
                "timestamp": rs.ts_now(),
            }
            rs.save_json(MATRIX_RESULTS_F, results)
            print(f"  OK [{variant.get('provider_used','?')}] {before_score} -> {after} delta={delta:+.2f}")
            time.sleep(SLEEP_BETWEEN_GENS)
    return True

# ── SELECTIONS PER COMBO ──────────────────────────────────────────────────────
def combo_candidates(results, banana_model, pass_label, gender_map):
    cands = []
    for key, e in results.items():
        if e.get("status") != rs.STATUS_VALID: continue
        if e.get("model") != banana_model or e.get("pass") != pass_label: continue
        g = gender_map.get(f"{e['source']}/{e['image']}", "?")
        if g == "skip": continue
        cands.append({**e, "key": key, "gender": g, "person": f"{e['source']}/{e['image']}"})
    cands.sort(key=lambda x: x["delta"], reverse=True)
    return cands

# Source folder → human sort label (user request 2026-06-12: split Selfie vs Portrait)
SOURCE_LABELS = {"selfies": "Selfie", "Profil": "Portrait"}

def build_combo_selections(results, banana_model, pass_label, model_label, pass_dir_label, gender_map):
    cands = combo_candidates(results, banana_model, pass_label, gender_map)
    base = MODELS_DIR / model_label / pass_dir_label
    top10_dir, top40_dir = base / "top10", base / "top40"
    for d in (top10_dir, top40_dir):
        if d.exists(): shutil.rmtree(d)
        d.mkdir(parents=True, exist_ok=True)

    # Top 40 — best 2 per person, sorted into Selfie/ and Portrait/ subfolders
    per_person = {}
    for c in cands: per_person.setdefault(c["person"], []).append(c)
    top40 = []
    for pk in sorted(per_person): top40.extend(per_person[pk][:2])
    top40.sort(key=lambda x: x["delta"], reverse=True)
    top40 = top40[:40]
    for c in top40:
        pdir = top40_dir / SOURCE_LABELS.get(c["source"], c["source"]) / Path(c["image"]).stem
        pdir.mkdir(parents=True, exist_ok=True)
        bp, ap = Path(c["before_image_path"]), Path(c["generated_image_path"])
        if bp.exists(): shutil.copy2(bp, pdir / "before.png")
        if ap.exists(): shutil.copy2(ap, pdir / f"after_v{c['slot']}_{c['delta']:+.2f}.png")

    # Top 10 — gender-balanced 5F+5M, sorted into Selfie/ and Portrait/ subfolders
    best_per_person = [v[0] for v in per_person.values()]
    best_per_person.sort(key=lambda x: x["delta"], reverse=True)
    by_g = {"f": [], "m": []}
    for c in best_per_person:
        if c["gender"] in by_g: by_g[c["gender"]].append(c)
    top10 = []
    for fc, mc in zip(by_g["f"][:5], by_g["m"][:5]): top10.extend([fc, mc])
    for rank, c in enumerate(top10, 1):
        sdir = top10_dir / SOURCE_LABELS.get(c["source"], c["source"])
        sdir.mkdir(parents=True, exist_ok=True)
        slug = f"{rank:02d}_{Path(c['image']).stem}"
        rs.normalize_768x1024(Path(c["before_image_path"]), sdir / f"{slug}_before.png")
        rs.normalize_768x1024(Path(c["generated_image_path"]), sdir / f"{slug}_after.png")
    print(f"  {model_label}/{pass_dir_label}: top10={len(top10)} top40={len(top40)} (candidates={len(cands)})")
    return top10

# ── HERO SHOWCASE — NB intense × NB2 intense interleaved ──────────────────────
def build_hero(results, gender_map, nb_top10):
    nb2 = combo_candidates(results, "banana-pro", "intense", gender_map)
    nb2_best = {}
    for c in nb2: nb2_best.setdefault(c["person"], c)

    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    for f in PUBLIC_DIR.iterdir():
        if f.is_file(): f.unlink()

    ts_entries, pair_rank = [], 0
    for c in nb_top10:
        c2 = nb2_best.get(c["person"])
        if not c2:
            print(f"  WARNING hero: no NB2 intense result for {c['person']} — pair skipped")
            continue
        pair_rank += 1
        for tag, entry, model_label in (("nb", c, "Nano Banana"), ("nb2", c2, "Nano Banana 2")):
            slug = f"{pair_rank:02d}_{Path(entry['image']).stem}_{tag}"
            rs.normalize_pair_768x1024(
                Path(entry["before_image_path"]), Path(entry["generated_image_path"]),
                PUBLIC_DIR / f"{slug}_before.png", PUBLIC_DIR / f"{slug}_after.png"
            )
            crits = []
            for sub_key, gain in sorted(entry["criteria_deltas"].items(), key=lambda x: x[1], reverse=True):
                if gain > 0 and sub_key in rs.SUB_LABELS:
                    label, icon = rs.SUB_LABELS[sub_key]
                    crits.append({"key": sub_key.replace(".", "_"), "label": label, "gainPts": round(gain, 1), "icon": icon})
            crits = crits[:4]
            if not crits:
                print(f"  WARNING hero: {slug} no positive criteria — entry skipped"); continue
            ts_entries.append({
                "id": f"case-{pair_rank:02d}-{tag}",
                "model": model_label,
                "beforeImage": f"/assets/examples/{slug}_before.png",
                "afterImage":  f"/assets/examples/{slug}_after.png",
                "beforeScore": entry["before_score"], "afterScore": entry["after_score"],
                "totalGain": min(round(entry["delta"], 1), 3.0), "criteria": crits,
            })

    def ts_crit(cr):
        return f"      {{ key: '{cr['key']}', label: '{cr['label']}', gainPts: {cr['gainPts']}, icon: '{cr['icon']}' }}"
    def ts_entry(e):
        lines = ["  {", f"    id: '{e['id']}',", f"    model: '{e['model']}',",
                 f"    beforeImage: '{e['beforeImage']}',", f"    afterImage:  '{e['afterImage']}',",
                 f"    beforeScore: {e['beforeScore']},", f"    afterScore:  {e['afterScore']},",
                 f"    totalGain:   {e['totalGain']},", "    criteria: ["]
        lines += [f"{ts_crit(cr)}," for cr in e["criteria"]]
        lines += ["    ],", "  },"]
        return "\n".join(lines)

    body = (
        "// Auto-generated by run_matrix.py — real GlowRate pipeline outputs only\n"
        "// Interleaved pairs: same photo, Nano Banana intense then Nano Banana 2 intense\n"
        "export interface ShowcaseCriterion {\n  key: string;\n  label: string;\n  gainPts: number;\n  icon: string;\n}\n\n"
        "export interface ShowcaseExample {\n  id: string;\n  model?: string;\n  beforeImage: string;\n"
        "  afterImage: string;\n  beforeScore: number;\n  afterScore: number;\n"
        "  totalGain: number;\n  criteria: ShowcaseCriterion[];\n}\n\n"
        "export const SHOWCASE_MOCK: ShowcaseExample[] = [\n"
        + "\n".join(ts_entry(e) for e in ts_entries) + "\n];\n"
    )
    HERO_TS.write_text(body, encoding="utf-8")
    print(f"  heroShowcaseData.ts: {len(ts_entries)} entries ({pair_rank} photo pairs NB/NB2)")

# ── MAIN ──────────────────────────────────────────────────────────────────────
MATRIX_RESULTS_F = MATRIX_DIR / "matrix_results.json"

if __name__ == "__main__":
    selections_only = "--selections-only" in sys.argv
    print("="*60 + f"\nrun_matrix.py v1.1 — 4 combos (NB/NB2 × Balanced/Intense){' [SELECTIONS ONLY]' if selections_only else ''}\n" + "="*60)

    MATRIX_DIR.mkdir(exist_ok=True)
    rs.OUT_DIR.mkdir(parents=True, exist_ok=True)
    results        = rs.load_json(MATRIX_RESULTS_F)
    before_scores  = rs.load_json(rs.BEFORE_SCORES_F)
    analysis_cache = rs.load_json(rs.ANALYSIS_CACHE_F)
    gender_map     = rs.load_json(rs.BASE_DIR / "gender_map.json")

    if not selections_only:
        if not rs.init_token(): sys.exit(1)
        if not rs.refresh_access_token(): sys.exit("  x Authentication failed")

        # Phase 1 gate — mandatory one-image test (banana/balanced) before any batch
        if not rs.run_one_image_test(rs.load_json(rs.RESULTS_F), analysis_cache, before_scores):
            sys.exit("\n  STOP: one-image gate failed — matrix NOT launched.")

        for banana_model, pass_label, model_label, pass_dir in COMBOS:
            run_combo(banana_model, pass_label, results, analysis_cache, before_scores)

    print("\n" + "="*60 + "\nSELECTIONS\n" + "="*60)
    nb_intense_top10 = None
    for banana_model, pass_label, model_label, pass_dir in COMBOS:
        top10 = build_combo_selections(results, banana_model, pass_label, model_label, pass_dir, gender_map)
        if banana_model == "banana" and pass_label == "intense":
            nb_intense_top10 = top10

    if nb_intense_top10:
        print("\nHERO SHOWCASE (NB intense × NB2 intense interleaved)")
        build_hero(results, gender_map, nb_intense_top10)

    valid = sum(1 for v in results.values() if v.get("status") == rs.STATUS_VALID)
    print(f"\nDONE — {valid} VALID entries across 4 combos. Output: {MODELS_DIR}")
