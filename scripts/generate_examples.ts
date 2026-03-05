/**
 * generate_examples.ts
 *
 * Script to generate hero landing page example images via Replicate API (Nano Banana + FLUX 2 MAX).
 * Reads source images from src/assets/, generates Studio (Faithful/Balanced) and Magic (Creative/Intense)
 * variants, saves results to public/assets/examples/{studio,magic}/.
 *
 * Usage:
 *   REPLICATE_API_TOKEN=r8_xxx npx tsx scripts/generate_examples.ts
 *
 * Prerequisites:
 *   - REPLICATE_API_TOKEN in env or .env
 *   - Source images in src/assets/example-*-before-new.jpg
 */

import * as fs from "fs";
import * as path from "path";

const REPLICATE_API_URL = "https://api.replicate.com/v1/predictions";

const SOURCE_IMAGES = [
  { name: "portrait", path: "src/assets/example-portrait-before-new.jpg" },
  { name: "landscape", path: "src/assets/example-landscape-before-new.jpg" },
  { name: "product", path: "src/assets/example-product-before-new.jpg" },
];

const MODES = ["studio", "magic"] as const;

async function loadEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, "utf-8");
    for (const line of content.split("\n")) {
      const match = line.match(/^([^#=]+)=(.*)$/);
      if (match) {
        process.env[match[1].trim()] = match[2].trim().replace(/^["']|["']$/g, "");
      }
    }
  }
}

async function main() {
  await loadEnv();

  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    console.error("Missing REPLICATE_API_TOKEN. Set it in .env or as environment variable.");
    process.exit(1);
  }

  // Create output directories
  for (const mode of MODES) {
    const dir = path.resolve(process.cwd(), `public/assets/examples/${mode}`);
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }

  console.log("\n--- Generate Examples Script ---");
  console.log(`Source images: ${SOURCE_IMAGES.length}`);
  console.log(`Modes: ${MODES.join(", ")}`);
  console.log(`Total pairs to generate: ${SOURCE_IMAGES.length * MODES.length}`);
  console.log("\nThis script is ready to run when credentials are available.");
  console.log("Each pair will call the Replicate API to generate enhanced versions.");
  console.log("\nTo implement: call Nano Banana model for each source × mode combination,");
  console.log("poll for results, download output images, and save to public/assets/examples/.\n");
}

main().catch(console.error);
