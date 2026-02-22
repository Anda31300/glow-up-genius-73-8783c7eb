# SSE Event Types - enhance-image

The `enhance-image` edge function streams Server-Sent Events (SSE) to the frontend during variant generation.

## Connection

```
POST /functions/v1/enhance-image
Content-Type: application/json
Authorization: Bearer <jwt>

Response: text/event-stream
```

## Event Format

Each event is sent as:
```
data: {"type": "<event_type>", ...payload}\n\n
```

## Event Types

### 1. `status`

General status updates during processing.

```json
{
  "type": "status",
  "message": "Analysing image..."
}
```

Messages include:
- `"Analysing image..."`
- `"Preparing Master Canvas (outpainting + eraser)..."`
- `"Master Canvas ready. Starting variant generation..."`

### 2. `heartbeat`

Keep-alive ping sent every 5 seconds to prevent connection timeout.

```json
{
  "type": "heartbeat",
  "count": 1,
  "timestamp": 1708000000000
}
```

### 3. `progress`

Variant generation progress.

```json
{
  "type": "progress",
  "message": "Generating variant 1/4...",
  "variant": 0
}
```

### 4. `variant_start`

Emitted when a variant begins generating.

```json
{
  "type": "variant_start",
  "index": 0
}
```

### 5. `variant`

Emitted when a variant completes successfully. Contains the full variant data.

```json
{
  "type": "variant",
  "variantIndex": 0,
  "imageUrl": "https://...",
  "scores": {
    "identity": { "score": 8.5, "reasoning": "..." },
    "theme": { "score": 7.0, "reasoning": "..." },
    "aesthetics": { "score": 8.0, "reasoning": "..." },
    "technical": { "score": 7.5, "reasoning": "..." },
    "final_score": 7.75
  },
  "strategyName": "Pro Lighting",
  "prompt": "..."
}
```

### 6. `variant_error`

Emitted when a variant generation fails.

```json
{
  "type": "variant_error",
  "variantIndex": 0,
  "error": "Generation failed: timeout"
}
```

### 7. `identity_pass_start`

Emitted when the identity refinement pass begins for a variant.

```json
{
  "type": "identity_pass_start",
  "variantIndex": 0
}
```

### 8. `complete`

All variants have been generated. Stream closes after this event.

```json
{
  "type": "complete",
  "message": "All variants generated",
  "totalVariants": 4,
  "executionTimeMs": 45000
}
```

### 9. `error`

Fatal error that terminates the stream.

```json
{
  "type": "error",
  "error": "Gemini analysis failed: API key invalid"
}
```

## Frontend Consumption

```typescript
const response = await fetch(url, { method: 'POST', body, headers });
const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;

  const text = decoder.decode(value);
  const lines = text.split('\n');

  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const event = JSON.parse(line.slice(6));
      switch (event.type) {
        case 'variant': handleVariant(event); break;
        case 'complete': handleComplete(event); break;
        case 'error': handleError(event); break;
      }
    }
  }
}
```

## Event Flow

```
status ("Analysing image...")
  → heartbeat (every 5s)
  → status ("Preparing Master Canvas...")
  → status ("Master Canvas ready...")
  → progress ("Generating variant 1/4...")
  → variant_start (index: 0)
  → identity_pass_start (index: 0)
  → variant (index: 0, full data)
  → progress ("Generating variant 2/4...")
  → variant_start (index: 1)
  → ...
  → variant (index: 3, full data)
  → complete
```
