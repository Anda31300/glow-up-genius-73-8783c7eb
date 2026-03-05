/**
 * retry_failed.ts — Targeted retry for failed/bad image generations (v2)
 *
 * Post-audit assessment — what needs replacement:
 * - Selfie studio: after-2,3 have watermark "Glow" → need 2 (keep after-1)
 * - Products studio: after-1 has black corners, no after-2,3 → need 3 (full regen)
 * - Products magic: after-2,3 have black corners → need 2 (keep after-1)
 * - Nature studio: ALL 3 have severe glitch artifacts + black bars → need 3 (full regen)
 * - Nature magic: after-1 orbs, after-3 hallucinated squirrel → need 2 (keep after-2)
 * - Pets studio: ALL 3 too subtle/unchanged → need 3 (full regen)
 *
 * KEEP (no regen): selfie magic, couple studio+magic, pets magic (old after-2,3,4)
 * Total: 15 images needed, 18 calls × 15s delay = ~5 min
 *
 * v16.3: Master Canvas uses FLUX Fill Dev (mask-based outpainting)
 * ALL jobs use 1:1 aspect ratio → MC triggered for products (3:4) and nature (16:9)
 * 120s timeout per call — no infinite loops
 * Ctrl+C = graceful stop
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
  // ─── SELFIE (new before = Pexels stock, 1024x1024 square) ───
  {
    category: "selfie",
    mode: "studio",
    calls: 3,
    needed: 3,
    existingGood: [],
    aspectRatio: "1:1",
  },
  {
    category: "selfie",
    mode: "magic",
    calls: 3,
    needed: 3,
    existingGood: [],
    aspectRatio: "1:1",
  },
  // ─── COUPLE (new before = Pexels stock, 1024x1024 square) ───
  {
    category: "couple",
    mode: "studio",
    calls: 3,
    needed: 3,
    existingGood: [],
    aspectRatio: "1:1",
  },
  {
    category: "couple",
    mode: "magic",
    calls: 3,
    needed: 3,
    existingGood: [],
    aspectRatio: "1:1",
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

const CALL_TIMEOUT_MS = 120_000; // 120s max per API call — kill if stuck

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

  const controller = new AbortController();
  const timeout = setTimeout(() => {
    console.log(`    ⏰ TIMEOUT (${CALL_TIMEOUT_MS/1000}s) — aborting call`);
    controller.abort();
  }, CALL_TIMEOUT_MS);

  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/enhance-image`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        apikey: SERVICE_ROLE_KEY,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`enhance-image ${res.status}: ${errText.substring(0, 300)}`);
    }

    // Read SSE stream chunk by chunk with timeout enforcement
    // res.text() doesn't respect AbortController on open SSE streams
    const variants: Array<{ url: string; scores: Record<string, number>; strategy: string }> = [];
    const reader = res.body?.getReader();
    if (!reader) throw new Error("No response body reader");

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      // Race between next chunk and abort signal
      if (controller.signal.aborted) throw new Error("Aborted by timeout");

      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Process complete lines
      const lines = buffer.split("\n");
      buffer = lines.pop() || ""; // Keep incomplete last line in buffer

      for (const line of lines) {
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
    }

    return variants;
  } finally {
    clearTimeout(timeout);
  }
}

// ─── ABORT CONTROLLER ────────────────────────────────────
// Ctrl+C = graceful stop after current call finishes
let aborted = false;
process.on("SIGINT", () => {
  if (aborted) {
    console.log("\n  FORCE KILL — exiting immediately");
    process.exit(1);
  }
  aborted = true;
  console.log("\n  ⚠ STOPPING after current call finishes (Ctrl+C again to force)...");
});

// ─── MAIN ────────────────────────────────────────────────
async function main() {
  // ─── ARGS: --run to actually execute, --only=selfie,nature to filter ───
  const args = process.argv.slice(2);
  const isLive = args.includes("--run");
  const onlyArg = args.find(a => a.startsWith("--only="));
  const onlyCategories = onlyArg ? onlyArg.split("=")[1].split(",") : null;

  const jobs = onlyCategories
    ? RETRY_JOBS.filter(j => onlyCategories.some(c => j.category.includes(c)))
    : RETRY_JOBS;

  if (jobs.length === 0) {
    console.log("No jobs match --only filter. Available:", RETRY_JOBS.map(j => `${j.category}/${j.mode}`).join(", "));
    return;
  }

  const totalPlanned = jobs.reduce((sum, j) => sum + j.calls, 0);
  const totalImages = jobs.reduce((sum, j) => sum + j.needed, 0);

  if (!isLive) {
    console.log(`\n═══ DRY RUN — add --run to execute ═══\n`);
    console.log(`  ${jobs.length} jobs, ${totalPlanned} API calls, ${totalImages} images needed:\n`);
    for (const j of jobs) {
      console.log(`  ${j.category}/${j.mode}: ${j.calls} calls → need ${j.needed} (keep: ${j.existingGood.length > 0 ? j.existingGood.join(", ") : "none"}, ratio: ${j.aspectRatio})`);
    }
    console.log(`\n  Run with: npx tsx scripts/retry_failed.ts --run`);
    console.log(`  Filter:   npx tsx scripts/retry_failed.ts --run --only=nature,products\n`);
    return;
  }

  const DELAY_MS = 15_000;
  let totalCalls = 0;
  let totalOk = 0;
  let totalFail = 0;

  console.log(`\n═══ RETRY IMAGES — LIVE (${totalPlanned} calls, ${DELAY_MS/1000}s delay) ═══`);
  console.log(`  Ctrl+C = stop gracefully after current call\n`);

  for (const job of jobs) {
    if (aborted) break;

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

    // Studio = always intense (balanced too subtle), Magic = alternate
    const schedule: Array<"balanced" | "intense"> = [];
    for (let i = 0; i < calls; i++) {
      schedule.push(mode === "studio" ? "intense" : (i % 2 === 0 ? "balanced" : "intense"));
    }

    for (let i = 0; i < calls; i++) {
      if (aborted) {
        console.log(`  ⚠ Aborted — skipping remaining calls for ${category}/${mode}`);
        break;
      }

      totalCalls++;
      const intensity = schedule[i];
      console.log(`\n  [${totalCalls}/${totalPlanned}] ${category}/${mode} — ${renderMode}/${intensity} #${i + 1}`);

      if (totalCalls > 1) {
        console.log(`    Waiting ${DELAY_MS / 1000}s...`);
        await sleep(DELAY_MS);
      }

      if (aborted) break;

      try {
        const variants = await callEnhanceImage(imageB64, backendCat, subCat, renderMode, intensity, derivs, aspectRatio);
        if (variants.length === 0) {
          console.log(`    ⚠ 0 variants returned — retrying after 30s...`);
          await sleep(30_000);
          if (aborted) break;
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
        if (String(e).includes("503")) {
          console.log(`    503 detected — extra 30s cooldown...`);
          await sleep(30_000);
        }
      }
    }

    // Save best results for this job (even if aborted mid-job)
    if (candidates.length > 0) {
      candidates.sort((a, b) => b.score - a.score);
      const bestN = candidates.slice(0, needed);
      const outDir = path.resolve(process.cwd(), `public/assets/examples/${category}/${mode}`);
      fs.mkdirSync(outDir, { recursive: true });

      console.log(`\n  ${candidates.length} candidates → keeping best ${bestN.length}:`);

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

    if (aborted) {
      console.log(`\n  ⚠ STOPPED — saved ${candidates.length} candidates for ${category}/${mode}`);
      break;
    }
  }

  console.log(`\n═══════════════════════════════════════════════════════`);
  console.log(`  ${aborted ? "STOPPED EARLY" : "DONE"}: ${totalOk} variants received, ${totalFail} failed calls`);
  console.log(`  Check images visually before updating constants.ts`);
  console.log(`═══════════════════════════════════════════════════════\n`);
}

main().catch(console.error);
