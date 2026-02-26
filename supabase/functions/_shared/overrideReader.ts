/**
 * Phase 7: Nexus Oracle — PILIER 5 [HOTFIX]
 * Cascade Override Reader: Global → Category → Subcategory → Derivative
 * More specific scope wins.
 */

interface OverrideRow {
  override_key: string;
  override_value: unknown;
  scope_category: string | null;
  scope_subcategory: string | null;
  scope_derivative: string | null;
}

interface OverrideQueryResult {
  data: OverrideRow[] | null;
  error: { message: string } | null;
}

interface OverrideSupabaseClient {
  from: (table: string) => {
    select: (cols: string) => {
      eq: (col: string, val: unknown) => {
        or: (filter: string) => Promise<OverrideQueryResult>;
      };
    };
  };
}

/**
 * Fetch active overrides from system_overrides table with cascade merge.
 * Priority: derivative > subcategory > category > global (more specific wins).
 */
export async function getOverrides(
  supabaseClient: OverrideSupabaseClient,
  category?: string,
  subcategory?: string,
  derivative?: string
): Promise<Map<string, unknown>> {
  const overrides = new Map<string, unknown>();

  try {
    // Build OR filter for matching scopes
    const scopeFilters: string[] = [
      // Global: all scopes NULL
      'and(scope_category.is.null,scope_subcategory.is.null,scope_derivative.is.null)',
    ];

    if (category) {
      // Category-level: category matches, rest NULL
      scopeFilters.push(
        `and(scope_category.eq.${category},scope_subcategory.is.null,scope_derivative.is.null)`
      );
    }

    if (category && subcategory) {
      // Subcategory-level
      scopeFilters.push(
        `and(scope_category.eq.${category},scope_subcategory.eq.${subcategory},scope_derivative.is.null)`
      );
    }

    if (category && subcategory && derivative) {
      // Derivative-level (most specific)
      scopeFilters.push(
        `and(scope_category.eq.${category},scope_subcategory.eq.${subcategory},scope_derivative.eq.${derivative})`
      );
    }

    const { data, error } = await supabaseClient
      .from('system_overrides')
      .select('override_key,override_value,scope_category,scope_subcategory,scope_derivative')
      .eq('is_active', true)
      .or(scopeFilters.join(','));

    if (error) {
      console.error('[overrideReader] Error fetching overrides:', error.message);
      return overrides;
    }

    if (!data || data.length === 0) {
      return overrides;
    }

    // Score each override by specificity (higher = more specific)
    const scored = data.map((row: OverrideRow) => ({
      ...row,
      specificity: getSpecificity(row),
    }));

    // Sort by specificity ascending (so more specific overwrites less specific)
    scored.sort((a, b) => a.specificity - b.specificity);

    // Apply in order — last write wins (most specific)
    // v15.4 2.7: WHITELIST — only accept known override keys to prevent injection
    const ALLOWED_OVERRIDE_KEYS = new Set([
      // Strength overrides
      'BLUR_BOOST_AMOUNT', 'BLUR_BOOST_MAX_CAP', 'OUTPAINTING_MIN_STRENGTH',
      'MASTER_CANVAS_MAX_STRENGTH', 'GROUP_MIN_STRENGTH',
      // Model & pipeline overrides
      'DEFAULT_BANANA_MODEL', 'UPSCALE_ENABLED', 'UPSCALE_MODEL',
      'IDENTITY_PASS_THRESHOLD', 'AUTOPILOT_THRESHOLD',
      // Prompt overrides
      'EXTRA_NEGATIVE_PROMPT', 'FORCE_SEED',
    ]);
    const STRENGTH_KEYS = new Set(['BLUR_BOOST_AMOUNT', 'BLUR_BOOST_MAX_CAP', 'OUTPAINTING_MIN_STRENGTH', 'MASTER_CANVAS_MAX_STRENGTH', 'GROUP_MIN_STRENGTH']);

    for (const row of scored) {
      if (!ALLOWED_OVERRIDE_KEYS.has(row.override_key)) {
        console.warn(`[overrideReader] v15.4 BLOCKED: Unknown override key "${row.override_key}" — not in whitelist`);
        continue;
      }
      if (STRENGTH_KEYS.has(row.override_key) && typeof row.override_value === 'number') {
        const clamped = Math.max(0, Math.min(1, row.override_value));
        if (clamped !== row.override_value) {
          console.warn(`[overrideReader] ⚠️ CM5: Clamped ${row.override_key} from ${row.override_value} to ${clamped} (range 0-1)`);
        }
        overrides.set(row.override_key, clamped);
      } else {
        overrides.set(row.override_key, row.override_value);
      }
    }

    if (overrides.size > 0) {
      console.log(`[overrideReader] Applied ${overrides.size} override(s) for ${category}/${subcategory}/${derivative}`);
    }
  } catch (err) {
    console.error('[overrideReader] Unexpected error:', err);
  }

  return overrides;
}

function getSpecificity(row: OverrideRow): number {
  let score = 0;
  if (row.scope_category) score += 1;
  if (row.scope_subcategory) score += 2;
  if (row.scope_derivative) score += 4;
  return score;
}

/**
 * Merge sandbox overrides on top of DB overrides.
 * Used when admin tests fixes in sandbox mode.
 */
export function mergeOverrides(
  dbOverrides: Map<string, unknown>,
  sandboxOverrides: Record<string, unknown>
): Map<string, unknown> {
  const merged = new Map(dbOverrides);
  for (const [key, value] of Object.entries(sandboxOverrides)) {
    merged.set(key, value);
  }
  return merged;
}
