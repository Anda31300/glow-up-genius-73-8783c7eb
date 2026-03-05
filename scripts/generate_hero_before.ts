/**
 * generate_hero_before.ts — Generate "before" images for hero showcase
 *
 * Uses FLUX Dev (text-to-image) to generate realistic low-quality phone photos.
 * Generates 2 candidates per category, user picks the best.
 *
 * SAFETY:
 * - Dry-run by default (add --run to execute)
 * - MAX_RETRIES=2 per call (no infinite loops)
 * - Hard cap: exactly 4 API calls total
 * - Ctrl+C = graceful stop
 * - 120s timeout per call
 *
 * Usage:
 *   npx tsx scripts/generate_hero_before.ts          # dry-run
 *   npx tsx scripts/generate_hero_before.ts --run    # execute
 */

import * as fs from "fs";
import * as path from "path";

const API_TOKEN = process.env.REPLICATE_API_TOKEN || "r8_F3VnQtfKjzvOdtR4tnPYwMSS8aaQCcs1pPSBf";

const CALL_TIMEOUT_MS = 120_000;
const MAX_RETRIES = 2; // Maximum 429 retries per call — NO infinite loops
const HARD_CAP_CALLS = 4; // Absolute maximum API calls (safety net)
let totalApiCalls = 0;

// ─── GRACEFUL STOP ──────────────────────────────────────
let aborted = false;
process.on("SIGINT", () => {
  if (aborted) {
    console.log("\n  FORCE KILL — exiting immediately");
    process.exit(1);
  }
  aborted = true;
  console.log("\n  ⚠ STOPPING after current call finishes (Ctrl+C again to force)...");
});

interface BeforeJob {
  category: string;
  prompt: string;
  candidates: number;
}

const JOBS: BeforeJob[] = [
  {
    category: "selfie",
    candidates: 2,
    prompt: `Candid selfie of a pretty young woman age 23, taken with an old budget smartphone front camera. Classic arm-extended selfie angle from slightly above eye level, her arm partially visible. She is naturally attractive but the photo is unflattering: natural matte skin texture with visible pores, slight under-eye shadows, no makeup, messy hair with flyaways. Skin is NOT smoothed NOT airbrushed NOT oily NOT shiny — real human dry skin texture but healthy clear skin. She wears a plain casual t-shirt. Very low photo quality: heavy JPEG compression, digital noise, soft focus from cheap front camera sensor, bad yellowish fluorescent indoor lighting, slightly overexposed highlights. Messy room background out of focus. Warm genuine smile. The image looks like a regular unfiltered phone selfie someone would post casually on social media. Square 1:1.`,
  },
  {
    category: "couple",
    candidates: 2,
    prompt: `Candid smartphone photo of an attractive young couple age 24, taken by a friend at an outdoor park on a sunny day. They stand close together smiling genuinely. Both have natural untouched matte skin — visible pores, the guy has light stubble, the girl has a natural no-makeup look with slight under-eye shadows. Skin NOT smoothed NOT plastic NOT oily NOT shiny — just normal healthy real dry skin texture. Low photo quality: JPEG compression visible, slight motion blur, harsh midday sunlight creating unflattering shadows under chin and nose, washed-out colors, slightly tilted framing. People visible in blurry background. The photo looks like a typical casual amateur snapshot from someone's phone camera roll, not professionally shot. Square 1:1.`,
  },
];

