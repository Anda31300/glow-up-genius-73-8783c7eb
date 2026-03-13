/**
 * degrade_before.ts — Transform clean stock photos into convincing amateur phone shots
 *
 * Applies per-category "cheap phone camera" treatment:
 *   - JPEG re-encode quality 40-55 (compression artifacts + chroma subsampling)
 *   - Warm/mixed color tint (incandescent indoor, harsh sun, flash)
 *   - Reduced saturation (washed-out look)
 *   - Slight blur sigma 0.4-0.9 (cheap lens / hand shake)
 *   - Brightness tweak (over/under-exposed)
 *   - Multiple JPEG passes for stacked artifacts
 *
 * Usage:
 *   npx tsx scripts/degrade_before.ts              # dry-run (shows plan)
 *   npx tsx scripts/degrade_before.ts --run        # process all categories
 *   npx tsx scripts/degrade_before.ts --run --only=selfie
 */

import sharp from "sharp";
import * as fs from "fs";
import * as path from "path";

const ASSETS = path.resolve(process.cwd(), "public/assets/examples");

interface Treatment {
  label: string;
  tint: string;          // warm tint hex color
  brightness: number;    // 1.0 = no change
  saturation: number;    // 1.0 = no change, <1 = washed out
  blur: number;          // sigma — 0 = off, 0.5 = subtle, 1.0 = visible
  jpegQuality: number;   // first pass
  jpegPasses: number;    // how many JPEG re-encodes (stacks artifacts)
}

const TREATMENTS: Record<string, Treatment> = {
  selfie: {
    label: "Indoor phone selfie — yellow light, cheap front cam",
    tint: "#FFCC80",       // warm incandescent yellow
    brightness: 0.92,      // slightly underexposed (front cam)
    saturation: 0.68,      // washed out
    blur: 0.65,            // front cam = soft
    jpegQuality: 48,
    jpegPasses: 2,
  },
  couple: {
    label: "Outdoor midday — harsh sun, blown highlights",
    tint: "#FFE5B0",       // warm overexposed sun
    brightness: 1.15,      // overexposed (midday)
    saturation: 0.62,      // bleached by sun
    blur: 0.35,
    jpegQuality: 52,
    jpegPasses: 2,
  },
  products: {
    label: "Home shelf — mixed light, wrong white balance",
    tint: "#FFAA60",       // orange-ish mixed light
    brightness: 0.88,      // slightly dark (no ring light)
    saturation: 0.75,
    blur: 0.45,
    jpegQuality: 50,
    jpegPasses: 2,
  },
  nature: {
    label: "Travel phone shot — flat overcast, cold & washed",
    tint: "#C8D8F0",       // cold blue-grey overcast
    brightness: 1.05,
    saturation: 0.58,      // very flat
    blur: 0.3,
    jpegQuality: 55,
    jpegPasses: 2,
  },
  pets: {
    label: "Home snapshot — flash warmth, motion blur",
    tint: "#FFB860",       // flash warm
    brightness: 1.08,
    saturation: 0.72,
    blur: 0.85,            // dog = movement
    jpegQuality: 45,       // most degraded
    jpegPasses: 3,
  },
};

async function degradeImage(
  inputPath: string,
  outputPath: string,
  t: Treatment
): Promise<void> {
  // Build first pass
  let pipeline = sharp(inputPath)
    .modulate({ brightness: t.brightness, saturation: t.saturation })
    .tint(t.tint);

  if (t.blur > 0) pipeline = pipeline.blur(t.blur);

  // First JPEG encode
  let buf = await pipeline.jpeg({ quality: t.jpegQuality, chromaSubsampling: "4:2:0" }).toBuffer();

  // Additional passes stack more artifacts
  for (let i = 1; i < t.jpegPasses; i++) {
    buf = await sharp(buf)
      .jpeg({ quality: t.jpegQuality + 8, chromaSubsampling: "4:2:0" }) // slightly higher on extra passes
      .toBuffer();
  }

  // Save final result
  await sharp(buf).jpeg({ quality: t.jpegQuality, chromaSubsampling: "4:2:0" }).toFile(outputPath);
}

async function main() {
  const args = process.argv.slice(2);
  const isLive = args.includes("--run");
  const onlyArg = args.find(a => a.startsWith("--only="));
  const onlyCategory = onlyArg ? onlyArg.split("=")[1] : null;

  const categories = Object.keys(TREATMENTS).filter(
    c => !onlyCategory || c === onlyCategory
  );

  if (!isLive) {
    console.log("\n═══ DRY RUN — add --run to execute ═══\n");
    for (const cat of categories) {
      const dir = path.join(ASSETS, cat, "new-candidates");
      const inputs = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /\.(jpg|jpeg|png)$/i.test(f)) : [];
      const t = TREATMENTS[cat];
      console.log(`  ${cat.toUpperCase()} (${inputs.length} photos)`);
      console.log(`    → ${t.label}`);
      console.log(`    → tint:${t.tint} | brightness:${t.brightness} | saturation:${t.saturation} | blur:${t.blur} | JPEG:${t.jpegQuality}×${t.jpegPasses}`);
      for (const f of inputs) console.log(`    → ${f} → degraded-${f}`);
      console.log();
    }
    console.log("  Run with: npx tsx scripts/degrade_before.ts --run\n");
    return;
  }

  console.log(`\n═══ DEGRADE BEFORE PHOTOS (${categories.join(", ")}) ═══\n`);

  let ok = 0, fail = 0;

  for (const cat of categories) {
    const dir = path.join(ASSETS, cat, "new-candidates");
    if (!fs.existsSync(dir)) {
      console.log(`  ⚠ ${cat}: no new-candidates/ folder, skipping`);
      continue;
    }

    const inputs = fs.readdirSync(dir).filter(f => /\.(jpg|jpeg|png)$/i.test(f) && !f.startsWith("degraded-"));
    const t = TREATMENTS[cat];

    console.log(`\n──── ${cat.toUpperCase()} — ${t.label} ────`);

    for (const file of inputs) {
      const inputPath = path.join(dir, file);
      const outputPath = path.join(dir, `degraded-${file.replace(/\.(jpg|jpeg|png)$/i, ".jpg")}`);

      process.stdout.write(`  ${file} → degraded-... `);
      try {
        await degradeImage(inputPath, outputPath, t);
        const origSz = fs.statSync(inputPath).size;
        const newSz = fs.statSync(outputPath).size;
        console.log(`✓ (${(origSz/1024).toFixed(0)}KB → ${(newSz/1024).toFixed(0)}KB)`);
        ok++;
      } catch (e) {
        console.log(`✗ ${e instanceof Error ? e.message : String(e)}`);
        fail++;
      }
    }
  }

  console.log(`\n═══════════════════════════════════════`);
  console.log(`  DONE: ${ok} degraded, ${fail} failed`);
  console.log(`  Output: public/assets/examples/[cat]/new-candidates/degraded-*.jpg`);
  console.log(`═══════════════════════════════════════\n`);
}

main().catch(console.error);
