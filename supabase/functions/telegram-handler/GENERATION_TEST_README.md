# Telegram "Generation Test" — Model Selection Gate Harness

Extends the existing Deno `telegram-handler` edge function (no Python, no extra server)
to test & compare image-generation models on the **same input photo**, with built-in
scoring (input vs output deltas) and side-by-side session comparison. **Models are
managed entirely from Telegram** — add/list/remove without redeploying or touching CLI secrets.

> Hands-on tooling for the **Model Selection Gate** (FLUX Kontext vs Step1X vs custom fal/replicate models).
> Does **not** touch enhance-image, prompts, identity systems, billing, or credits.

---

## `/start` menu (admin chat only, for cost safety)

- **🧪 Generation Test** — upload a photo → Mode → Intensity → Category → Focus →
  Derivative → **Model** → **Variants (1-4)** → Confirm. The bot scores the input,
  generates the N variants sequentially, scores each output, and replies with each
  image + score deltas:
  ```
  🎯 Global: 8.4 (+1.6)
     🧬 Identity:   9.1 (+0.3)
     🎭 Theme:      8.0 (+2.1)
     🎨 Aesthetics: 8.2 (+1.8)
     🔧 Technical:  8.3 (+2.2)
  ```
- **📊 Compare 2 sessions** — pick two completed sessions that share the **same input
  photo** (e.g. FLUX Kontext vs Step1X) → side-by-side table with per-axis winner.
- **⚙️ Models** — manage the model registry:
  - **📋 List** — shows `label · slug · provider · host/model · created_at` (never the API key)
  - **➕ Add** — slug → label → **provider** → then provider-specific prompts → confirm
  - **🗑 Remove** — pick a model → confirm → deleted

---

## Add-model flow per provider

| Provider | Step 1 | Step 2 | Step 3 | Key required? |
|----------|--------|--------|--------|---------------|
| `mock` | → confirm (no URL, no key) | — | — | No |
| `generic` / `free_custom` | API URL (https) | API key (or `skip`) | confirm | Optional |
| `fal` | fal model ID (`fal-ai/x/y`) | fal API key (**required**) | confirm | **Yes** |
| `replicate` | endpoint URL or `default` | version hash (64-char hex) | API token (**required**) | **Yes** |

---

## Model registry (DB-backed)

Models live in `public.telegram_test_model` (migrations `20260605004` + `20260605005` + `20260605006`):

| Column | Notes |
|--------|-------|
| `key` | slug (PK), e.g. `flux_kontext` |
| `label` | display name |
| `provider` | adapter: `mock` \| `generic` \| `free_custom` \| `fal` \| `replicate` (default `generic`) |
| `url` | generation endpoint. Empty/ignored for `mock`. fal: built as `https://fal.run/<model_id>`. replicate: default or custom. |
| `api_key` | bearer key (nullable). **Never logged / returned / shown in callbacks.** |
| `config` | JSONB, provider-specific. replicate: `{"version":"<hash>"}`. Others: `{}`. |
| `created_at` | timestamp |

### Providers

| Provider | Behaviour | URL | Key | Cost |
|----------|-----------|-----|-----|------|
| `mock` | Returns a deterministic public placeholder photo (`picsum.photos`). **No external API call.** Lets the whole bench be exercised for free. | ignored | none | $0 |
| `generic` | HTTP POST the bot payload to `url`, parse response tolerantly. | required | optional | per endpoint |
| `free_custom` | Identical to `generic` for v1 (HF Spaces / Gradio / tunnels). | required | optional | per endpoint |
| `fal` | Generic fal.ai provider. Model ID entered at add-time; URL built as `https://fal.run/<model_id>`. `Authorization: Key <api_key>`. Parses `images[0].url` → `imageUrl`. | auto-built | **required** | small fal cost |
| `replicate` | Replicate.com. `version` hash in `config` JSONB. Bearer auth. `Prefer: wait`. Tolerant output parser (string \| string[] \| `{images:[{url}]}` \| `{urls:{get}}`). | `default` or custom https | **required** | per prediction |

**Security:** RLS enabled with **no policies** → only `SERVICE_ROLE` (the edge function)
can read/write. No anon/authenticated access. API keys are stored in clear **only because**
this is an internal, admin-only tool: service_role only · never exposed to frontend · never
logged · never returned in Telegram (the confirm screen shows `API key: ✓ set` / `none`).

> No `GEN_API_URL` / `GEN_API_KEY` secrets are required — the endpoint + key come
> from the DB row of the selected model. Add models from Telegram, not the CLI.

---

## The generation API contract (generic / free_custom)

The bot POSTs JSON to the model's `url`:
```json
{
  "model": "my_model",
  "mode": "faithful",
  "intensity": "balanced",
  "category": "Selfie/Portrait",
  "focus": "Full Image",
  "derivatives": ["Social Media"],
  "image": "data:image/jpeg;base64,...",
  "watermark": false,
  "variantIndex": 0
}
```
Auth: `Authorization: Bearer <api_key>` (omitted if the model has no key).

The response is parsed tolerantly — return **any** of these and it's picked up:
- `imageUrl` / `url` / `output[0]` / `data[0].url`  → previewed inline via `sendPhoto`
- `imageBase64` / `b64` / `b64_json` / `data[0].b64_json`
- `id` / `request_id` / `requestId` → stored for traceability

---

## fal payload

```json
{
  "prompt": "<test prompt>",
  "image_url": "<base64 data URI>",
  "num_images": 1,
  "guidance_scale": 3.5,
  "output_format": "jpeg"
}
```
Auth: `Authorization: Key <api_key>`. Parses `images[0].url`.

---

## Replicate payload

```json
{
  "version": "<64-char hash from config.version>",
  "input": {
    "image": "<base64 data URI>",
    "prompt": "<test prompt>"
  }
}
```
Auth: `Authorization: Bearer <api_key>`. Header: `Prefer: wait` (synchronous mode).
Tolerant output parser: handles `string | string[] | {images:[{url}]} | {urls:{get}}`.

---

## Scoring

Scoring reuses the existing `analyze-image` edge function (no re-implementation). The bot
calls it on the input and on each output, reading `quantum_scores` (the 16-criteria
`EvaluationScores`: `identity` / `theme` / `aesthetics` / `technical` + `final_score`).
If `quantum_scores` is unavailable, only the global score is shown.

The **best** variant's scores are persisted as the session's `output_scores`, keyed by
`input_hash` (sha256 of the input bytes) so comparisons only pair sessions on the same photo.
