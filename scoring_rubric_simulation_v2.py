"""
SCORING RUBRIC SIMULATION v2 — Mission 2C Gate 2
Correct model: works on CATEGORY scores (4 values, 0.5-increment resolution)
not final_score (which is weighted avg, 0.1 resolution).

Flow:
  sub_scores (16, after) + criteria_deltas (16 deltas)
  → before sub_scores = after - delta
  → category_score_after = avg(4 sub_scores) rounded to 0.5
  → category_score_before = avg(4 before sub_scores) rounded to 0.5
  → final_score = weighted sum of 4 category scores

Rubric anchor shift model (applied to CATEGORY scores only):
  Current: 7.5 = professional result (ceiling for enhanced images)
  Candidate: 7.0 = professional, 8.0 = excellent

  Effect on category scores:
  - Category score at 7.5 (old professional ceiling) → can now go to 8.0
    IF quality genuinely supports "excellent" = 8.0 under new rubric
  - Category score at 7.0 (currently "near professional") → stays at 7.0
    (the "good quality 6-7" range is unchanged, and 7.0 now = "professional floor")
  - Category score <= 6.5 → unchanged

  Conservative scenario: only categories currently at 7.5 can rise to 8.0
  Optimistic scenario: categories at 7.0-7.5 rise by +0.5

Weights used (DEFAULT from scoringConstants.ts — fallback when no context):
  identity: 0.30, aesthetic: 0.35, technical: 0.20, theme: 0.15
  (contextual weights vary by context, but we don't have them per entry)
"""

import json, sys
sys.stdout.reconfigure(encoding='utf-8')

DATA_PATH = "showcase_matrix/matrix_results.json"

with open(DATA_PATH, "r", encoding="utf-8") as f:
    raw = json.load(f)

entries = list(raw.values()) if isinstance(raw, dict) else raw
valid = [e for e in entries if e.get("status", "").startswith("VALID") and
         "sub_scores" in e and "criteria_deltas" in e and
         e["before_score"] is not None and e["after_score"] is not None]

print("SCORING RUBRIC SIMULATION v2 -- Mission 2C Gate 2")
print("Correct model: category scores (0.5 increments), not final_score")
print("Total valid entries with sub_scores:", len(valid))

CATEGORIES = ["identity", "theme", "aesthetics", "technical"]
CAT_KEYS = {
    "identity":   ["identity.osteological", "identity.skin_texture", "identity.skin_tone", "identity.feature_fidelity"],
    "theme":      ["theme.lighting_match", "theme.background_logic", "theme.outfit_coherence", "theme.mood_alignment"],
    "aesthetics": ["aesthetics.color_harmony", "aesthetics.depth_bokeh", "aesthetics.composition", "aesthetics.visual_pop"],
    "technical":  ["technical.sharpness", "technical.denoise_quality", "technical.exposure", "technical.resolution"],
}
DEFAULT_WEIGHTS = {"identity": 0.30, "aesthetics": 0.35, "technical": 0.20, "theme": 0.15}

def round_half(v):
    return round(v * 2) / 2

def get_category_scores(sub_dict, cat_keys):
    scores = {}
    for cat, keys in cat_keys.items():
        vals = [sub_dict.get(k, 5.0) for k in keys]
        scores[cat] = round_half(sum(vals) / len(vals))
    return scores

def compute_final(cat_scores, weights):
    total = sum(cat_scores[c] * weights[c] for c in CATEGORIES)
    return round(total * 10) / 10

# Rubric shift: only applies to category scores
def shift_conservative(cat_score):
    """Only free categories stuck at 7.5 ceiling to go to 8.0."""
    if cat_score == 7.5:
        return 8.0
    return cat_score

def shift_optimistic(cat_score):
    """Also let 7.0 categories rise to 7.5 (now at new 'professional' floor)."""
    if cat_score >= 7.0:
        return min(10.0, cat_score + 0.5)
    return cat_score

