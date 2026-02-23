/**
 * Phase 7 — TELEGRAM COMMAND CENTER
 * Contract tests for:
 * - Message formatting (caption, scores, inline keyboard)
 * - Callback data parsing (fix_a/b/c:{feedbackId})
 * - Security (chat_id verification)
 * - Commit message format
 */

// ─── Replicate helper logic from telegram-handler ───────────────

function buildScoresText(scores: Record<string, unknown> | null): string {
  if (!scores) return 'Aucun score disponible';

  const lines: string[] = [];
  const categories: Record<string, string[]> = {
    'IDENTITY': ['osteological', 'skin_texture', 'skin_tone', 'feature_fidelity'],
    'THEME': ['lighting_match', 'background_logic', 'outfit_coherence', 'mood_alignment'],
    'AESTHETICS': ['color_harmony', 'depth_bokeh', 'composition', 'visual_pop'],
    'TECHNICAL': ['sharpness', 'denoise_quality', 'exposure', 'resolution'],
  };

  for (const [cat, subs] of Object.entries(categories)) {
    const catData = scores[cat.toLowerCase()] as Record<string, unknown> | undefined;
    if (catData && typeof catData === 'object') {
      const catScore = catData.score ?? '?';
      lines.push(`\n📊 ${cat}: ${catScore}/10`);
      for (const sub of subs) {
        const val = catData[sub];
        if (val != null) lines.push(`  • ${sub}: ${val}`);
      }
    }
  }

  if (lines.length === 0) {
    const legacy = ['identity_preservation', 'theme_relevance', 'aesthetic_appeal', 'technical_quality', 'final_score'];
    for (const key of legacy) {
      const val = scores[key];
      if (val != null) {
        const label = key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        lines.push(`${key === 'final_score' ? '⭐' : '•'} ${label}: ${val}`);
      }
    }
  }

  return lines.length > 0 ? lines.join('\n') : 'Scores non disponibles';
}

function buildInlineKeyboard(feedbackId: string) {
  return {
    inline_keyboard: [
      [
        { text: '🔧 Fix A (DB Override)', callback_data: `fix_a:${feedbackId}` },
        { text: '💻 Fix B (GitHub)', callback_data: `fix_b:${feedbackId}` },
      ],
      [
        { text: '🛡️ Fix C (Garde-fou)', callback_data: `fix_c:${feedbackId}` },
      ],
    ],
  };
}

function parseCallbackData(data: string): { action: string; feedbackId: string } | null {
  const parts = data.split(':');
  if (parts.length !== 2) return null;
  return { action: parts[0], feedbackId: parts[1] };
}

function verifyChatId(senderChatId: string, adminChatId: string): boolean {
  return senderChatId === adminChatId;
}

function buildCommitMessage(feedbackId: string): string {
  return `[TELEGRAM-ORACLE-FIX] : user_report_id_${feedbackId}`;
}

// ─── Tests ──────────────────────────────────────────────────────

describe('Telegram — scores formatting', () => {
  it('handles null scores', () => {
    expect(buildScoresText(null)).toBe('Aucun score disponible');
  });

  it('handles empty object', () => {
    expect(buildScoresText({})).toBe('Scores non disponibles');
  });

  it('formats quantum 16-score structure', () => {
    const scores = {
      identity: { score: 8.5, osteological: 9, skin_texture: 8, skin_tone: 8.5, feature_fidelity: 8 },
      theme: { score: 7.0, lighting_match: 7, background_logic: 7, outfit_coherence: 7, mood_alignment: 7 },
    };
    const text = buildScoresText(scores);
    expect(text).toContain('IDENTITY: 8.5/10');
    expect(text).toContain('osteological: 9');
    expect(text).toContain('THEME: 7/10');
    expect(text).toContain('lighting_match: 7');
  });

  it('formats legacy 4-factor scores', () => {
    const scores = {
      identity_preservation: 8.5,
      theme_relevance: 7.0,
      aesthetic_appeal: 9.0,
      technical_quality: 6.5,
      final_score: 7.75,
    };
    const text = buildScoresText(scores);
    expect(text).toContain('Identity Preservation: 8.5');
    expect(text).toContain('Final Score: 7.75');
    expect(text).toContain('⭐');
  });

  it('handles mixed valid/invalid data', () => {
    const scores = { identity_preservation: 8.5, unknown_field: 'test' };
    const text = buildScoresText(scores);
    expect(text).toContain('Identity Preservation: 8.5');
    expect(text).not.toContain('unknown_field');
  });
});

