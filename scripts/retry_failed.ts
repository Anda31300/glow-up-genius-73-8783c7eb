/**
 * retry_failed.ts — Targeted retry for failed image generations
 *
 * Only regenerates the specific category/mode combos that failed:
 * - Selfie studio: 2 watermarked → need 2 more (keep after-1)
 * - Products studio: ALL have black corner artifacts → full regen
 * - Products magic: after-1 too faithful, after-3 black corners → need 2 more (keep after-2 autumn)
 * - Nature studio: ALL 3 corrupted with line artifacts → full regen
 * - Nature magic: 0 generated (503) → full regen
 * - Pets studio: ALL subtle/unchanged → full regen
 *
 * Pets magic: OLD after-2,3,4 are excellent → no regen needed
 * Total: 28 calls × 15s delay = ~8-10 min
 *
 * 15s delay between calls to avoid 503 BOOT_ERROR
 *
 * Usage: npx tsx scripts/retry_failed.ts
 */

import * as fs from "fs";
import * as path from "path";

const SUPABASE_URL = "https://edokwhbnurvgirjtzmyf.supabase.co";
const SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkb2t3aGJudXJ2Z2lyanR6bXlmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzkwNTU4MywiZXhwIjoyMDc5NDgxNTgzfQ.qGkKc6E3cmoHFm5VjcbZ5VuAawbTASwEQ5-o-x8v-kE";

const CATEGORY_BACKEND_KEYS: Record<string, string> = {
  selfie: "Selfie/Portrait",
  couple: "Couple/Group",
  products: "Products",
  nature: "Nature/Landscape",
  pets: "Pets/Animals",
};

const SUBCATEGORIES: Record<string, string> = {
  selfie: "Face",
  couple: "Couple",
  products: "Full Product",
  nature: "Full View",
  pets: "Dog",
};

const MAGIC_DERIVATIVES: Record<string, string[]> = {
  selfie: ["Social Media"],
  couple: ["Social Media"],
  products: ["Luxury"],
  nature: ["Travel Blog"],
  pets: ["Social Media"],
};

// ─── RETRY SCHEDULE ──────────────────────────────────────
// Each entry: category, mode, number of calls, how many good results needed
interface RetryJob {
  category: string;
  mode: "studio" | "magic";
  calls: number;   // total API calls to make
  needed: number;  // how many good images we need from this batch
  existingGood: string[]; // filenames of existing good images to keep
  aspectRatio: string; // "1:1" or "original" — original avoids black border artifacts
}

const RETRY_JOBS: RetryJob[] = [
  {
    category: "selfie",
    mode: "studio",
    calls: 4,
    needed: 2,
    existingGood: ["after-1.png"],
    aspectRatio: "1:1", // selfie before is already square-ish, worked fine
  },
  {
    category: "products",
    mode: "studio",
    calls: 5,
    needed: 3,
    existingGood: [],
    aspectRatio: "original", // was 1:1 → caused black corner artifacts on vertical image
  },
  {
    category: "products",
    mode: "magic",
    calls: 4,
    needed: 2,
    existingGood: ["after-2.png"],
    aspectRatio: "original",
  },
  {
    category: "nature",
    mode: "studio",
    calls: 5,
    needed: 3,
    existingGood: [],
    aspectRatio: "original", // was 1:1 → caused severe line artifacts on 16:9 landscape
  },
  {
    category: "nature",
    mode: "magic",
    calls: 5,
    needed: 3,
    existingGood: [],
    aspectRatio: "original",
  },
  {
    category: "pets",
    mode: "studio",
    calls: 5,
    needed: 3,
    existingGood: [],
    aspectRatio: "1:1", // pets before is already square, was subtle not artifacts
  },
];

// ─── HELPERS ─────────────────────────────────────────────
function fileToB64(p: string): string {
  return fs.readFileSync(p).toString("base64");
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

type Candidate = { url: string; score: number; tag: string; strategy: string };

async function callEnhanceImage(
  imageBase64: string,
  category: string,
  subCategory: string,
  renderMode: "faithful" | "creative",
  intensityMode: "balanced" | "intense",
  derivatives: string[],
  aspectRatio: string = "original",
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
    targetAspectRatio: aspectRatio,
    detailLevel: "standard",
  };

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
    throw new Error(`enhance-image ${res.status}: ${errText.substring(0, 300)}`);
  }

  const text = await res.text();
  const variants: Array<{ url: string; scores: Record<string, number>; strategy: string }> = [];

  for (const line of text.split("\n")) {
    if (!line.startsWith("data: ")) continue;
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
      }
    } catch { /* skip */ }
  }

  return variants;
}

