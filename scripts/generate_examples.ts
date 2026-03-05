/**
 * generate_examples.ts — v2
 *
 * Generates hero landing page "after" examples using the REAL enhance-image pipeline.
 * Uses EXISTING before images (no FLUX generation).
 *
 * For each category × mode (studio/magic):
 *   - 1 call with balanced → ~4 variants
 *   - 1 call with intense  → ~4 variants
 *   Total ~8 candidates per mode → user picks best 3
 *
 * 5 categories × 2 modes × 2 intensities = 20 enhance-image calls
 *
 * Usage:
 *   REPLICATE_API_TOKEN=r8_xxx npx tsx scripts/generate_examples.ts
 *
 * Output: public/assets/examples/{category}/{mode}/after-bal-{1-N}.png
 *         public/assets/examples/{category}/{mode}/after-int-{1-N}.png
 *
 * Next: review images, keep best 3 per mode, rename to after-1/2/3, update constants.ts
 */

import * as fs from "fs";
import * as path from "path";

// ─── CONFIG ───────────────────────────────────────────────
const SUPABASE_URL = "https://edokwhbnurvgirjtzmyf.supabase.co";
const SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkb2t3aGJudXJ2Z2lyanR6bXlmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzkwNTU4MywiZXhwIjoyMDc5NDgxNTgzfQ.qGkKc6E3cmoHFm5VjcbZ5VuAawbTASwEQ5-o-x8v-kE";

const CATEGORIES = ["selfie", "couple", "products", "nature", "pets"] as const;

// Backend category keys
const CATEGORY_BACKEND_KEYS: Record<string, string> = {
  selfie: "Selfie/Portrait",
  couple: "Couple/Group",
  products: "Products",
  nature: "Nature/Landscape",
  pets: "Pets/Animals",
};

// SubCategories for each category
const SUBCATEGORIES: Record<string, string> = {
  selfie: "Face",
  couple: "Couple",
  products: "Full Product",
  nature: "Full View",
  pets: "Dog",
};

// Derivatives per category for magic/creative mode
const MAGIC_DERIVATIVES: Record<string, string[]> = {
  selfie: ["Social Media"],
  couple: ["Social Media"],
  products: ["Luxury"],
  nature: ["Travel Blog"],
  pets: ["Social Media"],
};

// ─── API HELPERS ──────────────────────────────────────────
function loadEnv() {
  for (const f of [".env", ".env.local"]) {
    const p = path.resolve(process.cwd(), f);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, "utf-8").split("\n")) {
      const m = line.match(/^([^#=]+)=(.*)$/);
      if (m && !process.env[m[1].trim()]) {
        process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, "");
      }
    }
  }
}

function fileToB64(p: string): string {
  const buf = fs.readFileSync(p);
  return buf.toString("base64");
}

/**
 * Call the enhance-image edge function (full pipeline).
 * Returns array of variant image base64 strings.
 */
async function callEnhanceImage(
  imageBase64: string,
  category: string,
  subCategory: string,
  renderMode: "faithful" | "creative",
  intensityMode: "balanced" | "intense",
  derivatives: string[],
): Promise<Array<{ url: string; scores: Record<string, number>; strategy: string }>> {
  const body = {
    image: imageBase64,
    category,
    subCategory,
    mode: intensityMode,
    renderMode,
    bananaModel: "banana",
    derivatives,
    userLanguage: "en",
    targetAspectRatio: "1:1",
    detailLevel: "standard",
  };

  console.log(`    Calling enhance-image (${renderMode}/${intensityMode}, cat=${category})...`);

  const res = await fetch(`${SUPABASE_URL}/functions/v1/enhance-image`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      apikey: SERVICE_ROLE_KEY,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`enhance-image ${res.status}: ${errText.substring(0, 500)}`);
  }

  // Parse SSE stream
  const text = await res.text();

  console.log(`    Response length: ${text.length} chars`);

  const variants: Array<{ url: string; scores: Record<string, number>; strategy: string }> = [];

  const lines = text.split("\n");
  let dataLines = 0;
  for (const line of lines) {
    if (!line.startsWith("data: ")) continue;
    dataLines++;
    const jsonStr = line.slice(6).trim();
    if (!jsonStr || jsonStr === "[DONE]") continue;

    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.type === "variant" && parsed.url) {
        variants.push({
          url: parsed.url,
          scores: parsed.scores || {},
          strategy: parsed.strategy?.name || `variant-${parsed.variantIndex}`,
        });
      } else if (parsed.type === "error") {
        console.error(`    SSE error: ${parsed.message || JSON.stringify(parsed)}`);
      }
    } catch {
      // Skip non-JSON lines
    }
  }

  console.log(`    SSE data lines: ${dataLines}, variants extracted: ${variants.length}`);
  return variants;
}