async function callFluxDev(prompt: string, retryCount: number = 0): Promise<string | null> {
  if (!API_TOKEN) {
    throw new Error("REPLICATE_API_TOKEN not found — set it in environment or .env file");
  }
  if (aborted) {
    console.log(`  ⚠ Aborted — skipping call`);
    return null;
  }
  if (totalApiCalls >= HARD_CAP_CALLS) {
    console.log(`  🛑 HARD CAP reached (${HARD_CAP_CALLS} calls) — stopping`);
    return null;
  }

  totalApiCalls++;
  console.log(`  Calling FLUX Dev [API call ${totalApiCalls}/${HARD_CAP_CALLS}]...`);

  const controller = new AbortController();
  const timeout = setTimeout(() => {
    console.log(`  ⏰ TIMEOUT (${CALL_TIMEOUT_MS/1000}s) — aborting`);
    controller.abort();
  }, CALL_TIMEOUT_MS);

  try {
    const res = await fetch(
      "https://api.replicate.com/v1/models/black-forest-labs/flux-dev/predictions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait",
        },
        body: JSON.stringify({
          input: {
            prompt,
            aspect_ratio: "1:1",
            output_format: "jpg",
            output_quality: 80,
            num_outputs: 1,
          },
        }),
        signal: controller.signal,
      }
    );

    if (res.status === 429) {
      if (retryCount >= MAX_RETRIES) {
        console.log(`  ✗ Rate limited ${MAX_RETRIES} times — giving up (NO infinite loop)`);
        return null;
      }
      const errText = await res.text();
      const retryMatch = errText.match(/resets in ~(\d+)s/);
      const waitSec = retryMatch ? parseInt(retryMatch[1]) + 5 : 15;
      console.log(`  ⏳ Rate limited — retry ${retryCount + 1}/${MAX_RETRIES}, waiting ${waitSec}s...`);
      await new Promise(r => setTimeout(r, waitSec * 1000));
      clearTimeout(timeout);
      if (aborted) return null;
      return callFluxDev(prompt, retryCount + 1);
    }

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`FLUX Dev ${res.status}: ${errText.substring(0, 300)}`);
    }

    const responseText = await res.text();

    // Extract image URL
    let imageUrl: string | null = null;
    let predictionId: string | undefined;

    const idMatch = responseText.match(/"id"\s*:\s*"([^"]+)"/);
    if (idMatch) predictionId = idMatch[1];

    // output: ["url"] or output: "url"
    let outputMatch = responseText.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/);
    if (outputMatch) imageUrl = outputMatch[1];
    if (!imageUrl) {
      outputMatch = responseText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
      if (outputMatch) imageUrl = outputMatch[1];
    }
    if (!imageUrl) {
      outputMatch = responseText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
      if (outputMatch) imageUrl = outputMatch[1];
    }

    // Poll if needed
    if (!imageUrl && predictionId) {
      const maxAttempts = 60;
      for (let i = 0; i < maxAttempts; i++) {
        if (controller.signal.aborted) break;
        await new Promise(r => setTimeout(r, 2000));

        const pollRes = await fetch(
          `https://api.replicate.com/v1/predictions/${predictionId}`,
          {
            headers: { "Authorization": `Bearer ${API_TOKEN}` },
            signal: controller.signal,
          }
        );
        if (!pollRes.ok) break;

        const pollText = await pollRes.text();
        if (pollText.includes('"failed"')) break;

        const pollMatch = pollText.match(/"output"\s*:\s*\[?\s*"(https?:\/\/[^"]+)"/);
        if (pollMatch) { imageUrl = pollMatch[1]; break; }

        const deliveryMatch = pollText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
        if (deliveryMatch) { imageUrl = deliveryMatch[1]; break; }
      }
    }

    if (!imageUrl) {
      console.error(`  No image URL in response`);
      return null;
    }

    // Download image
    const imgRes = await fetch(imageUrl, { signal: controller.signal });
    if (!imgRes.ok) throw new Error(`Failed to download: ${imgRes.status}`);

    const imgBuf = Buffer.from(await imgRes.arrayBuffer());
    console.log(`  ✓ Image downloaded (${(imgBuf.length / 1024).toFixed(0)} KB)`);
    return imgBuf.toString("base64");

  } finally {
    clearTimeout(timeout);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const isLive = args.includes("--run");
  const totalPlanned = JOBS.reduce((s, j) => s + j.candidates, 0);

  if (!isLive) {
    console.log(`\n═══ DRY RUN — add --run to execute ═══\n`);
    console.log(`  ${JOBS.length} jobs, ${totalPlanned} FLUX calls planned:`);
    for (const j of JOBS) {
      console.log(`  ${j.category}: ${j.candidates} candidates`);
    }
    console.log(`\n  Safety: MAX_RETRIES=${MAX_RETRIES}, HARD_CAP=${HARD_CAP_CALLS}, TIMEOUT=${CALL_TIMEOUT_MS/1000}s`);
    console.log(`  Ctrl+C = graceful stop\n`);
    console.log(`  Run with: npx tsx scripts/generate_hero_before.ts --run\n`);
    return;
  }

  console.log(`\n═══ GENERATE HERO "BEFORE" IMAGES (${totalPlanned} FLUX calls, cap=${HARD_CAP_CALLS}) ═══`);
  console.log(`  Safety: MAX_RETRIES=${MAX_RETRIES}, TIMEOUT=${CALL_TIMEOUT_MS/1000}s, Ctrl+C=stop\n`);

  let totalOk = 0;
  let totalFail = 0;

  for (const job of JOBS) {
    if (aborted) break;

    const outDir = path.resolve(process.cwd(), `public/assets/examples/${job.category}`);
    fs.mkdirSync(outDir, { recursive: true });

    console.log(`\n──── ${job.category.toUpperCase()} (${job.candidates} candidates) ────`);

    for (let i = 0; i < job.candidates; i++) {
      if (aborted) {
        console.log(`  ⚠ Aborted — skipping remaining candidates`);
        break;
      }

      console.log(`\n  Candidate ${i + 1}/${job.candidates}:`);

      try {
        const b64 = await callFluxDev(job.prompt);
        if (b64) {
          const dest = path.resolve(outDir, `before-candidate-${i + 1}.jpg`);
          fs.writeFileSync(dest, Buffer.from(b64, "base64"));
          console.log(`  → Saved: ${dest}`);
          totalOk++;
        } else {
          console.log(`  ✗ No image returned`);
          totalFail++;
        }
      } catch (e) {
        console.error(`  ✗ FAIL: ${e instanceof Error ? e.message : String(e)}`);
        totalFail++;
      }

      // 15s delay between calls (rate limit: 1 burst with <$5 credit)
      if (i < job.candidates - 1 || JOBS.indexOf(job) < JOBS.length - 1) {
        console.log(`  Waiting 15s...`);
        await new Promise(r => setTimeout(r, 15000));
      }
    }
  }

  console.log(`\n═══════════════════════════════════════════════════════`);
  console.log(`  ${aborted ? "STOPPED EARLY" : "DONE"}: ${totalOk} saved, ${totalFail} failed, ${totalApiCalls} API calls`);
  if (totalOk > 0) {
    console.log(`  Check candidates visually:`);
    console.log(`  public/assets/examples/selfie/before-candidate-1.jpg`);
    console.log(`  public/assets/examples/selfie/before-candidate-2.jpg`);
    console.log(`  public/assets/examples/couple/before-candidate-1.jpg`);
    console.log(`  public/assets/examples/couple/before-candidate-2.jpg`);
  }
  console.log(`═══════════════════════════════════════════════════════\n`);
}

main().catch(console.error);
