/**
 * SSE Event Parser Tests
 * Tests the parsing logic for Server-Sent Events from enhance-image
 */

describe('SSE Event Parsing', () => {
  // Simulate the SSE parsing logic used in the frontend
  function parseSSEChunk(chunk: string): Array<Record<string, unknown>> {
    const events: Array<Record<string, unknown>> = [];
    const lines = chunk.split('\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.slice(6));
          events.push(data);
        } catch {
          // Skip malformed JSON
        }
      }
    }
    return events;
  }

  it('parses a status event', () => {
    const chunk = 'data: {"type":"status","message":"Analysing image..."}\n\n';
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('status');
    expect(events[0].message).toBe('Analysing image...');
  });

  it('parses an error event', () => {
    const chunk = 'data: {"type":"error","error":"Rate limit exceeded"}\n\n';
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('error');
    expect(events[0].error).toBe('Rate limit exceeded');
  });

  it('parses a heartbeat event', () => {
    const chunk = 'data: {"type":"heartbeat"}\n\n';
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('heartbeat');
  });

  it('parses a progress event', () => {
    const chunk = 'data: {"type":"progress","progress":0.5,"message":"Generating variant 2/4"}\n\n';
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('progress');
    expect(events[0].progress).toBe(0.5);
  });

  it('parses a variant_start event', () => {
    const chunk = 'data: {"type":"variant_start","variantIndex":0,"totalVariants":4}\n\n';
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('variant_start');
    expect(events[0].variantIndex).toBe(0);
    expect(events[0].totalVariants).toBe(4);
  });

  it('parses a variant event with scores', () => {
    const chunk = 'data: {"type":"variant","variantIndex":0,"url":"https://storage.example.com/img.png","scores":{"final_score":8.5,"theme_relevance":8.0}}\n\n';
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('variant');
    expect(events[0].url).toBe('https://storage.example.com/img.png');
    const scores = events[0].scores as Record<string, number>;
    expect(scores.final_score).toBe(8.5);
  });

  it('parses a variant_error event', () => {
    const chunk = 'data: {"type":"variant_error","variantIndex":2,"error":"Generation timeout"}\n\n';
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('variant_error');
    expect(events[0].variantIndex).toBe(2);
  });

  it('parses an identity_pass_start event', () => {
    const chunk = 'data: {"type":"identity_pass_start","variantIndex":0}\n\n';
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('identity_pass_start');
  });

  it('parses a complete event', () => {
    const chunk = 'data: {"type":"complete","variants":[{"url":"https://img1.png"},{"url":"https://img2.png"}]}\n\n';
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('complete');
    const variants = events[0].variants as Array<{ url: string }>;
    expect(variants).toHaveLength(2);
  });

  it('handles multiple events in a single chunk', () => {
    const chunk = [
      'data: {"type":"status","message":"Starting..."}',
      '',
      'data: {"type":"progress","progress":0.25}',
      '',
      'data: {"type":"variant_start","variantIndex":0,"totalVariants":4}',
      '',
    ].join('\n');
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(3);
    expect(events[0].type).toBe('status');
    expect(events[1].type).toBe('progress');
    expect(events[2].type).toBe('variant_start');
  });

  it('ignores non-data lines', () => {
    const chunk = 'event: message\ndata: {"type":"status","message":"ok"}\nid: 123\n\n';
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('status');
  });

  it('skips malformed JSON gracefully', () => {
    const chunk = 'data: {invalid json}\ndata: {"type":"heartbeat"}\n\n';
    const events = parseSSEChunk(chunk);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('heartbeat');
  });

  it('handles empty chunk', () => {
    const events = parseSSEChunk('');
    expect(events).toHaveLength(0);
  });

  it('handles full SSE stream simulation', () => {
    const fullStream = [
      'data: {"type":"status","message":"Analyzing image..."}',
      '',
      'data: {"type":"heartbeat"}',
      '',
      'data: {"type":"progress","progress":0.1,"message":"Preparing variants..."}',
      '',
      'data: {"type":"variant_start","variantIndex":0,"totalVariants":2}',
      '',
      'data: {"type":"variant","variantIndex":0,"url":"https://img1.png","scores":{"final_score":8.2}}',
      '',
      'data: {"type":"variant_start","variantIndex":1,"totalVariants":2}',
      '',
      'data: {"type":"variant","variantIndex":1,"url":"https://img2.png","scores":{"final_score":7.8}}',
      '',
      'data: {"type":"complete","variants":[{"url":"https://img1.png"},{"url":"https://img2.png"}]}',
      '',
    ].join('\n');

    const events = parseSSEChunk(fullStream);
    expect(events).toHaveLength(8);

    // Verify event order
    expect(events[0].type).toBe('status');
    expect(events[1].type).toBe('heartbeat');
    expect(events[2].type).toBe('progress');
    expect(events[3].type).toBe('variant_start');
    expect(events[4].type).toBe('variant');
    expect(events[5].type).toBe('variant_start');
    expect(events[6].type).toBe('variant');
    expect(events[7].type).toBe('complete');
  });
});
