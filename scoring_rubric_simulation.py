"""
SCORING CALIBRATION SIMULATION — Mission 2C Gate 2
Local only. No API calls. No production changes.

Models the estimated effect of candidate rubric on before/after scores using
the scoring resolution (0.5 increments) and the rubric anchor shift.

Current rubric:
  6-7: Good quality, acceptable for publishing
  7.5: Professional result — clear measurable improvement
  8-9: Excellent, portfolio-grade enhancement

Candidate rubric:
  7.0: professional result with clear measurable improvement
  8.0: excellent, portfolio-grade enhancement with significant visible transformation
  9.0+: exceptional / near-flawless result

Model:
  Scores are in 0.5 increments. The candidate rubric shifts the "professional" anchor
  from 7.5 to 7.0 and "excellent" from 8.0 to 8.0 (explicit).

  Key: the 6-7 range description is UNCHANGED. Before images (avg 6.09) sit here.
  After images (7.0-7.5) sit at/below the old professional anchor.

Estimated shift per score point:
  <= 6.5 : no shift (deep "acceptable/good" range — rubric unchanged)
  7.0    : +0.0 to +0.5 (now AT the new "professional" floor — Gemini may push higher)
  7.5    : +0.5 (old ceiling becomes sub-excellent — natural jump to 8.0)
  8.0+   : +0.5 (room to move toward 8.5-9.0 if genuinely portfolio-grade)

We model two scenarios:
  Conservative: 7.0 → +0.0, 7.5 → +0.5
  Optimistic:   7.0 → +0.5, 7.5 → +0.5, 8.0 → +0.5
"""

import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

DATA_PATH = "showcase_matrix/matrix_results.json"

with open(DATA_PATH, "r", encoding="utf-8") as f:
    raw = json.load(f)

entries = list(raw.values()) if isinstance(raw, dict) else raw
valid = [e for e in entries if e.get("status", "").startswith("VALID") and
         "before_score" in e and "after_score" in e and
         e["before_score"] is not None and e["after_score"] is not None and
         not e.get("isEstimated", False)]

print("=== SCORING RUBRIC SIMULATION — Mission 2C Gate 2 ===")
print("Total valid entries:", len(valid))

# ── Compute deltas ──
for e in valid:
    e["delta"] = round(e["after_score"] - e["before_score"], 2)

# ── Select 20 representative samples ──
valid_sorted_delta = sorted(valid, key=lambda x: x["delta"])

low_delta    = [e for e in valid_sorted_delta if e["delta"] <= 0.7][:5]
avg_delta    = sorted([e for e in valid_sorted_delta if 0.9 <= e["delta"] <= 1.2],
                      key=lambda x: x["delta"])[:5]
high_delta   = sorted([e for e in valid_sorted_delta if e["delta"] >= 1.5],
                      key=lambda x: -x["delta"])[:5]
high_before  = sorted([e for e in valid if e["before_score"] >= 6.5],
                      key=lambda x: -x["before_score"])[:5]

samples = {
    "LOW_DELTA (≤0.7)":    low_delta,
    "AVG_DELTA (0.9-1.2)": avg_delta,
    "HIGH_DELTA (≥1.5)":   high_delta,
    "HIGH_BEFORE (≥6.5)":  high_before,
}

def rubric_shift_conservative(score):
    """Minimal expected shift — only removes the 7.5 ceiling."""
    if score <= 6.5:
        return 0.0
    elif score == 7.0:
        return 0.0   # 7.0 stays 7.0 (now AT professional floor, not above)
    elif score == 7.5:
        return 0.5   # ceiling removed: 7.5 → 8.0
    elif score >= 8.0:
        return 0.5   # existing "excellent" results also gain room
    return 0.0

def rubric_shift_optimistic(score):
    """Moderate shift — 7.0 also benefits from being redefined as professional."""
    if score <= 6.5:
        return 0.0
    elif score == 7.0:
        return 0.5   # now = professional floor → Gemini pushes to 7.5
    elif score == 7.5:
        return 0.5   # old ceiling → 8.0 (good professional)
    elif score >= 8.0:
        return 0.5   # gains room toward 9.0
    return 0.0

def round_half(val):
    return round(val * 2) / 2  # enforce 0.5 increment resolution

COL = "{:<12} {:>8} {:>8} {:>7} | {:>8} {:>8} {:>7} {:>8} | {:>8} {:>8} {:>7} {:>8}"
HEADER = COL.format(
    "ID", "BEF_CUR", "AFT_CUR", "D_CUR",
    "BEF_CON", "AFT_CON", "D_CON", "ΔΔ_CON",
    "BEF_OPT", "AFT_OPT", "D_OPT", "ΔΔ_OPT"
)