// ─── MAIN ────────────────────────────────────────────────
async function main() {
  const DELAY_MS = 15_000; // 15s between calls
  let totalCalls = 0;
  let totalOk = 0;
  let totalFail = 0;

  const totalPlanned = RETRY_JOBS.reduce((sum, j) => sum + j.calls, 0);
  console.log(`\n═══ RETRY FAILED IMAGES (${totalPlanned} calls, ${DELAY_MS/1000}s delay) ═══\n`);

  for (const job of RETRY_JOBS) {
    const { category, mode, calls, needed, existingGood, aspectRatio } = job;
    const renderMode = mode === "studio" ? "faithful" : "creative";
    const derivs = mode === "studio" ? [] : (MAGIC_DERIVATIVES[category] || []);
    const backendCat = CATEGORY_BACKEND_KEYS[category];
    const subCat = SUBCATEGORIES[category];
    const beforePath = path.resolve(process.cwd(), `public/assets/examples/${category}/before.jpg`);

    if (!fs.existsSync(beforePath)) {
      console.error(`[${category}] MISSING before.jpg — skipping`);
      totalFail += calls;
      continue;
    }

    const imageB64 = fileToB64(beforePath);
    const candidates: Candidate[] = [];

    console.log(`\n──── ${category.toUpperCase()} / ${mode.toUpperCase()} (${calls} calls, need ${needed} new) ────`);

    // Schedule: first 3 balanced, rest intense
    const schedule: Array<"balanced" | "intense"> = [];
    for (let i = 0; i < calls; i++) {
      schedule.push(i < 3 ? "balanced" : "intense");
    }

    for (let i = 0; i < calls; i++) {
      totalCalls++;
      const intensity = schedule[i];
      console.log(`\n  [${totalCalls}/${totalPlanned}] ${category}/${mode} — ${renderMode}/${intensity} #${i + 1}`);

      // Delay between calls (skip first call of first job)
      if (totalCalls > 1) {
        console.log(`    Waiting ${DELAY_MS / 1000}s...`);
        await sleep(DELAY_MS);
      }

      try {
        const variants = await callEnhanceImage(imageB64, backendCat, subCat, renderMode, intensity, derivs, aspectRatio);
        if (variants.length === 0) {
          console.log(`    ⚠ 0 variants returned — retrying after 30s...`);
          await sleep(30_000);
          const retry = await callEnhanceImage(imageB64, backendCat, subCat, renderMode, intensity, derivs, aspectRatio);
          for (const v of retry) {
            const score = typeof v.scores?.final_score === "number" ? v.scores.final_score : 0;
            candidates.push({ url: v.url, score, tag: `${intensity}-${i + 1}-retry`, strategy: v.strategy });
            console.log(`    → retry score=${score}`);
            totalOk++;
          }
          if (retry.length === 0) {
            console.log(`    ✗ Retry also returned 0 variants`);
            totalFail++;
          }
        } else {
          for (const v of variants) {
            const score = typeof v.scores?.final_score === "number" ? v.scores.final_score : 0;
            candidates.push({ url: v.url, score, tag: `${intensity}-${i + 1}`, strategy: v.strategy });
            console.log(`    → score=${score}`);
            totalOk++;
          }
        }
      } catch (e) {
        console.error(`    ✗ FAIL: ${e instanceof Error ? e.message : String(e)}`);
        totalFail++;
        // If 503, wait extra 30s before next call
        if (String(e).includes("503")) {
          console.log(`    503 detected — extra 30s cooldown...`);
          await sleep(30_000);
        }
      }
    }

    // Sort by score descending, keep best N
    candidates.sort((a, b) => b.score - a.score);
    const bestN = candidates.slice(0, needed);
    const outDir = path.resolve(process.cwd(), `public/assets/examples/${category}/${mode}`);
    fs.mkdirSync(outDir, { recursive: true });

    console.log(`\n  ${candidates.length} candidates → keeping best ${bestN.length}:`);

    // Determine which after-N slots are free (not occupied by existing good images)
    const usedSlots = new Set<number>();
    for (const existing of existingGood) {
      const match = existing.match(/after-(\d+)/);
      if (match) usedSlots.add(parseInt(match[1]));
    }
    const freeSlots: number[] = [];
    for (let s = 1; s <= 3; s++) {
      if (!usedSlots.has(s)) freeSlots.push(s);
    }

    for (let i = 0; i < bestN.length && i < freeSlots.length; i++) {
      const c = bestN[i];
      const slot = freeSlots[i];
      const dest = path.resolve(outDir, `after-${slot}.png`);
      const b64Data = c.url.replace(/^data:image\/\w+;base64,/, "");
      fs.writeFileSync(dest, Buffer.from(b64Data, "base64"));
      console.log(`  #${i + 1}: score=${c.score}, tag=${c.tag} → after-${slot}.png`);
    }
  }

  // ═══ SUMMARY ═══
  console.log(`\n═══════════════════════════════════════════════════════`);
  console.log(`  RETRY DONE: ${totalOk} variants received, ${totalFail} failed calls`);
  console.log(`  Check images visually before updating constants.ts`);
  console.log(`═══════════════════════════════════════════════════════\n`);
}

main().catch(console.error);
