/**
 * generate_examples.ts
 *
 * Generates hero landing page examples using the REAL enhance-image pipeline.
 *
 * Step 1: FLUX 2 MAX txt2img → 4 "before" photos (1 per category)
 * Step 2: enhance-image edge function → full pipeline (Gemini → Engine → Nano Banana)
 *         1 call per category × mode = 8 calls, each returns ~4 variants
 *
 * Total: 4 FLUX + 8 edge function calls
 * Pick best 3 from ~4 variants per mode per category.
 *
 * Usage:
 *   REPLICATE_API_TOKEN=r8_xxx npx tsx scripts/generate_examples.ts
 */

import * as fs from "fs";
import * as path from "path";

// ─── CONFIG ───────────────────────────────────────────────
const SUPABASE_URL = "https://edokwhbnurvgirjtzmyf.supabase.co";
const SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkb2t3aGJudXJ2Z2lyanR6bXlmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzkwNTU4MywiZXhwIjoyMDc5NDgxNTgzfQ.qGkKc6E3cmoHFm5VjcbZ5VuAawbTASwEQ5-o-x8v-kE";

const FLUX_ENDPOINT = "https://api.replicate.com/v1/models/black-forest-labs/flux-2-max/predictions";
const REPLICATE_PREDICTIONS = "https://api.replicate.com/v1/predictions";
const POLL_INTERVAL_MS = 2500;
const MAX_POLL = 90;

const CATEGORIES = ["selfie", "couple", "fashion", "pets"] as const;

// Backend category keys (must match categoryKeysMap)
const CATEGORY_BACKEND_KEYS: Record<string, string> = {
  selfie: "Selfie/Portrait",
  couple: "Couple/Group",
  fashion: "Fashion/Outfit",
  pets: "Pets/Animals",
};

// SubCategories for each category (first/default one)
const SUBCATEGORIES: Record<string, string> = {
  selfie: "Face",
  couple: "Couple",
  fashion: "Full Body",
  pets: "Dog",
};

