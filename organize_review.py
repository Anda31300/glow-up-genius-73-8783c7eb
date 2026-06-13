#!/usr/bin/env python3
"""
organize_review.py — Reorganize showcase_output_v2 into showcase_review/
Structure: showcase_review/<source>_<person>/{before.png, medium/, intense/}
Can be run while the pipeline is still generating (picks up whatever exists).
"""
import shutil
from pathlib import Path

BASE_DIR    = Path(r"C:\Users\Utilisateur\Desktop\glow-up-genius-73-8783c7eb")
OUT_DIR     = BASE_DIR / "showcase_output_v2"
REVIEW_ROOT = BASE_DIR / "showcase_review"
PASS_LABEL  = {"balanced": "medium", "intense": "intense"}

REVIEW_ROOT.mkdir(exist_ok=True)
count = 0

for pass_dir in OUT_DIR.iterdir():
    if not pass_dir.is_dir() or pass_dir.name not in PASS_LABEL:
        continue
    folder_name = PASS_LABEL[pass_dir.name]
    for source_dir in sorted(pass_dir.iterdir()):     # Profil / selfies
        if not source_dir.is_dir(): continue
        orig_source = BASE_DIR / source_dir.name      # original image folder
        for person_dir in sorted(source_dir.iterdir()):
            if not person_dir.is_dir(): continue
            person_id = f"{source_dir.name}_{person_dir.name}"
            dest = REVIEW_ROOT / person_id / folder_name
            dest.mkdir(parents=True, exist_ok=True)

            # Copy original before image (once, in medium folder step)
            if folder_name == "medium":
                before_dest = REVIEW_ROOT / person_id / "before.png"
                if not before_dest.exists():
                    for ext in (".png", ".jpg", ".jpeg"):
                        orig = orig_source / f"{person_dir.name}{ext}"
                        if orig.exists():
                            shutil.copy2(orig, before_dest)
                            break

            # Copy the 4 variants
            for v in sorted(person_dir.glob("after_v*.png")):
                slot = v.stem.split("_v")[-1]
                out = dest / f"v{slot}.png"
                shutil.copy2(v, out)
                count += 1

print(f"\nDone — {count} variants organized in {REVIEW_ROOT}\n")
for person_dir in sorted(REVIEW_ROOT.iterdir()):
    if not person_dir.is_dir(): continue
    medium_n  = len(list((person_dir / "medium").glob("*.png")))  if (person_dir / "medium").exists()  else 0
    intense_n = len(list((person_dir / "intense").glob("*.png"))) if (person_dir / "intense").exists() else 0
    before    = "before.png" if (person_dir / "before.png").exists() else "no before"
    print(f"  {person_dir.name:25s}  medium={medium_n}/4  intense={intense_n}/4  [{before}]")
