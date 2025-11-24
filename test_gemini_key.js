/**
 * DIAGNOSTIC SCRIPT - Google Gemini API Key Test
 * Tests if the API key has access to Gemini models
 */

// Get API key from environment or command line argument
const apiKey = process.env.GOOGLE_API_KEY || process.argv[2];

if (!apiKey) {
  console.error("❌ ERROR: No API key provided!");
  console.error("Usage:");
  console.error("  node test_gemini_key.js YOUR_API_KEY");
  console.error("  OR set GOOGLE_API_KEY environment variable");
  process.exit(1);
}

console.log("🔍 GOOGLE GEMINI API KEY DIAGNOSTIC");
console.log("=".repeat(50));
console.log(`✅ API Key found (first 10 chars): ${apiKey.substring(0, 10)}...`);
console.log(`📏 API Key length: ${apiKey.length} characters`);
console.log("");

// Test 1: List all available models
console.log("🧪 TEST 1: Fetching available models...");
console.log("-".repeat(50));

const modelsUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
console.log(`🌐 URL: ${modelsUrl.replace(apiKey, "***API_KEY***")}`);
console.log("");

async function runDiagnostic() {
  try {
    const response = await fetch(modelsUrl);

    console.log(`📥 Response Status: ${response.status} ${response.statusText}`);
    console.log("");

    if (response.ok) {
      const data = await response.json();

      console.log("✅ SUCCESS: API Key is valid!");
      console.log("");
      console.log("📊 FULL RESPONSE:");
      console.log(JSON.stringify(data, null, 2));
      console.log("");

      if (data.models && Array.isArray(data.models)) {
        console.log("📋 AVAILABLE MODELS:");
        console.log("=".repeat(50));

        data.models.forEach((model, index) => {
          console.log(`\n${index + 1}. ${model.name || "Unknown"}`);
          if (model.displayName) console.log(`   Display Name: ${model.displayName}`);
          if (model.description) console.log(`   Description: ${model.description}`);
          if (model.supportedGenerationMethods) {
            console.log(`   Methods: ${model.supportedGenerationMethods.join(", ")}`);
          }
        });

        console.log("");
        console.log("📝 MODEL NAMES ONLY:");
        const modelNames = data.models.map(m => m.name);
        console.log(JSON.stringify(modelNames, null, 2));

      } else {
        console.log("⚠️ WARNING: No models array in response");
      }

    } else {
      const errorText = await response.text();
      console.error("❌ ERROR: API request failed");
      console.error(`Status: ${response.status} ${response.statusText}`);
      console.error("");
      console.error("Error Response:");
      console.error(errorText);

      // Try to parse as JSON for better formatting
      try {
        const errorJson = JSON.parse(errorText);
        console.error("");
        console.error("Formatted Error:");
        console.error(JSON.stringify(errorJson, null, 2));
      } catch {
        // Error text is not JSON, already printed above
      }
    }

  } catch (error) {
    console.error("❌ EXCEPTION:", error.message);
    console.error("");
    console.error("Stack trace:");
    console.error(error.stack);
  }

  console.log("");
  console.log("=".repeat(50));
  console.log("🏁 DIAGNOSTIC COMPLETE");
}

runDiagnostic();