// ─── BEFORE PROMPTS (FLUX txt2img) ───────────────────────
const BEFORE_PROMPTS: Record<string, string> = {
  selfie: "Selfie photo taken with phone front camera at arm's length. One person facing camera directly, full head with hair visible, shoulders and upper chest in frame. Casual framing, slightly off-center. Natural indoor lighting, slightly warm. Visible skin pores, natural skin texture, no makeup filter. Phone camera quality with slight noise. No editing, no filters. Real person, photorealistic.",
  couple: "Casual couple selfie taken with phone camera. Two people close together facing camera, heads and shoulders visible. Natural indoor lighting with warm tone. Slightly underexposed. Real skin texture with visible pores. No filters applied. Realistic phone camera quality with slight noise grain.",
  fashion: "Full body outfit photo taken with phone camera. Person standing in front of plain wall showing casual everyday clothing. Natural daylight from side window. Wrinkled fabric, visible seams, real textures. Slightly flat lighting, no styling. Phone camera auto-exposure, no filters, no editing. Typical outfit-of-the-day raw photo.",
  pets: "Casual phone photo of a golden retriever dog sitting on grass in backyard. Natural daylight, slightly overcast. Phone camera auto-focus on dog face. Background slightly busy with fence and plants. Real fur texture, natural colors. No filters, typical pet owner snapshot quality.",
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

async function poll(token: string, id: string): Promise<string> {
  for (let i = 0; i < MAX_POLL; i++) {
    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
    const res = await fetch(`${REPLICATE_PREDICTIONS}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`Poll ${res.status}`);
    const text = await res.text();
    const status = text.match(/"status"\s*:\s*"([^"]+)"/)?.[1] || "unknown";
    if (status === "failed" || status === "canceled") throw new Error(`Prediction ${status}`);
    if (status === "succeeded") {
      const url = text.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/)?.[1]
        || text.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/)?.[1];
      if (url) return url;
      throw new Error("Succeeded but no output URL");
    }
    process.stdout.write(`  polling ${status} (${i + 1}/${MAX_POLL})...\r`);
  }
  throw new Error("Timeout");
}

async function callFluxTxt2Img(token: string, prompt: string, seed: number): Promise<string> {
  const res = await fetch(FLUX_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "wait",
    },
    body: JSON.stringify({
      input: { prompt, aspect_ratio: "1:1", output_format: "jpg", output_quality: 90, safety_tolerance: 2, seed },
    }),
  });
  if (!res.ok) throw new Error(`FLUX ${res.status}: ${(await res.text()).substring(0, 300)}`);
  const text = await res.text();
  const url = text.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/)?.[1]
    || text.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/)?.[1];
  if (url) return url;
  const id = text.match(/"id"\s*:\s*"([^"]+)"/)?.[1];
  if (!id) throw new Error("No prediction ID");
  return await poll(token, id);
}

async function download(url: string, dest: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`DL ${res.status}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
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
  intensityMode: "subtle" | "balanced" | "intense",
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

  // Debug: show first 500 chars + last 500 chars of response
  console.log(`    Response length: ${text.length} chars`);
  console.log(`    Response start: ${text.substring(0, 500)}`);
  if (text.length > 1000) {
    console.log(`    Response end: ${text.substring(text.length - 500)}`);
  }

  const variants: Array<{ url: string; scores: Record<string, number>; strategy: string }> = [];

  // Split by "data: " lines (SSE format)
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

  // Create dirs
  for (const cat of CATEGORIES) {
    for (const mode of ["studio", "magic"]) {
      fs.mkdirSync(path.resolve(process.cwd(), `public/assets/examples/${cat}/${mode}`), { recursive: true });
    }
  }

  let ok = 0, fail = 0;

  // ═══════════════════════════════════════════════════════
  // STEP 1: Generate "before" images via FLUX txt2img
  // ═══════════════════════════════════════════════════════
  console.log("\n═══ STEP 1: BEFORE IMAGES (4 FLUX txt2img) ═══\n");

  const beforePaths: Record<string, string> = {};

  for (const cat of CATEGORIES) {
    const dest = path.resolve(process.cwd(), `public/assets/examples/${cat}/before.jpg`);
    // Skip if before already exists
    if (fs.existsSync(dest)) {
      console.log(`[${cat}] before.jpg already exists, skipping FLUX`);
      beforePaths[cat] = dest;
      continue;
    }
    const seed = 100 + CATEGORIES.indexOf(cat);
    console.log(`[${cat}] Generating before (seed=${seed})...`);
    try {
      const url = await callFluxTxt2Img(replicateToken, BEFORE_PROMPTS[cat], seed);
      await download(url, dest);
      beforePaths[cat] = dest;
      console.log(`  OK: ${dest}`);
      ok++;
    } catch (e) {
      console.error(`  FAIL: ${e instanceof Error ? e.message : String(e)}`);
      fail++;
    }
  }

  // ═══════════════════════════════════════════════════════
  // STEP 2: Generate "after" via enhance-image pipeline
  // 1 call per category × mode = 8 calls, ~4 variants each
  // ═══════════════════════════════════════════════════════
  console.log("\n═══ STEP 2: AFTER IMAGES (8 enhance-image calls) ═══\n");

  for (const cat of CATEGORIES) {
    const beforePath = beforePaths[cat];
    if (!beforePath || !fs.existsSync(beforePath)) {
      console.error(`[${cat}] No before image, skipping`);
      continue;
    }

    const imageB64 = fileToB64(beforePath);
    const backendCategory = CATEGORY_BACKEND_KEYS[cat];
    const subCategory = SUBCATEGORIES[cat];

    // ── STUDIO: Faithful + Balanced ──
    console.log(`\n── ${cat.toUpperCase()} / STUDIO (faithful/balanced) ──`);
    try {
      const variants = await callEnhanceImage(
        imageB64, backendCategory, subCategory, "faithful", "balanced", []
      );
      for (let i = 0; i < variants.length; i++) {
        const dest = path.resolve(process.cwd(), `public/assets/examples/${cat}/studio/after-${i + 1}.png`);
        // Variant URL is data:image/png;base64,... — extract and save
        const b64Data = variants[i].url.replace(/^data:image\/\w+;base64,/, "");
        fs.writeFileSync(dest, Buffer.from(b64Data, "base64"));
        const score = variants[i].scores?.final_score || "?";
        console.log(`    Saved: after-${i + 1}.png (score=${score}, strategy=${variants[i].strategy})`);
        ok++;
      }
    } catch (e) {
      console.error(`    FAIL: ${e instanceof Error ? e.message : String(e)}`);
      fail++;
    }

    // ── MAGIC: Creative + Intense ──
    console.log(`\n── ${cat.toUpperCase()} / MAGIC (creative/intense) ──`);
    try {
      const variants = await callEnhanceImage(
        imageB64, backendCategory, subCategory, "creative", "intense", ["Luxury"]
      );
      for (let i = 0; i < variants.length; i++) {
        const dest = path.resolve(process.cwd(), `public/assets/examples/${cat}/magic/after-${i + 1}.png`);
        const b64Data = variants[i].url.replace(/^data:image\/\w+;base64,/, "");
        fs.writeFileSync(dest, Buffer.from(b64Data, "base64"));
        const score = variants[i].scores?.final_score || "?";
        console.log(`    Saved: after-${i + 1}.png (score=${score}, strategy=${variants[i].strategy})`);
        ok++;
      }
    } catch (e) {
      console.error(`    FAIL: ${e instanceof Error ? e.message : String(e)}`);
      fail++;
    }
  }

  console.log("\n═══════════════════════════════════════════════");
  console.log(`  DONE: ${ok} succeeded, ${fail} failed`);
  console.log("  Output: public/assets/examples/{category}/{mode}/after-{1-4}.png");
  console.log("  Next: review images, keep best 3, update constants.ts scores");
  console.log("═══════════════════════════════════════════════\n");
}

main().catch(console.error);
