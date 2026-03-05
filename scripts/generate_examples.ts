/**
 * generate_examples.ts — v2
 *
 * Generates hero landing page "after" examples using the REAL enhance-image pipeline.
 * Uses EXISTING before images (no FLUX generation).
 *
 * For each category × mode (studio/magic):
 *   - 3 calls with balanced → ~3 variants
 *   - 2 calls with intense  → ~2 variants
 *   Total ~5 candidates per mode → auto-select best 3 by quantum score
 *
 * 5 categories × 2 modes × 5 calls = 50 enhance-image calls
 *
 * Usage:
 *   npx tsx scripts/generate_examples.ts
 *
 * Output: public/assets/examples/{category}/{mode}/after-{1,2,3}.png (best 3 by score)
 * Also generates: CONSTANTS_SNIPPET in console (copy into constants.ts)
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
  // Per category × mode: 3 balanced calls + 2 intense calls = 5 candidates
  // = 50 total calls (5 cat × 2 modes × 5 calls)
  // Auto-select best 3 by score per mode
  // ═══════════════════════════════════════════════════════
  console.log("\n═══ GENERATING AFTER IMAGES (50 enhance-image calls) ═══\n");
  console.log("  Per category × mode: 3 balanced + 2 intense = 5 candidates → keep best 3\n");

  type Candidate = { url: string; score: number; tag: string; strategy: string };
  const results: Record<string, Record<string, Candidate[]>> = {};
  let callNum = 0;

  for (const cat of CATEGORIES) {
    const beforePath = beforePaths[cat];
    if (!beforePath) continue;

    const imageB64 = fileToB64(beforePath);
    const backendCategory = CATEGORY_BACKEND_KEYS[cat];
    const subCategory = SUBCATEGORIES[cat];
    const magicDerivs = MAGIC_DERIVATIVES[cat];
    results[cat] = { studio: [], magic: [] };

    for (const modeLabel of ["studio", "magic"] as const) {
      const renderMode = modeLabel === "studio" ? "faithful" : "creative";
      const derivs = modeLabel === "studio" ? [] : magicDerivs;

      // 3 balanced + 2 intense = 5 candidates
      const schedule: Array<{ intensity: "balanced" | "intense"; idx: number }> = [
        { intensity: "balanced", idx: 1 },
        { intensity: "balanced", idx: 2 },
        { intensity: "balanced", idx: 3 },
        { intensity: "intense", idx: 1 },
        { intensity: "intense", idx: 2 },
      ];

      for (const { intensity, idx } of schedule) {
        callNum++;
        const tag = `${intensity}-${idx}`;
        console.log(`\n[${callNum}/50] ${cat.toUpperCase()} / ${modeLabel.toUpperCase()} (${renderMode}/${intensity} #${idx})`);
        try {
          const variants = await callEnhanceImage(
            imageB64, backendCategory, subCategory, renderMode, intensity, derivs
          );
          for (const v of variants) {
            const score = typeof v.scores?.final_score === "number" ? v.scores.final_score : 0;
            results[cat][modeLabel].push({ url: v.url, score, tag, strategy: v.strategy });
            console.log(`    → score=${score}`);
          }
        } catch (e) {
          console.error(`    FAIL: ${e instanceof Error ? e.message : String(e)}`);
          fail++;
        }
      }
    }
  }

  // ═══════════════════════════════════════════════════════
  // Auto-select best 3 by score, save as after-1/2/3.png
  // Update constants.ts data
  // ═══════════════════════════════════════════════════════
  console.log("\n═══ SELECTING BEST 3 PER MODE (by score) ═══\n");

  const constantsLines: string[] = [];

  for (const cat of CATEGORIES) {
    if (!results[cat]) continue;
    constantsLines.push(`  // ${cat}`);

    for (const modeLabel of ["studio", "magic"]) {
      const candidates = results[cat][modeLabel];
      // Sort by score descending
      candidates.sort((a, b) => b.score - a.score);
      const best3 = candidates.slice(0, 3);

      console.log(`[${cat}/${modeLabel}] ${candidates.length} candidates → keeping ${best3.length}:`);
      for (let i = 0; i < best3.length; i++) {
        const c = best3[i];
        const dest = path.resolve(process.cwd(), `public/assets/examples/${cat}/${modeLabel}/after-${i + 1}.png`);
        const b64Data = c.url.replace(/^data:image\/\w+;base64,/, "");
        fs.writeFileSync(dest, Buffer.from(b64Data, "base64"));
        console.log(`  #${i + 1}: score=${c.score}, tag=${c.tag}, strategy=${c.strategy} → after-${i + 1}.png`);
        ok++;
      }

      // Output constants.ts snippet
      const beforeRef = `/assets/examples/${cat}/before.jpg`;
      const scoreBefore = ({ selfie: 5.5, couple: 5.0, products: 4.5, nature: 4.0, pets: 5.0 } as Record<string, number>)[cat] || 5.0;
      for (let i = 0; i < best3.length; i++) {
        constantsLines.push(`    { before: "${beforeRef}", after: "/assets/examples/${cat}/${modeLabel}/after-${i + 1}.png", scoreBefore: ${scoreBefore}, scoreAfter: ${best3[i].score} },`);
      }
    }
  }

  console.log("\n═══ CONSTANTS.TS SNIPPET (copy-paste ready) ═══\n");
  console.log(constantsLines.join("\n"));

  console.log("\n═══════════════════════════════════════════════════════");
  console.log(`  DONE: ${ok} saved, ${fail} failed`);
  console.log("  Best 3 per mode saved as after-1.png, after-2.png, after-3.png");
  console.log("  Copy the snippet above into src/lib/constants.ts");
  console.log("═══════════════════════════════════════════════════════\n");
}

main().catch(console.error);
