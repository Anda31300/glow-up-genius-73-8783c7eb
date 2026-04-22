#!/usr/bin/env node
/**
 * E1 — Anti-regression check for viewport units (P0.0a hardening).
 *
 * Fails CI / pre-commit if any source file in src/ uses the legacy
 * `min-h-screen` or `h-screen` (Tailwind = 100vh) instead of the
 * dynamic viewport `min-h-dvh` / `h-dvh` introduced in P0.0a.
 *
 * Reason: 100vh is broken on iOS Safari due to dynamic URL bar
 * (content jumps when bar shows/hides). dvh resolves it natively
 * with a vh fallback layered in src/index.css for iOS < 15.4.
 *
 * Exits 1 if any match found, 0 otherwise. Cross-platform (no grep).
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');
// Match `min-h-screen` or `h-screen` but NOT `max-h-screen` (toast cap, not viewport floor)
const PATTERN = /(?<!max-)\b(min-h-screen|h-screen)\b/g;
const EXTS = new Set(['.tsx', '.ts', '.css']);

const findings = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      // Skip nested __tests__ to avoid false positives in test fixtures
      if (name === '__tests__' || name === 'node_modules') continue;
      walk(full);
    } else if (EXTS.has(full.slice(full.lastIndexOf('.')))) {
      const content = readFileSync(full, 'utf8');
      const lines = content.split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (PATTERN.test(line)) {
          findings.push(`${relative(ROOT, full)}:${idx + 1}  ${line.trim()}`);
        }
        PATTERN.lastIndex = 0;
      });
    }
  }
}

walk(SRC);

if (findings.length > 0) {
  console.error('❌ check:viewport FAILED — found legacy 100vh usage (use min-h-dvh / h-dvh instead):');
  for (const f of findings) console.error('  ' + f);
  console.error(`\nTotal: ${findings.length} occurrence(s). Fix by replacing with min-h-dvh / h-dvh.`);
  process.exit(1);
}

console.log('✅ check:viewport passed — no legacy min-h-screen / h-screen found in src/');
process.exit(0);