// ─── MAIN ─────────────────────────────────────────────────
async function main() {
  loadEnv();
  const replicateToken = process.env.REPLICATE_API_TOKEN;
  if (!replicateToken) {
    console.error("Missing REPLICATE_API_TOKEN");
    process.exit(1);
  }

  // Create output dirs
  for (const cat of CATEGORIES) {
    for (const mode of ["studio", "magic"]) {
      fs.mkdirSync(path.resolve(process.cwd(), `public/assets/examples/${cat}/${mode}`), { recursive: true });
    }
  }

  let ok = 0, fail = 0;

  // ═══════════════════════════════════════════════════════
  // Verify all before images exist (no FLUX generation)
  // ═══════════════════════════════════════════════════════
  console.log("\n═══ CHECKING BEFORE IMAGES (existing, no FLUX) ═══\n");

  const beforePaths: Record<string, string> = {};
  for (const cat of CATEGORIES) {
    const dest = path.resolve(process.cwd(), `public/assets/examples/${cat}/before.jpg`);
    if (!fs.existsSync(dest)) {
      console.error(`[${cat}] MISSING before.jpg at ${dest} — skipping category`);
      fail++;
      continue;
    }
    console.log(`[${cat}] before.jpg OK`);
    beforePaths[cat] = dest;
  }

  // ═══════════════════════════════════════════════════════
  // Generate "after" via enhance-image pipeline
  // Per category × mode: 1 balanced call + 1 intense call
  // = 20 total calls (5 cat × 2 modes × 2 intensities)
  // ═══════════════════════════════════════════════════════
  console.log("\n═══ GENERATING AFTER IMAGES (20 enhance-image calls) ═══\n");

  for (const cat of CATEGORIES) {
    const beforePath = beforePaths[cat];
    if (!beforePath) continue;

    const imageB64 = fileToB64(beforePath);
    const backendCategory = CATEGORY_BACKEND_KEYS[cat];
    const subCategory = SUBCATEGORIES[cat];
    const magicDerivs = MAGIC_DERIVATIVES[cat];

    // ── STUDIO: Faithful ──
    for (const intensity of ["balanced", "intense"] as const) {
      const tag = intensity === "balanced" ? "bal" : "int";
      console.log(`\n── ${cat.toUpperCase()} / STUDIO (faithful/${intensity}) ──`);
      try {
        const variants = await callEnhanceImage(
          imageB64, backendCategory, subCategory, "faithful", intensity, []
        );
        for (let i = 0; i < variants.length; i++) {
          const dest = path.resolve(process.cwd(), `public/assets/examples/${cat}/studio/after-${tag}-${i + 1}.png`);
          const b64Data = variants[i].url.replace(/^data:image\/\w+;base64,/, "");
          fs.writeFileSync(dest, Buffer.from(b64Data, "base64"));
          const score = variants[i].scores?.final_score || "?";
          console.log(`    Saved: after-${tag}-${i + 1}.png (score=${score}, strategy=${variants[i].strategy})`);
          ok++;
        }
      } catch (e) {
        console.error(`    FAIL: ${e instanceof Error ? e.message : String(e)}`);
        fail++;
      }
    }

    // ── MAGIC: Creative ──
    for (const intensity of ["balanced", "intense"] as const) {
      const tag = intensity === "balanced" ? "bal" : "int";
      console.log(`\n── ${cat.toUpperCase()} / MAGIC (creative/${intensity}) ──`);
      try {
        const variants = await callEnhanceImage(
          imageB64, backendCategory, subCategory, "creative", intensity, magicDerivs
        );
        for (let i = 0; i < variants.length; i++) {
          const dest = path.resolve(process.cwd(), `public/assets/examples/${cat}/magic/after-${tag}-${i + 1}.png`);
          const b64Data = variants[i].url.replace(/^data:image\/\w+;base64,/, "");
          fs.writeFileSync(dest, Buffer.from(b64Data, "base64"));
          const score = variants[i].scores?.final_score || "?";
          console.log(`    Saved: after-${tag}-${i + 1}.png (score=${score}, strategy=${variants[i].strategy})`);
          ok++;
        }
      } catch (e) {
        console.error(`    FAIL: ${e instanceof Error ? e.message : String(e)}`);
        fail++;
      }
    }
  }

  console.log("\n═══════════════════════════════════════════════════════");
  console.log(`  DONE: ${ok} succeeded, ${fail} failed`);
  console.log("  Output: public/assets/examples/{category}/{mode}/after-{bal|int}-{1-N}.png");
  console.log("");
  console.log("  NEXT STEPS:");
  console.log("  1. Review all generated images visually");
  console.log("  2. For each category/mode, pick the best 3 (from ~8 candidates)");
  console.log("  3. Rename winners to after-1.png, after-2.png, after-3.png");
  console.log("  4. Update src/lib/constants.ts with paths and scores");
  console.log("═══════════════════════════════════════════════════════\n");
}

main().catch(console.error);