results = []
for e in valid:
    ss_after = e["sub_scores"]
    deltas = e["criteria_deltas"]
    # Reconstruct before sub_scores
    ss_before = {k: ss_after.get(k, 5.0) - deltas.get(k, 0.0) for k in ss_after}

    # Category scores (rounded to 0.5)
    cat_after  = get_category_scores(ss_after, CAT_KEYS)
    cat_before = get_category_scores(ss_before, CAT_KEYS)

    # Current final scores (reconstructed from sub_scores)
    fs_after_cur  = compute_final(cat_after, DEFAULT_WEIGHTS)
    fs_before_cur = compute_final(cat_before, DEFAULT_WEIGHTS)
    delta_cur = round(fs_after_cur - fs_before_cur, 2)

    # Conservative: only after categories at 7.5 rise to 8.0
    cat_after_con  = {c: shift_conservative(cat_after[c]) for c in CATEGORIES}
    cat_before_con = {c: cat_before[c] for c in CATEGORIES}  # before unchanged
    fs_after_con  = compute_final(cat_after_con, DEFAULT_WEIGHTS)
    fs_before_con = compute_final(cat_before_con, DEFAULT_WEIGHTS)
    delta_con = round(fs_after_con - fs_before_con, 2)

    # Optimistic: both after AND before can rise
    cat_after_opt  = {c: shift_optimistic(cat_after[c]) for c in CATEGORIES}
    cat_before_opt = {c: shift_optimistic(cat_before[c]) for c in CATEGORIES}
    fs_after_opt  = compute_final(cat_after_opt, DEFAULT_WEIGHTS)
    fs_before_opt = compute_final(cat_before_opt, DEFAULT_WEIGHTS)
    delta_opt = round(fs_after_opt - fs_before_opt, 2)

    results.append({
        "before_score": e["before_score"],    # actual score from matrix
        "after_score": e["after_score"],       # actual score from matrix
        "delta_actual": round(e["after_score"] - e["before_score"], 2),
        "fs_before_cur": fs_before_cur,        # reconstructed
        "fs_after_cur": fs_after_cur,
        "delta_cur": delta_cur,
        "fs_before_con": fs_before_con,
        "fs_after_con": fs_after_con,
        "delta_con": delta_con,
        "fs_before_opt": fs_before_opt,
        "fs_after_opt": fs_after_opt,
        "delta_opt": delta_opt,
        "cat_after": cat_after,
        "cat_before": cat_before,
    })

# Sort for sample selection
by_delta = sorted(results, key=lambda x: x["delta_actual"])
low_delta   = [e for e in by_delta if e["delta_actual"] <= 0.5][:5]
avg_delta   = [e for e in by_delta if 0.9 <= e["delta_actual"] <= 1.2][:5]
high_delta  = sorted([e for e in by_delta if e["delta_actual"] >= 1.5], key=lambda x: -x["delta_actual"])[:5]
high_before = sorted([e for e in results if e["before_score"] >= 6.5], key=lambda x: -x["before_score"])[:5]

HDR = "{:<8} {:>6} {:>6} {:>6} | {:>6} {:>6} {:>6} {:>7} | {:>6} {:>6} {:>6} {:>7}"
print()
print("Columns: BEF=before_score  AFT=after_score  D=delta")
print("CON=conservative (only 7.5→8.0 for after)  OPT=optimistic (+0.5 for all >=7.0)")
print()

def print_group(label, group):
    if not group:
        print("  [EMPTY: " + label + "]")
        return
    print("-- " + label + " --")
    print(HDR.format("CAT-AFT", "BEF", "AFT", "D_ACT", "BF_R", "AF_R", "D_CUR",
                     "D_CON", "BF_O", "AF_O", "D_OPT", "DD_OPT"))
    print("-" * 90)
    for r in group:
        ca = r["cat_after"]
        dominant = max(CATEGORIES, key=lambda c: ca[c])
        dom_score = ca[dominant]
        dd_opt = round(r["delta_opt"] - r["delta_cur"], 2)
        print(HDR.format(
            dominant[:7] + "=" + "{:.1f}".format(dom_score),
            "{:.1f}".format(r["before_score"]),
            "{:.1f}".format(r["after_score"]),
            "{:.2f}".format(r["delta_actual"]),
            "{:.1f}".format(r["fs_before_cur"]),
            "{:.1f}".format(r["fs_after_cur"]),
            "{:.2f}".format(r["delta_cur"]),
            "{:.2f}".format(r["delta_con"]),
            "{:.1f}".format(r["fs_before_opt"]),
            "{:.1f}".format(r["fs_after_opt"]),
            "{:.2f}".format(r["delta_opt"]),
            "{:+.2f}".format(dd_opt),
        ))
        # Show all category scores (after)
        cats_str = " ".join(c[:2].upper() + "=" + "{:.1f}".format(ca[c]) for c in CATEGORIES)
        before_cats = r["cat_before"]
        bcats_str = " ".join(c[:2].upper() + "=" + "{:.1f}".format(before_cats[c]) for c in CATEGORIES)
        print("       after_cats:  " + cats_str + "   before_cats: " + bcats_str)

