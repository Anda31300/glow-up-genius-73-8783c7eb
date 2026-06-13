#!/usr/bin/env python3
"""
Reconstruct heroShowcaseData.ts criteria from existing scores.json sub-scores.
The original extract_scores() missed subScores because they're camelCase nested dicts.
"""
import json, re, sys, io
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BASE_DIR   = Path(r"C:\Users\Utilisateur\Desktop\glow-up-genius-73-8783c7eb")
SCORES_F   = BASE_DIR / "showcase_output" / "scores.json"
RESULTS_F  = BASE_DIR / "showcase_output" / "results.json"
TS_PATH    = BASE_DIR / "src" / "lib" / "heroShowcaseData.ts"

SUB_LABELS = {
    "osteological":    ("Bone Structure",  "Scan"),
    "skin_texture":    ("Skin Texture",    "Scan"),
    "skin_tone":       ("Skin Tone",       "Palette"),
    "feature_fidelity":("Facial Features", "User"),
    "lighting_match":  ("Lighting",        "Sun"),
    "background_logic":("Background",      "Image"),
    "outfit_coherence":("Style",           "Sparkles"),
    "mood_alignment":  ("Atmosphere",      "Sun"),
    "color_harmony":   ("Color Harmony",   "Palette"),
    "depth_bokeh":     ("Depth & Bokeh",   "Eye"),
    "composition":     ("Composition",     "Layout"),
    "visual_pop":      ("Visual Pop",      "Sparkles"),
    "sharpness":       ("Sharpness",       "Crosshair"),
    "denoise_quality": ("Noise/Grain",     "Zap"),
    "exposure":        ("Exposure",        "Sun"),
    "resolution":      ("Resolution",      "Monitor"),
}

def extract_subs(raw: dict) -> dict[str, float]:
    """Extract all 16 sub-scores from a raw analyze-image response."""
    out = {}
    qs = raw.get("quantum_scores") or {}
    for cat_key, cat_data in qs.items():
        if not isinstance(cat_data, dict):
            continue
        for sub_key, sub_val in (cat_data.get("subScores") or {}).items():
            if isinstance(sub_val, (int, float)):
                out[sub_key] = round(float(sub_val), 2)
    return out

scores = json.loads(SCORES_F.read_text(encoding='utf-8'))
results = json.loads(RESULTS_F.read_text(encoding='utf-8'))

# Build before-sub lookup: image_key -> {sub: float}
before_subs: dict[str, dict] = {}
for key, entry in scores.items():
    if key.startswith("before_"):
        # key = "before_Profil_1.png" -> "Profil_1.png"
        img_key = key[len("before_"):]
        before_subs[img_key] = extract_subs(entry.get("raw", {}))

# Build after-sub lookup: (source_img_key, pass) -> {sub: float}
after_subs: dict[tuple, dict] = {}
for key, entry in scores.items():
    if key.startswith("after_"):
        # key = "after_selfies_2.png_medium" or "after_Profil_9.png_intense"
        rest = key[len("after_"):]
        # last segment after last _ is pass; rest before that is source_img
        m = re.match(r'^(.+\.png)_(medium|intense)$', rest)
        if m:
            img_key = m.group(1)   # e.g. "selfies_2.png"
            pass_   = m.group(2)
            after_subs[(img_key, pass_)] = extract_subs(entry.get("raw", {}))

def best_for_case(before_path: str, after_path: str) -> list[dict]:
    """Given paths like /assets/examples/01_selfies_2_before.png, compute top-4 criteria."""
    # Parse slug: XX_source_imageName_before/after.png
    # e.g. 01_selfies_2_before -> source=selfies, image=2 -> img_key=selfies_2.png
    m = re.match(r'^\d+_(\w+)_(\w+)_(before|after)\.png$',
                 Path(before_path).name)
    if not m:
        return []
    source = m.group(1)   # selfies or Profil
    img_num = m.group(2)  # e.g. 2

    img_key = f"{source}_{img_num}.png"

    b_subs = before_subs.get(img_key, {})
    if not b_subs:
        return []

    # Try both passes to find the best after_subs
    a_subs = (after_subs.get((img_key, 'medium'))
              or after_subs.get((img_key, 'intense'))
              or {})
    if not a_subs:
        return []

    deltas = {k: round(a_subs.get(k, 0) - b_subs.get(k, 0), 2)
              for k in set(b_subs) | set(a_subs)
              if b_subs.get(k) and a_subs.get(k)}

    top4 = sorted(deltas.items(), key=lambda x: x[1], reverse=True)[:4]

    criteria = []
    for sub_key, gain in top4:
        if sub_key in SUB_LABELS and gain > 0:
            label, icon = SUB_LABELS[sub_key]
            criteria.append({
                "key":     sub_key,
                "label":   label,
                "gainPts": gain,
                "icon":    icon,
            })
    return criteria

# Read current heroShowcaseData.ts
ts_text = TS_PATH.read_text(encoding='utf-8')

# Parse SHOWCASE_MOCK entries by regex and rebuild with real criteria
def ts_criterion(cr: dict) -> str:
    return (f"      {{ key: '{cr['key']}', label: '{cr['label']}', "
            f"gainPts: {cr['gainPts']}, icon: '{cr['icon']}' }}")

# Find each entry block and replace its criteria
entry_pattern = re.compile(
    r"(  \{.*?beforeImage: '([^']+)'.*?afterImage:  '([^']+)'.*?criteria: \[).*?(\],\n  \},)",
    re.DOTALL
)

def replace_criteria(m):
    prefix    = m.group(1)
    before_p  = m.group(2)
    after_p   = m.group(3)
    suffix    = m.group(4)
    criteria  = best_for_case(before_p, after_p)
    if not criteria:
        print(f"  WARNING: no criteria for {before_p}")
        return m.group(0)
    lines = ["\n"]
    for cr in criteria:
        lines.append(f"{ts_criterion(cr)},\n")
    lines.append("    ")
    return prefix + "".join(lines) + suffix

new_ts = entry_pattern.sub(replace_criteria, ts_text)

TS_PATH.write_text(new_ts, encoding='utf-8')
print(f"Updated {TS_PATH.relative_to(BASE_DIR)}")

# Verify
matches = list(entry_pattern.finditer(new_ts))
filled = sum(1 for m in matches if m.group(0).count("gainPts") > 0)
print(f"Cases with criteria: {filled}/{len(matches)}")
