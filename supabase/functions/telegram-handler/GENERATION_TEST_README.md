# Telegram "Generation Test" — Model Selection Gate Harness

Extends the existing Deno `telegram-handler` edge function (no Python, no extra server)
to test & compare image-generation models on the **same input photo**, with built-in
scoring (input vs output deltas) and side-by-side session comparison.

> This is the hands-on tooling for the **Model Selection Gate** (Gemini vs FLUX Kontext
> vs Step1X). It does **not** touch enhance-image, prompts, identity systems, billing, or credits.

---

## How it works

`/start` (from the **admin chat only**, for cost safety) shows two buttons:

- **🧪 Generation Test** — upload a photo → choose Mode → Intensity → Category → Focus →
  Derivative → Model → **Variants (1-4)** → Confirm. The bot scores the input, generates the
  N variants sequentially (mirroring the app's variant loop, `variantIndex` passed per variant),
  scores each output, and replies with each image + its score deltas:
  ```
  🎯 Global: 8.4 (+1.6)
     🧬 Identity:   9.1 (+0.3)
     🎭 Theme:      8.0 (+2.1)
     🎨 Aesthetics: 8.2 (+1.8)
     🔧 Technical:  8.3 (+2.2)
  ```
- **📊 Compare 2 sessions** — pick two completed sessions that share the **same input photo**
  (e.g. FLUX Kontext vs Step1X) → side-by-side table with per-axis winner.

Conversation state is persisted in the `telegram_test_session` table (migration
`20260605003_telegram_test_session.sql`), keyed by `chat_id`, with a 2h expiry.
`callback_data` stays well under Telegram's 64-byte limit; all real data lives in the DB.

---

## Required environment variables (Supabase Edge Function secrets)

| Secret | Purpose | Notes |
|--------|---------|-------|
| `GEN_API_URL` | Default generation endpoint (HTTP POST) | Used by any model without a model-specific URL |
| `GEN_API_KEY` | Default bearer key for the generation endpoint | **Server-side only.** Never use a `VITE_` prefix — that would expose it to the frontend bundle. |
| `GEN_API_URL_GEMINI` / `GEN_API_URL_FLUX` / `GEN_API_URL_STEP1X` | (optional) per-model endpoint override | Falls back to `GEN_API_URL` |
| `GEN_API_KEY_GEMINI` / `GEN_API_KEY_FLUX` / `GEN_API_KEY_STEP1X` | (optional) per-model key override | Falls back to `GEN_API_KEY` |

Already used by the bot (unchanged): `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`,
`TELEGRAM_WEBHOOK_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

> 🔒 **API keys are never logged.** The generation payload is logged with the base64 image and
> the auth key redacted.

Set a secret:
```bash
supabase secrets set GEN_API_URL="https://your-endpoint/predict"
supabase secrets set GEN_API_KEY="sk-..."
```

---

## The generation API contract

The bot POSTs JSON to `GEN_API_URL`:
```json
{
  "model": "flux-kontext",
  "mode": "faithful",
  "intensity": "balanced",
  "category": "Selfie/Portrait",
  "focus": "Full Image",
  "derivatives": ["Social Media"],
  "image": "data:image/jpeg;base64,...",
  "watermark": false
}
```
The response is parsed tolerantly. Return **any** of these and it will be picked up:
- `imageUrl` / `url` / `output[0]` / `data[0].url`  → previewed inline via `sendPhoto`
- `imageBase64` / `b64` / `b64_json` / `data[0].b64_json`
- `id` / `request_id` / `requestId` → stored for traceability

> Returning a **URL** is preferred (Telegram can preview it directly).

---

## Adding a new model (1 entry, no logic change)

In `generationTest.ts`, add to `MODEL_REGISTRY`:
```ts
my_model: {
  label: "🟠 My Model",
  urlEnv: "GEN_API_URL_MYMODEL",   // optional override; falls back to GEN_API_URL
  keyEnv: "GEN_API_KEY_MYMODEL",   // optional override; falls back to GEN_API_KEY
  buildPayload: (cfg, imageBase64) => basePayload(cfg, imageBase64, "my-model"),
  parseResponse: genericParse,     // or a custom parser → { imageUrl | imageBase64 }
},
```
Then set the matching secret(s). It appears automatically in the "Model" step.

---

## Scoring

Scoring reuses the existing `analyze-image` edge function (no re-implementation). The bot
calls it on the input and on each output, reading `quantum_scores` (the 16-criteria
`EvaluationScores`: `identity` / `theme` / `aesthetics` / `technical` + `final_score`).
If `quantum_scores` is unavailable, only the global score is shown.