print_group("LOW_DELTA (<=0.5)", low_delta)
print()
print_group("AVG_DELTA (0.9-1.2)", avg_delta)
print()
print_group("HIGH_DELTA (>=1.5)", high_delta)
print()
print_group("HIGH_BEFORE (>=6.5)", high_before)

# ──── AGGREGATE STATISTICS ────
n = len(results)
avg_delta_actual = sum(r["delta_actual"] for r in results) / n
avg_delta_cur    = sum(r["delta_cur"] for r in results) / n
avg_delta_con    = sum(r["delta_con"] for r in results) / n
avg_delta_opt    = sum(r["delta_opt"] for r in results) / n

avg_after_cur = sum(r["fs_after_cur"] for r in results) / n
avg_after_con = sum(r["fs_after_con"] for r in results) / n
avg_after_opt = sum(r["fs_after_opt"] for r in results) / n

avg_before_cur = sum(r["fs_before_cur"] for r in results) / n
avg_before_con = sum(r["fs_before_con"] for r in results) / n
avg_before_opt = sum(r["fs_before_opt"] for r in results) / n

print()
print("=" * 60)
print("AGGREGATE SUMMARY (N=" + str(n) + ")")
print("=" * 60)
print("                    Actual   Reconstr  Conserv  Optimist")
print("Avg before_score:   {:.3f}    {:.3f}    {:.3f}    {:.3f}".format(
    sum(r["before_score"] for r in results)/n,
    avg_before_cur, avg_before_con, avg_before_opt))
print("Avg after_score:    {:.3f}    {:.3f}    {:.3f}    {:.3f}".format(
    sum(r["after_score"] for r in results)/n,
    avg_after_cur, avg_after_con, avg_after_opt))
print("Avg delta:          {:.3f}    {:.3f}    {:.3f}    {:.3f}".format(
    avg_delta_actual, avg_delta_cur, avg_delta_con, avg_delta_opt))
print()
print("Delta change vs reconstructed:")
print("  Conservative: {:+.3f}".format(avg_delta_con - avg_delta_cur))
print("  Optimistic:   {:+.3f}".format(avg_delta_opt - avg_delta_cur))
print()

# Distribution of after_score_conservative
after_con_dist = {}
after_opt_dist = {}
for r in results:
    a = r["fs_after_con"]
    b = r["fs_after_opt"]
    after_con_dist[a] = after_con_dist.get(a, 0) + 1
    after_opt_dist[b] = after_opt_dist.get(b, 0) + 1

print("After-score distribution (reconstructed):")
print("{:<6}  {:>10}  {:>12}  {:>12}".format("Score", "Reconstr", "Conservative", "Optimistic"))
all_keys = sorted(set(
    [r["fs_after_cur"] for r in results] +
    list(after_con_dist.keys()) +
    list(after_opt_dist.keys())
))
cur_dist = {}
for r in results:
    cur_dist[r["fs_after_cur"]] = cur_dist.get(r["fs_after_cur"], 0) + 1

for s in all_keys:
    c = cur_dist.get(s, 0)
    d = after_con_dist.get(s, 0)
    o = after_opt_dist.get(s, 0)
    bar = "#" * c
    print("{:<6}  {:>3} {:<35}   {:>3}   {:>3}".format(
        "{:.1f}".format(s), c, bar[:35], d, o))

print()

