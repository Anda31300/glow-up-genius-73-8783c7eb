# Temporary: rebuild heroShowcaseData.ts from NB intense only (no NB2 pairs yet).
# The full run_matrix.py will overwrite this with interleaved NB/NB2 pairs.
# Reuses run_matrix functions — same format, real pipeline data only.
from pathlib import Path
import run_matrix as rm
import run_showcase as rs

results    = rs.load_json(rm.MATRIX_RESULTS_F)
gender_map = rs.load_json(rs.BASE_DIR / "gender_map.json")

cands = rm.combo_candidates(results, "banana", "intense", gender_map)
per_person = {}
for c in cands:
    per_person.setdefault(c["person"], []).append(c)
best = [v[0] for v in per_person.values()]
best.sort(key=lambda x: x["delta"], reverse=True)
by_g = {"f": [], "m": []}
for c in best:
    if c["gender"] in by_g:
        by_g[c["gender"]].append(c)
top10 = []
for fc, mc in zip(by_g["f"][:5], by_g["m"][:5]):
    top10.extend([fc, mc])

rm.PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
for f in rm.PUBLIC_DIR.iterdir():
    if f.is_file():
        f.unlink()

ts_entries = []
for rank, entry in enumerate(top10, 1):
    slug = f"{rank:02d}_{Path(entry['image']).stem}_nb"
    rs.normalize_768x1024(Path(entry["before_image_path"]), rm.PUBLIC_DIR / f"{slug}_before.png")
    rs.normalize_768x1024(Path(entry["generated_image_path"]), rm.PUBLIC_DIR / f"{slug}_after.png")
    crits = []
    for sub_key, gain in sorted(entry["criteria_deltas"].items(), key=lambda x: x[1], reverse=True):
        if gain > 0 and sub_key in rs.SUB_LABELS:
            label, icon = rs.SUB_LABELS[sub_key]
            crits.append({"key": sub_key.replace(".", "_"), "label": label, "gainPts": round(gain, 1), "icon": icon})
    crits = crits[:4]
    if not crits:
        continue
    ts_entries.append({
        "id": f"case-{rank:02d}-nb",
        "model": "Nano Banana",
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
    "// Auto-generated (NB intense only — temporary until NB2 run completes)\n"
    "// run_matrix.py will overwrite with interleaved NB/NB2 pairs\n"
    "export interface ShowcaseCriterion {\n  key: string;\n  label: string;\n  gainPts: number;\n  icon: string;\n}\n\n"
    "export interface ShowcaseExample {\n  id: string;\n  model?: string;\n  beforeImage: string;\n"
    "  afterImage: string;\n  beforeScore: number;\n  afterScore: number;\n"
    "  totalGain: number;\n  criteria: ShowcaseCriterion[];\n}\n\n"
    "export const SHOWCASE_MOCK: ShowcaseExample[] = [\n"
    + "\n".join(ts_entry(e) for e in ts_entries) + "\n];\n"
)
rm.HERO_TS.write_text(body, encoding="utf-8")
print(f"heroShowcaseData.ts: {len(ts_entries)} NB entries written")