# Track aggregate stats
all_delta_gains_con = []
all_delta_gains_opt = []
before_gains_con = []
before_gains_opt = []
after_gains_con = []
after_gains_opt = []

for group_name, group in samples.items():
    if not group:
        print("\n  [EMPTY GROUP: " + group_name + "]")
        continue
    print("\n── " + group_name + " ──")
    print(HEADER)
    print("-" * 110)
    for e in group:
        bid = str(e.get("id", e.get("input_path", "?")))[:10]
        bef = e["before_score"]
        aft = e["after_score"]
        d   = e["delta"]

        bef_con = round_half(bef + rubric_shift_conservative(bef))
        aft_con = round_half(aft + rubric_shift_conservative(aft))
        d_con   = round(aft_con - bef_con, 2)
        dd_con  = round(d_con - d, 2)

        bef_opt = round_half(bef + rubric_shift_optimistic(bef))
        aft_opt = round_half(aft + rubric_shift_optimistic(aft))
        d_opt   = round(aft_opt - bef_opt, 2)
        dd_opt  = round(d_opt - d, 2)

        all_delta_gains_con.append(dd_con)
        all_delta_gains_opt.append(dd_opt)
        before_gains_con.append(bef_con - bef)
        before_gains_opt.append(bef_opt - bef)
        after_gains_con.append(aft_con - aft)
        after_gains_opt.append(aft_opt - aft)

        print(COL.format(
            bid,
            "{:.1f}".format(bef), "{:.1f}".format(aft), "{:.2f}".format(d),
            "{:.1f}".format(bef_con), "{:.1f}".format(aft_con), "{:.2f}".format(d_con), "{:+.2f}".format(dd_con),
            "{:.1f}".format(bef_opt), "{:.1f}".format(aft_opt), "{:.2f}".format(d_opt), "{:+.2f}".format(dd_opt),
        ))

# ── Aggregate summary ──
n = len(all_delta_gains_con)
if n > 0:
    avg_ddcon = sum(all_delta_gains_con) / n
    avg_ddopt = sum(all_delta_gains_opt) / n
    avg_bef_con = sum(before_gains_con) / n
    avg_bef_opt = sum(before_gains_opt) / n
    avg_aft_con = sum(after_gains_con) / n
    avg_aft_opt = sum(after_gains_opt) / n

    print("\n\n═══════════════ AGGREGATE SUMMARY (N=" + str(n) + " cases) ═══════════════")
    print("                        CONSERVATIVE    OPTIMISTIC")
    print("Avg before_score shift:  {:+.3f}           {:+.3f}".format(avg_bef_con, avg_bef_opt))
    print("Avg after_score shift:   {:+.3f}           {:+.3f}".format(avg_aft_con, avg_aft_opt))
    print("Avg DELTA shift (ΔΔ):    {:+.3f}           {:+.3f}".format(avg_ddcon, avg_ddopt))
    print("(positive ΔΔ = delta improves = user sees bigger gain)")

    con_positive = sum(1 for x in all_delta_gains_con if x > 0)
    con_neutral  = sum(1 for x in all_delta_gains_con if x == 0)
    con_negative = sum(1 for x in all_delta_gains_con if x < 0)
    opt_positive = sum(1 for x in all_delta_gains_opt if x > 0)
    opt_neutral  = sum(1 for x in all_delta_gains_opt if x == 0)
    opt_negative = sum(1 for x in all_delta_gains_opt if x < 0)
    print("\nDelta outcome distribution:")
    print("  CONSERVATIVE: delta improves=" + str(con_positive) + " neutral=" + str(con_neutral) + " worse=" + str(con_negative))
    print("  OPTIMISTIC:   delta improves=" + str(opt_positive) + " neutral=" + str(opt_neutral) + " worse=" + str(opt_negative))

# ── Full distribution analysis on all 152 entries ──
print("\n\n═══════════════ FULL DISTRIBUTION ANALYSIS (N=" + str(len(valid)) + ") ═══════════════")

cur_after_dist = {}
con_after_dist = {}
opt_after_dist = {}
for e in valid:
    aft = e["after_score"]
    bef = e["before_score"]
    a_con = round_half(aft + rubric_shift_conservative(aft))
    a_opt = round_half(aft + rubric_shift_optimistic(aft))
    b_con = round_half(bef + rubric_shift_conservative(bef))
    b_opt = round_half(bef + rubric_shift_optimistic(bef))

    cur_after_dist[aft] = cur_after_dist.get(aft, 0) + 1
    con_after_dist[a_con] = con_after_dist.get(a_con, 0) + 1
    opt_after_dist[a_opt] = opt_after_dist.get(a_opt, 0) + 1