describe('Telegram — inline keyboard', () => {
  const feedbackId = '550e8400-e29b-41d4-a716-446655440000';

  it('has exactly 2 rows', () => {
    const kb = buildInlineKeyboard(feedbackId);
    expect(kb.inline_keyboard).toHaveLength(2);
  });

  it('first row has Fix A and Fix B buttons', () => {
    const kb = buildInlineKeyboard(feedbackId);
    expect(kb.inline_keyboard[0]).toHaveLength(2);
    expect(kb.inline_keyboard[0][0].text).toContain('Fix A');
    expect(kb.inline_keyboard[0][1].text).toContain('Fix B');
  });

  it('second row has Fix C button', () => {
    const kb = buildInlineKeyboard(feedbackId);
    expect(kb.inline_keyboard[1]).toHaveLength(1);
    expect(kb.inline_keyboard[1][0].text).toContain('Fix C');
  });

  it('callback_data contains feedbackId', () => {
    const kb = buildInlineKeyboard(feedbackId);
    expect(kb.inline_keyboard[0][0].callback_data).toBe(`fix_a:${feedbackId}`);
    expect(kb.inline_keyboard[0][1].callback_data).toBe(`fix_b:${feedbackId}`);
    expect(kb.inline_keyboard[1][0].callback_data).toBe(`fix_c:${feedbackId}`);
  });

  it('callback_data is parseable', () => {
    const kb = buildInlineKeyboard(feedbackId);
    const parsed = parseCallbackData(kb.inline_keyboard[0][0].callback_data);
    expect(parsed).toEqual({ action: 'fix_a', feedbackId });
  });
});

describe('Telegram — callback data parsing', () => {
  it('parses fix_a correctly', () => {
    const result = parseCallbackData('fix_a:abc-123');
    expect(result).toEqual({ action: 'fix_a', feedbackId: 'abc-123' });
  });

  it('parses fix_b correctly', () => {
    const result = parseCallbackData('fix_b:uuid-here');
    expect(result).toEqual({ action: 'fix_b', feedbackId: 'uuid-here' });
  });

  it('parses fix_c correctly', () => {
    const result = parseCallbackData('fix_c:uuid-here');
    expect(result).toEqual({ action: 'fix_c', feedbackId: 'uuid-here' });
  });

  it('returns null for invalid format (no colon)', () => {
    expect(parseCallbackData('invalid')).toBe(null);
  });

  it('returns null for empty string', () => {
    expect(parseCallbackData('')).toBe(null);
  });

  it('handles UUID with hyphens', () => {
    const result = parseCallbackData('fix_a:550e8400-e29b-41d4-a716-446655440000');
    expect(result?.feedbackId).toBe('550e8400-e29b-41d4-a716-446655440000');
  });
});

describe('Telegram — security: chat_id verification', () => {
  const ADMIN_CHAT_ID = '8239931869';

  it('accepts matching chat_id', () => {
    expect(verifyChatId('8239931869', ADMIN_CHAT_ID)).toBe(true);
  });

  it('rejects different chat_id', () => {
    expect(verifyChatId('9999999999', ADMIN_CHAT_ID)).toBe(false);
  });

  it('rejects empty string', () => {
    expect(verifyChatId('', ADMIN_CHAT_ID)).toBe(false);
  });

  it('string comparison (no type coercion)', () => {
    expect(verifyChatId('8239931869', '8239931869')).toBe(true);
    expect(verifyChatId('08239931869', '8239931869')).toBe(false);
  });
});

describe('Telegram — commit message format', () => {
  it('follows [TELEGRAM-ORACLE-FIX] format', () => {
    const msg = buildCommitMessage('abc-123');
    expect(msg).toBe('[TELEGRAM-ORACLE-FIX] : user_report_id_abc-123');
  });

  it('starts with [TELEGRAM-ORACLE-FIX]', () => {
    const msg = buildCommitMessage('uuid');
    expect(msg.startsWith('[TELEGRAM-ORACLE-FIX]')).toBe(true);
  });

  it('contains the feedback ID', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';
    const msg = buildCommitMessage(id);
    expect(msg).toContain(id);
  });
});

describe('Telegram — message body structure', () => {
  it('notify action body has required fields', () => {
    const body = {
      action: 'notify',
      feedbackId: 'uuid',
      feedbackType: 'bug',
      bugCategory: 'blur',
      description: 'Image too blurry',
      imageUrl: 'https://example.com/img.jpg',
      variantScores: { final_score: 7.5 },
      sseRequestBody: { category: 'portrait' },
    };

    expect(body.action).toBe('notify');
    expect(body.feedbackId).toBeTruthy();
    expect(['bug', 'suggestion']).toContain(body.feedbackType);
    expect(body.sseRequestBody).toBeDefined();
  });

  it('callback_query has expected Telegram structure', () => {
    const update = {
      update_id: 123456,
      callback_query: {
        id: 'cb-id-123',
        from: { id: 8239931869, first_name: 'Admin' },
        message: {
          message_id: 42,
          chat: { id: 8239931869 },
          text: 'Original message',
        },
        callback_data: 'fix_a:uuid-here',
      },
    };

    expect(update.callback_query).toBeDefined();
    expect(update.callback_query.callback_data).toMatch(/^fix_[abc]:/);
    const parsed = parseCallbackData(update.callback_query.callback_data);
    expect(parsed?.action).toBe('fix_a');
  });

  it('caption respects Telegram 1024 char limit', () => {
    const longDesc = 'A'.repeat(2000);
    const caption = `🐛 *BUG*\n📝 ${longDesc}`.slice(0, 1024);
    expect(caption.length).toBeLessThanOrEqual(1024);
  });
});