# Before-score distribution (does candidate inflate before?)
before_above_75_cur = sum(1 for r in results if r["fs_before_cur"] >= 7.5)
before_above_75_con = sum(1 for r in results if r["fs_before_con"] >= 7.5)
before_above_75_opt = sum(1 for r in results if r["fs_before_opt"] >= 7.5)
print("Before-scores >= 7.5 (inflation risk):")
print("  Reconstructed: " + str(before_above_75_cur) + " / " + str(n))
print("  Conservative:  " + str(before_above_75_con) + " / " + str(n))
print("  Optimistic:    " + str(before_above_75_opt) + " / " + str(n))

after_above_80_cur = sum(1 for r in results if r["fs_after_cur"] >= 8.0)
after_above_80_con = sum(1 for r in results if r["fs_after_con"] >= 8.0)
after_above_80_opt = sum(1 for r in results if r["fs_after_opt"] >= 8.0)
print("After-scores >= 8.0 (portfolio-grade):")
print("  Reconstructed: " + str(after_above_80_cur) + " / " + str(n))
print("  Conservative:  " + str(after_above_80_con) + " / " + str(n))
print("  Optimistic:    " + str(after_above_80_opt) + " / " + str(n))

# ---- Category score distribution for after images
print()
print("After-image category score distribution (how many are at 7.5 ceiling?):")
for cat in CATEGORIES:
    at_75 = sum(1 for r in results if r["cat_after"][cat] == 7.5)
    at_70 = sum(1 for r in results if r["cat_after"][cat] == 7.0)
    above_75 = sum(1 for r in results if r["cat_after"][cat] > 7.5)
    print("  " + cat + ": at-7.5=" + str(at_75) + " at-7.0=" + str(at_70) +
          " above-7.5=" + str(above_75) + " (would benefit from rubric unlock)")

print()
print("Before-image category score distribution (rubric inflation risk):")
for cat in CATEGORIES:
    at_70 = sum(1 for r in results if r["cat_before"][cat] == 7.0)
    at_75 = sum(1 for r in results if r["cat_before"][cat] == 7.5)
    above_75 = sum(1 for r in results if r["cat_before"][cat] > 7.5)
    print("  " + cat + ": at-7.0=" + str(at_70) + " at-7.5=" + str(at_75) +
          " above-7.5=" + str(above_75) + " (inflation risk if rubric raises these)")

# ---- Summary for Gate 3: inflation risk
print()
print("=" * 60)
print("GATE 3 -- SCORE INFLATION RISK ASSESSMENT")
print("=" * 60)
print("Before-score distribution:")
before_dist = {}
for r in results:
    b = r["before_score"]
    before_dist[b] = before_dist.get(b, 0) + 1
for s in sorted(before_dist.keys()):
    bar = "#" * before_dist[s]
    print("  {:.1f}: {:>3}  {}".format(s, before_dist[s], bar))

print()
print("Risk: does candidate rubric push mediocre before images above 7.0?")
mediocre_inflated_con = sum(1 for r in results
                             if r["before_score"] < 6.5 and r["fs_before_con"] >= 6.5)
mediocre_inflated_opt = sum(1 for r in results
                             if r["before_score"] < 6.5 and r["fs_before_opt"] >= 6.5)
print("  Before <6.5 that gain >=6.5 under conservative: " + str(mediocre_inflated_con))
print("  Before <6.5 that gain >=6.5 under optimistic:   " + str(mediocre_inflated_opt))

# ---- Key question: does delta improve or not?
better_con = sum(1 for r in results if r["delta_con"] > r["delta_cur"])
same_con   = sum(1 for r in results if r["delta_con"] == r["delta_cur"])
worse_con  = sum(1 for r in results if r["delta_con"] < r["delta_cur"])
better_opt = sum(1 for r in results if r["delta_opt"] > r["delta_cur"])
same_opt   = sum(1 for r in results if r["delta_opt"] == r["delta_cur"])
worse_opt  = sum(1 for r in results if r["delta_opt"] < r["delta_cur"])
print()
print("Does rubric change improve the DELTA?")
print("  Conservative: better=" + str(better_con) + " same=" + str(same_con) + " worse=" + str(worse_con))
print("  Optimistic:   better=" + str(better_opt) + " same=" + str(same_opt) + " worse=" + str(worse_opt))