print("\nAfter-score distribution comparison:")
print("{:<8} {:>10} {:>12} {:>12}".format("Score", "Current", "Conservative", "Optimistic"))
all_keys = sorted(set(list(cur_after_dist.keys()) + list(con_after_dist.keys()) + list(opt_after_dist.keys())))
for s in all_keys:
    cur_n = cur_after_dist.get(s, 0)
    con_n = con_after_dist.get(s, 0)
    opt_n = opt_after_dist.get(s, 0)
    bar_cur = "█" * cur_n
    print("{:<8} {:>3} {:<40} {:>3}  {:>3}".format(
        "{:.1f}".format(s),
        cur_n, bar_cur[:40],
        con_n, opt_n
    ))

# Before-score dist (does the rubric inflate before scores?)
before_above_7_con = sum(1 for e in valid
                         if round_half(e["before_score"] + rubric_shift_conservative(e["before_score"])) >= 7.0)
before_above_7_opt = sum(1 for e in valid
                         if round_half(e["before_score"] + rubric_shift_optimistic(e["before_score"])) >= 7.0)
before_above_7_cur = sum(1 for e in valid if e["before_score"] >= 7.0)

print("\nBefore-scores ≥ 7.0 (inflation risk):")
print("  Current:      " + str(before_above_7_cur) + " / " + str(len(valid)) + " (" + "{:.1f}".format(100*before_above_7_cur/len(valid)) + "%)")
print("  Conservative: " + str(before_above_7_con) + " / " + str(len(valid)) + " (" + "{:.1f}".format(100*before_above_7_con/len(valid)) + "%)")
print("  Optimistic:   " + str(before_above_7_opt) + " / " + str(len(valid)) + " (" + "{:.1f}".format(100*before_above_7_opt/len(valid)) + "%)")

# After-scores above 8.0 (portfolio-grade claims)
after_above_8_cur = sum(1 for e in valid if e["after_score"] >= 8.0)
after_above_8_con = sum(1 for e in valid
                        if round_half(e["after_score"] + rubric_shift_conservative(e["after_score"])) >= 8.0)
after_above_8_opt = sum(1 for e in valid
                        if round_half(e["after_score"] + rubric_shift_optimistic(e["after_score"])) >= 8.0)
print("\nAfter-scores ≥ 8.0 (portfolio-grade threshold):")
print("  Current:      " + str(after_above_8_cur) + " / " + str(len(valid)) + " (0% — hard ceiling)")
print("  Conservative: " + str(after_above_8_con) + " / " + str(len(valid)) + " (" + "{:.1f}".format(100*after_above_8_con/len(valid)) + "%)")
print("  Optimistic:   " + str(after_above_8_opt) + " / " + str(len(valid)) + " (" + "{:.1f}".format(100*after_above_8_opt/len(valid)) + "%)")

# ── Delta improvement by group ──
print("\nEstimated avg delta per score band (current after_score):")
for band_label, band_min, band_max in [
    ("after 7.0-7.4", 7.0, 7.4),
    ("after = 7.5",   7.5, 7.5),
    ("before ≥ 7.0",  None, None),
]:
    if band_label == "before ≥ 7.0":
        group_e = [e for e in valid if e["before_score"] >= 7.0]
    else:
        group_e = [e for e in valid if band_min <= e["after_score"] <= band_max]
    if not group_e:
        continue
    cur_avg_delta = sum(e["delta"] for e in group_e) / len(group_e)
    con_avg_delta = sum(
        round_half(e["after_score"] + rubric_shift_conservative(e["after_score"])) -
        round_half(e["before_score"] + rubric_shift_conservative(e["before_score"]))
        for e in group_e
    ) / len(group_e)
    opt_avg_delta = sum(
        round_half(e["after_score"] + rubric_shift_optimistic(e["after_score"])) -
        round_half(e["before_score"] + rubric_shift_optimistic(e["before_score"]))
        for e in group_e
    ) / len(group_e)
    print("  " + band_label + " (n=" + str(len(group_e)) + "): current avg delta=" + "{:.3f}".format(cur_avg_delta) +
          " | conservative=" + "{:.3f}".format(con_avg_delta) + " | optimistic=" + "{:.3f}".format(opt_avg_delta))

print("\n=== GATE 3 — INFLATION RISK ASSESSMENT ===")
print("Does candidate rubric make mediocre before photos too high?")
before_dist = {}
for e in valid:
    b = e["before_score"]
    before_dist[b] = before_dist.get(b, 0) + 1
print("Current before-score distribution:")
for s in sorted(before_dist.keys()):
    print("  {:.1f}: {} entries".format(s, before_dist[s]))
