# Glow Up Genius - AI Image Enhancement Platform

AI-powered photo scoring and enhancement using Gemini Vision for analysis and Nano Banana (Flux 2 Max) for generation.

## Quick Start

### Prerequisites

- Node.js 18+ ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating))
- Supabase project with Edge Functions enabled
- Gemini API key
- Replicate API token (for Nano Banana / Flux 2 Max)

### Local Development

```bash
git clone <repo-url>
cd glow-up-genius
npm install
npm run dev
```

### Environment Variables

**Frontend** (`.env`):
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
VITE_SENTRY_DSN=your-sentry-dsn (optional)
```

**Backend** (Supabase Edge Functions secrets):
```
GEMINI_API_KEY=your-gemini-key
REPLICATE_API_TOKEN=your-replicate-token
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SENTRY_DSN=your-sentry-dsn (optional)
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| UI | Shadcn/Radix UI + Tailwind CSS |
| Backend | Supabase Edge Functions (Deno) |
| AI Analysis | Gemini Vision (scoring + strategy generation) |
| AI Generation | Nano Banana / Flux 2 Max (image enhancement) |
| Database | Supabase (PostgreSQL) |
| Storage | Supabase Storage |
| Monitoring | Sentry (frontend + backend) |
| CI/CD | GitHub Actions |

## Architecture

See [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) for the complete system design.

### Key Workflow

1. **Upload** - User uploads a photo
2. **Analyze** - Gemini Vision scores the image (identity, theme, aesthetics, technical)
3. **Select Mode** - Choose intensity (subtle/balanced/intense) and render mode (faithful/creative)
4. **Generate** - 4 enhanced variants via Nano Banana with SSE streaming progress
5. **Compare** - Before/after comparison with scoring delta

### Backend Edge Functions

| Function | Purpose |
|----------|---------|
| `analyze-image` | Image analysis + scoring + strategy generation |
| `enhance-image` | SSE streaming variant generation with identity pass |
| `health` | API availability monitoring (Gemini + Replicate + Supabase) |
| `diagnose-focus` | Diagnostic focus analysis |
| `diagnose-scoring` | Scoring diagnostics |
| `summarize-improvements` | Improvement summary generation |
| `validate-improvements` | Enhancement validation |
| `refund-credits` | Credit refund processing |

## Tests

```bash
npm run test          # Run all 31 frontend tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

Backend tests (requires Deno):
```bash
cd supabase/functions
deno test _shared/ --allow-env --allow-read --allow-net=none
```

## Deployment

- **Frontend**: Auto-deployed via Lovable.dev on push to main
- **Edge Functions**: Gated deploy via GitHub Actions (`.github/workflows/ci.yml`) - runs tsc + vitest + deno test before deploying
- **Manual deploy**: `.github/workflows/deploy-supabase.yml` (workflow_dispatch only)

## Documentation

- [Architecture](docs/architecture/ARCHITECTURE.md) - System design and data flow
- [SSE Events](docs/guides/SSE_EVENTS.md) - Streaming event types and payloads
- [Phases](docs/phases/) - Implementation phase documentation
- [Fixes](docs/fixes/) - Bug fix documentation
- [Audits](docs/audits/) - Quality audit reports

## Languages

The app supports 6 languages: English, French, Spanish, German, Portuguese, Italian.
