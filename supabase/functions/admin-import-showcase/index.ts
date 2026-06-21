/**
 * admin-import-showcase — Admin-only showcase import/management
 *
 * Actions:
 *   import    → Import a single history record as a showcase example
 *   list      → List all showcase examples (including drafts)
 *   update    → Update metadata / publish / unpublish / reorder
 *   delete    → Delete a showcase example
 *
 * Security:
 *   - Requires admin JWT (assertAdmin)
 *   - Public users cannot reach this function (no public write endpoints)
 *   - Validates technician names against allowlist
 *   - Validates render_mode against allowed values
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { assertAdmin } from '../_shared/assertAdmin.ts';
import { getCorsHeaders } from '../_shared/corsHeaders.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const TECHNICIAN_ALLOWLIST = ['Le Sculpteur', 'Le Coloriste', "L'Opticien", 'Le Restaurateur'];
const RENDER_MODE_ALLOWLIST = ['creative', 'faithful'];

interface ImportPayload {
  action: 'import';
  history_id: string;
  variant_index?: number;
  display_order?: number;
  before_score: number;
  after_score: number;
  criteria: unknown[];
  before_image_url: string;
  after_image_url: string;
  render_mode?: string | null;
  model_slug?: string | null;
  model_display_name?: string | null;
  technician_name?: string | null;
}

interface UpdatePayload {
  action: 'update';
  id: string;
  is_published?: boolean;
  display_order?: number;
  render_mode?: string | null;
  model_slug?: string | null;
  model_display_name?: string | null;
  technician_name?: string | null;
  criteria?: unknown[];
  before_score?: number;
  after_score?: number;
  validation_status?: 'draft' | 'ready';
  metadata_missing_reason?: string | null;
}

interface DeletePayload {
  action: 'delete';
  id: string;
}

interface ListPayload {
  action: 'list';
  include_drafts?: boolean;
}

type Payload = ImportPayload | UpdatePayload | DeletePayload | ListPayload;

function validateTechnician(name: string | null | undefined): string | null {
  if (!name) return null;
  const trimmed = name.trim();
  return TECHNICIAN_ALLOWLIST.includes(trimmed) ? trimmed : null;
}

function validateRenderMode(mode: string | null | undefined): 'creative' | 'faithful' | null {
  if (!mode) return null;
  return RENDER_MODE_ALLOWLIST.includes(mode) ? (mode as 'creative' | 'faithful') : null;
}

function deriveModelDisplayName(slug: string | null | undefined): string | null {
  if (!slug) return null;
  if (slug === 'banana-pro') return 'Nano Banana 2';
  if (slug === 'banana') return 'Nano Banana';
  return slug;
}

function computeValidationStatus(record: {
  render_mode: string | null;
  model_slug: string | null;
  technician_name: string | null;
  render_mode_input: string | null | undefined;
  technician_input: string | null | undefined;
}): { validation_status: 'draft' | 'ready'; metadata_missing_reason: string | null } {
  const missing: string[] = [];
  if (!record.render_mode) missing.push('render_mode');
  if (!record.model_slug) missing.push('model_slug');
  if (record.render_mode === 'faithful' && !record.technician_name) missing.push('technician_name');

  if (missing.length > 0) {
    return { validation_status: 'draft', metadata_missing_reason: `Missing: ${missing.join(', ')}` };
  }
  return { validation_status: 'ready', metadata_missing_reason: null };
}

Deno.serve(async (req) => {
  const cors = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: cors });
  }

  try {
    await assertAdmin(req);
  } catch (err: unknown) {
    const e = err as { status?: number; message?: string };
    return new Response(JSON.stringify({ error: e.message ?? 'UNAUTHORIZED' }), {
      status: e.status ?? 401,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  let payload: Payload;
  try {
    payload = await req.json() as Payload;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  }

  try {
    // ── LIST ──────────────────────────────────────────────────────────────
    if (payload.action === 'list') {
      const query = supabase
        .from('hero_showcase_examples')
        .select('*')
        .order('display_order', { ascending: true });

      const { data, error } = await query;
      if (error) throw error;
      return Response.json({ examples: data }, { headers: cors });
    }

    // ── IMPORT ────────────────────────────────────────────────────────────
    if (payload.action === 'import') {
      const p = payload as ImportPayload;

      if (!p.history_id) {
        return new Response(JSON.stringify({ error: 'history_id is required' }), {
          status: 400, headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }
      if (!p.before_image_url || !p.after_image_url) {
        return new Response(JSON.stringify({ error: 'before_image_url and after_image_url are required' }), {
          status: 400, headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }
      if (typeof p.before_score !== 'number' || typeof p.after_score !== 'number') {
        return new Response(JSON.stringify({ error: 'before_score and after_score must be numbers' }), {
          status: 400, headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }

      const render_mode = validateRenderMode(p.render_mode);
      const technician_name = validateTechnician(p.technician_name);
      const model_slug = p.model_slug ?? null;
      const model_display_name = p.model_display_name ?? deriveModelDisplayName(model_slug);

      const validationResult = computeValidationStatus({
        render_mode,
        model_slug,
        technician_name,
        render_mode_input: p.render_mode,
        technician_input: p.technician_name,
      });

      // Fetch display_order max
      const { data: orderData } = await supabase
        .from('hero_showcase_examples')
        .select('display_order')
        .order('display_order', { ascending: false })
        .limit(1)
        .single();

      const nextOrder = p.display_order ?? ((orderData?.display_order ?? -1) + 1);

      const { data, error } = await supabase
        .from('hero_showcase_examples')
        .insert({
          source_history_id: p.history_id,
          source_variant_index: p.variant_index ?? null,
          display_order: nextOrder,
          is_published: false,
          before_image_url: p.before_image_url,
          after_image_url: p.after_image_url,
          before_score: p.before_score,
          after_score: p.after_score,
          criteria: p.criteria ?? [],
          render_mode,
          model_slug,
          model_display_name,
          technician_name,
          ...validationResult,
        })
        .select()
        .single();

      if (error) throw error;
      return Response.json({ example: data, validation: validationResult }, { headers: cors });
    }

    // ── UPDATE ────────────────────────────────────────────────────────────
    if (payload.action === 'update') {
      const p = payload as UpdatePayload;
      if (!p.id) {
        return new Response(JSON.stringify({ error: 'id is required' }), {
          status: 400, headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }

      // Build update object — only include fields provided
      const updateFields: Record<string, unknown> = {};
      if (p.is_published !== undefined) updateFields.is_published = p.is_published;
      if (p.display_order !== undefined) updateFields.display_order = p.display_order;
      if (p.before_score !== undefined) updateFields.before_score = p.before_score;
      if (p.after_score !== undefined) updateFields.after_score = p.after_score;
      if (p.criteria !== undefined) updateFields.criteria = p.criteria;

      if ('render_mode' in p) updateFields.render_mode = validateRenderMode(p.render_mode);
      if ('model_slug' in p) {
        updateFields.model_slug = p.model_slug ?? null;
        if (!('model_display_name' in p)) {
          updateFields.model_display_name = deriveModelDisplayName(p.model_slug);
        }
      }
      if ('model_display_name' in p) updateFields.model_display_name = p.model_display_name ?? null;
      if ('technician_name' in p) updateFields.technician_name = validateTechnician(p.technician_name);

      // Always fetch current record when publishing OR when metadata fields changed
      const needsCurrentRecord =
        p.is_published === true ||
        ['render_mode', 'model_slug', 'technician_name'].some(f => f in p);

      let currentRecord: {
        render_mode: string | null;
        model_slug: string | null;
        technician_name: string | null;
        model_display_name: string | null;
        before_image_url: string | null;
        after_image_url: string | null;
        before_score: number | null;
        after_score: number | null;
      } | null = null;

      if (needsCurrentRecord) {
        const { data: fetched, error: fetchErr } = await supabase
          .from('hero_showcase_examples')
          .select('render_mode, model_slug, technician_name, model_display_name, before_image_url, after_image_url, before_score, after_score')
          .eq('id', p.id)
          .single();

        if (fetchErr || !fetched) {
          return new Response(JSON.stringify({ error: 'Showcase example not found' }), {
            status: 404, headers: { ...cors, 'Content-Type': 'application/json' },
          });
        }
        currentRecord = fetched as typeof currentRecord;
      }

      // Recompute validation if metadata fields changed
      if (['render_mode', 'model_slug', 'technician_name'].some(f => f in p) && currentRecord) {
        const merged = {
          render_mode: (updateFields.render_mode !== undefined ? updateFields.render_mode : currentRecord.render_mode) as string | null,
          model_slug: (updateFields.model_slug !== undefined ? updateFields.model_slug : currentRecord.model_slug) as string | null,
          technician_name: (updateFields.technician_name !== undefined ? updateFields.technician_name : currentRecord.technician_name) as string | null,
        };

        const vr = computeValidationStatus({
          ...merged,
          render_mode_input: merged.render_mode,
          technician_input: merged.technician_name,
        });
        updateFields.validation_status = vr.validation_status;
        updateFields.metadata_missing_reason = vr.metadata_missing_reason;
      }

      // ── PUBLISH GATE ──────────────────────────────────────────────────────
      // Block publish if metadata is incomplete. Unpublish is always allowed.
      if (p.is_published === true && currentRecord) {
        const mergedRenderMode = (updateFields.render_mode !== undefined
          ? updateFields.render_mode
          : currentRecord.render_mode) as string | null;
        const mergedModelSlug = (updateFields.model_slug !== undefined
          ? updateFields.model_slug
          : currentRecord.model_slug) as string | null;
        const mergedModelDisplayName = (updateFields.model_display_name !== undefined
          ? updateFields.model_display_name
          : currentRecord.model_display_name) as string | null;
        const mergedTechnician = (updateFields.technician_name !== undefined
          ? updateFields.technician_name
          : currentRecord.technician_name) as string | null;
        const mergedBeforeUrl = (updateFields.before_image_url !== undefined
          ? updateFields.before_image_url
          : currentRecord.before_image_url) as string | null;
        const mergedAfterUrl = (updateFields.after_image_url !== undefined
          ? updateFields.after_image_url
          : currentRecord.after_image_url) as string | null;
        const mergedBeforeScore = (updateFields.before_score !== undefined
          ? updateFields.before_score
          : currentRecord.before_score) as number | null;
        const mergedAfterScore = (updateFields.after_score !== undefined
          ? updateFields.after_score
          : currentRecord.after_score) as number | null;

        const publishErrors: string[] = [];
        if (!mergedBeforeUrl) publishErrors.push('missing before_image_url');
        if (!mergedAfterUrl) publishErrors.push('missing after_image_url');
        if (mergedBeforeScore === null || mergedAfterScore === null) publishErrors.push('missing scores');
        if (!mergedModelSlug || !mergedModelDisplayName) publishErrors.push('missing model');
        if (mergedRenderMode === 'faithful') {
          if (!mergedTechnician || !TECHNICIAN_ALLOWLIST.includes(mergedTechnician)) {
            publishErrors.push('Pro Retouch requires a valid technician_name');
          }
        }

        if (publishErrors.length > 0) {
          return new Response(JSON.stringify({
            error: 'CANNOT_PUBLISH_INVALID_SHOWCASE_METADATA',
            details: publishErrors,
          }), { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } });
        }
      }

      if (Object.keys(updateFields).length === 0) {
        return new Response(JSON.stringify({ error: 'No fields to update' }), {
          status: 400, headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }

      const { data, error } = await supabase
        .from('hero_showcase_examples')
        .update(updateFields)
        .eq('id', p.id)
        .select()
        .single();

      if (error) throw error;
      return Response.json({ example: data }, { headers: cors });
    }

    // ── DELETE ────────────────────────────────────────────────────────────
    if (payload.action === 'delete') {
      const p = payload as DeletePayload;
      if (!p.id) {
        return new Response(JSON.stringify({ error: 'id is required' }), {
          status: 400, headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }

      const { error } = await supabase
        .from('hero_showcase_examples')
        .delete()
        .eq('id', p.id);

      if (error) throw error;
      return Response.json({ deleted: p.id }, { headers: cors });
    }

    return new Response(JSON.stringify({ error: `Unknown action: ${(payload as { action: string }).action}` }), {
      status: 400, headers: { ...cors, 'Content-Type': 'application/json' },
    });

  } catch (err: unknown) {
    const e = err as { message?: string; code?: string };
    console.error('[admin-import-showcase] error:', e);
    return new Response(JSON.stringify({ error: e.message ?? 'Internal error', code: e.code }), {
      status: 500, headers: { ...cors, 'Content-Type': 'application/json' },
    });
  }
});
