/**
 * Tests — i18n coverage post-rename Synergy → Character Training
 *
 * Coverage (audit T1.4) :
 *   1. No 'synergy' occurrences remain in any of the 6 translation files (case-insensitive)
 *   2. Character Training keys exist in all 6 languages (cross-language consistency)
 *   3. No drift: keys defined in en.ts have counterparts in fr.ts (and other lazy-loaded langs)
 *
 * NOTE — TDD RED phase :
 *   These tests are written BEFORE Phase 3.6 (i18n rename). They will FAIL initially
 *   (57 'synergy' occurrences across 6 files per pre-fix grep). Tests turn GREEN once
 *   Phase 3.6 completes the rename in fr/en/es/de/it/pt files.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const TRANSLATION_FILES = ['en', 'fr', 'es', 'de', 'it', 'pt'] as const;
type Lang = typeof TRANSLATION_FILES[number];

function readTranslation(lang: Lang): string {
  const path = resolve(__dirname, '..', 'translations', `${lang}.ts`);
  return readFileSync(path, 'utf8');
}

describe('i18n coverage — post-rename Synergy → Character Training', () => {
  describe("no 'synergy' references remain (case-insensitive)", () => {
    for (const lang of TRANSLATION_FILES) {
      it(`${lang}.ts contains zero 'synergy' references`, () => {
        const content = readTranslation(lang);
        // Match standalone 'synergy' or 'Synergy' (any case) — should be ZERO post-rename
        const matches = content.match(/synergy/gi);
        const count = matches?.length ?? 0;
        expect(count, `${lang}.ts still has ${count} 'synergy' references — Phase 3.6 incomplete`).toBe(0);
      });
    }
  });

  describe("Character Training keys exist", () => {
    for (const lang of TRANSLATION_FILES) {
      it(`${lang}.ts contains a 'characterTraining' or 'character_training' key`, () => {
        const content = readTranslation(lang);
        const hasNewKey = /character[_\s]?training/i.test(content);
        expect(hasNewKey, `${lang}.ts is missing the new Character Training key`).toBe(true);
      });
    }
  });

  describe("Character Training mode badge label exists", () => {
    for (const lang of TRANSLATION_FILES) {
      it(`${lang}.ts contains a 'characterTrainingBadge' or equivalent`, () => {
        const content = readTranslation(lang);
        // Tolerant pattern : characterTrainingBadge, character_training_badge, trainingBadge
        const hasBadge = /(characterTrainingBadge|character_training_badge|trainingBadge)/i.test(content);
        expect(hasBadge, `${lang}.ts is missing the Character Training badge label`).toBe(true);
      });
    }
  });
});

describe('i18n coverage — cross-language consistency (key presence)', () => {
  // Sample key presence: if it's in en, must be in fr/es/de/it/pt too
  const SAMPLE_KEYS = [
    'characterTraining',         // expected post-rename
    'modeCharacterTrainingTitle', // sample
  ];

  for (const key of SAMPLE_KEYS) {
    it(`key fragment "${key}" present in all 6 languages or in NONE (consistency)`, () => {
      const presence = TRANSLATION_FILES.map((lang) => ({
        lang,
        present: readTranslation(lang).includes(key),
      }));
      const presentCount = presence.filter((p) => p.present).length;
      // Either fully present (6) or fully absent (0). Anything else = drift.
      const driftDetected = presentCount > 0 && presentCount < 6;
      const missingLangs = presence.filter((p) => !p.present).map((p) => p.lang).join(', ');
      expect(
        driftDetected,
        `Key "${key}" present in ${presentCount}/6 — missing in: ${missingLangs}`,
      ).toBe(false);
    });
  }
});
