import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff, Trash2, Upload, ImageIcon, AlertCircle, CheckCircle } from "lucide-react";
import type { HeroShowcaseDbRow, ShowcaseCriterion } from "@/lib/heroShowcaseData";

// ── Types ────────────────────────────────────────────────────────────────────

interface HistoryRow {
  id: string;
  original_image_url: string | null;
  chosen_improved_url: string | null;
  all_generated_images: { url: string; variant_index: number }[] | null;
  created_at: string;
  render_mode?: string | null;
  selected_model?: string | null;
  score_original?: number | null;
  final_score?: number | null;
  criteria?: unknown;
  technician_name?: string | null;
}


// ── Helpers ──────────────────────────────────────────────────────────────────

async function invokeShowcase(body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke("admin-import-showcase", { body });
  if (error) throw error;
  return data;
}

function modelLabel(slug: string | null): string {
  if (slug === "banana-pro") return "Nano Banana 2";
  if (slug === "banana") return "Nano Banana";
  return slug ?? "—";
}

function getFirstGeneratedImageUrl(row: { all_generated_images?: { url: string; variant_index: number }[] | null }): string | null {
  return Array.isArray(row.all_generated_images)
    ? row.all_generated_images.find((img) => typeof img?.url === "string" && img.url.length > 0)?.url ?? null
    : null;
}

function getAfterPreviewUrl(row: { chosen_improved_url?: string | null; all_generated_images?: { url: string; variant_index: number }[] | null }): string | null {
  return row.chosen_improved_url ?? getFirstGeneratedImageUrl(row);
}

// ── Quantum scoring helpers ───────────────────────────────────────────────────

interface QuantumDetailedScore {
  subScores?: Record<string, number | undefined>;
}
interface QuantumVariantRecord {
  index: number;
  final_score: number;
  identity?: QuantumDetailedScore;
  theme?: QuantumDetailedScore;
  aesthetics?: QuantumDetailedScore;
  technical?: QuantumDetailedScore;
}
interface QuantumScores {
  variants?: QuantumVariantRecord[];
  // Persisted since 2026-07-10 (useEnhancementGeneration) — the ORIGINAL image's
  // 16 subscores, enabling exact per-criterion gains on import.
  original?: {
    final_score?: number;
    identity?: QuantumDetailedScore;
    theme?: QuantumDetailedScore;
    aesthetics?: QuantumDetailedScore;
    technical?: QuantumDetailedScore;
  };
}

/** Per-category original aggregates (history columns) — honest fallback baseline
 *  for records predating quantum_scores.original. */
interface CategoryBaselines {
  identity: number | null;
  theme: number | null;
  aesthetics: number | null;
  technical: number | null;
}

const CRITERION_META: Record<string, { label: string; icon: string }> = {
  identity_osteological:     { label: 'Bone Structure', icon: 'Crosshair' },
  identity_skin_texture:     { label: 'Skin Texture',   icon: 'Scan'      },
  identity_skin_tone:        { label: 'Skin Tone',      icon: 'Palette'   },
  identity_feature_fidelity: { label: 'Features',       icon: 'User'      },
  theme_lighting_match:      { label: 'Lighting',       icon: 'Sun'       },
  theme_background_logic:    { label: 'Background',     icon: 'Image'     },
  theme_outfit_coherence:    { label: 'Outfit',         icon: 'Layout'    },
  theme_mood_alignment:      { label: 'Mood',           icon: 'Sparkles'  },
  aesthetics_color_harmony:  { label: 'Color',          icon: 'Palette'   },
  aesthetics_depth_bokeh:    { label: 'Depth',          icon: 'Eye'       },
  aesthetics_composition:    { label: 'Composition',    icon: 'Layout'    },
  aesthetics_visual_pop:     { label: 'Visual Pop',     icon: 'Sparkles'  },
  technical_sharpness:       { label: 'Sharpness',      icon: 'Crosshair' },
  technical_denoise_quality: { label: 'Noise',          icon: 'Zap'       },
  technical_exposure:        { label: 'Exposure',       icon: 'Sun'       },
  technical_resolution:      { label: 'Resolution',     icon: 'Monitor'   },
};

function deriveShowcaseCriteria(
  quantumScores: QuantumScores | null | undefined,
  variantIndex: number,
  beforeScore: number,
  categoryBaselines?: CategoryBaselines
): ShowcaseCriterion[] {
  const variants = quantumScores?.variants;
  if (!variants?.length) return [];

  const variant =
    variants.find((v) => v.index === variantIndex) ??
    variants.reduce((best, v) => (v.final_score > best.final_score ? v : best));
  if (!variant) return [];

  const categories: [keyof CategoryBaselines, QuantumDetailedScore | undefined][] = [
    ['identity', variant.identity],
    ['theme', variant.theme],
    ['aesthetics', variant.aesthetics],
    ['technical', variant.technical],
  ];

  const original = quantumScores?.original;

  const entries: ShowcaseCriterion[] = [];
  for (const [cat, detail] of categories) {
    for (const [sub, score] of Object.entries(detail?.subScores ?? {})) {
      if (typeof score !== 'number') continue;
      const key = `${cat}_${sub}`;
      const meta = CRITERION_META[key];
      if (!meta) continue;
      // Real gain = after subscore − before subscore of the SAME criterion.
      // Baseline precedence: exact original subscore (records ≥ 2026-07-10)
      // → original per-category aggregate (older records) → global before score.
      const originalSub = (original?.[cat]?.subScores as Record<string, unknown> | undefined)?.[sub];
      const baseline =
        typeof originalSub === 'number' ? originalSub
        : categoryBaselines?.[cat] ?? beforeScore;
      const gainPts = parseFloat((score - baseline).toFixed(1));
      if (gainPts <= 0) continue;
      entries.push({ key, label: meta.label, gainPts, icon: meta.icon });
    }
  }

  return entries.sort((a, b) => b.gainPts - a.gainPts).slice(0, 4);
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: "draft" | "ready" }) {
  return status === "ready" ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-100 text-green-700">
      <CheckCircle className="w-3 h-3" /> ready
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-700">
      <AlertCircle className="w-3 h-3" /> draft
    </span>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ShowcaseManagement() {
  const qc = useQueryClient();

  // ── Fetch published + draft examples ──────────────────────────────────────
  const { data: examples, isLoading: examplesLoading } = useQuery<HeroShowcaseDbRow[]>({
    queryKey: ["admin-showcase-all"],
    queryFn: async () => {
      const result = await invokeShowcase({ action: "list" });
      return (result as { examples: HeroShowcaseDbRow[] }).examples ?? [];
    },
    staleTime: 30_000,
  });

  // ── Fetch recent history for import ───────────────────────────────────────
  const { data: recentHistory, isLoading: historyLoading, isError: historyError } = useQuery<HistoryRow[]>({
    queryKey: ["admin-showcase-history"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("history")
        .select(
          "id, original_image_url:image_url, chosen_improved_url, all_generated_images, created_at, render_mode, selected_model, score_original, final_score, technician_name"
        )
        .not("chosen_improved_url", "is", null)
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) {
        console.error("[HeroShowcase] Failed to load importable history", error);
        throw error;
      }
      const importableHistory = (data ?? []).filter((row) =>
        !!row.chosen_improved_url ||
        (
          Array.isArray(row.all_generated_images) &&
          row.all_generated_images.length > 0 &&
          row.all_generated_images.some((variant) => !!variant.url)
        )
      );
      return importableHistory as HistoryRow[];
    },
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  // ── Import state ──────────────────────────────────────────────────────────
  const [selectedHistory, setSelectedHistory] = useState<HistoryRow | null>(null);
  // index into selectedHistory.all_generated_images; null = use chosen_improved_url
  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number | null>(null);

  // Reset variant selection whenever the history row changes
  useEffect(() => {
    setSelectedVariantIndex(null);
  }, [selectedHistory?.id]);

  // ── Mutations ──────────────────────────────────────────────────────────────
  const importMutation = useMutation({
    mutationFn: async (row: HistoryRow) => {
      if (!row.original_image_url) throw new Error("Original image missing — cannot import");

      // Pick after URL: use selected all_generated_images entry if admin chose one, else chosen
      const selectedVariant =
        row.all_generated_images && selectedVariantIndex !== null
          ? row.all_generated_images[selectedVariantIndex]
          : null;
      const afterUrl =
        selectedVariant?.url
        ?? row.chosen_improved_url
        ?? row.all_generated_images?.[0]?.url
        ?? null;
      if (!afterUrl) throw new Error("No after image URL available — cannot import");

      const variantIndex = selectedVariant?.variant_index ?? 0;
      const beforeScore = row.score_original ?? 5.0;
      const afterScore = row.final_score ?? row.score_original ?? beforeScore;

      // Fetch quantum_scores + original per-category aggregates for criteria
      // derivation (lightweight secondary call)
      const { data: scoreRow } = await supabase
        .from("history")
        .select("quantum_scores, score_preservation, score_theme, score_aesthetic, score_technical")
        .eq("id", row.id)
        .single();

      const criteria = deriveShowcaseCriteria(
        (scoreRow?.quantum_scores as QuantumScores | null) ?? null,
        variantIndex,
        beforeScore,
        {
          identity: scoreRow?.score_preservation ?? null,
          theme: scoreRow?.score_theme ?? null,
          aesthetics: scoreRow?.score_aesthetic ?? null,
          technical: scoreRow?.score_technical ?? null,
        }
      );

      return invokeShowcase({
        action: "import",
        history_id: row.id,
        variant_index: variantIndex,
        before_image_url: row.original_image_url,
        after_image_url: afterUrl,
        before_score: beforeScore,
        after_score: afterScore,
        criteria,
        render_mode: row.render_mode ?? null,
        model_slug: row.selected_model ?? null,
        // Pro Retouch requires an allowlisted technician to publish — old History
        // rows may predate technician tracking, so fall back to the canonical
        // default rather than importing an unpublishable draft.
        technician_name: row.render_mode === 'faithful' ? (row.technician_name ?? 'Le Sculpteur') : null,
      });
    },
    onSuccess: () => {
      toast.success("Imported to showcase (draft)");
      qc.invalidateQueries({ queryKey: ["admin-showcase-all"] });
      setSelectedHistory(null);
      setSelectedVariantIndex(null);
    },
    onError: (err: Error) => toast.error(`Import failed: ${err.message}`),
  });

  const publishMutation = useMutation({
    mutationFn: async ({ id, is_published }: { id: string; is_published: boolean }) =>
      invokeShowcase({ action: "update", id, is_published }),
    onSuccess: (_, vars) => {
      toast.success(vars.is_published ? "Published" : "Unpublished");
      qc.invalidateQueries({ queryKey: ["admin-showcase-all"] });
      qc.invalidateQueries({ queryKey: ["hero-showcase-published"] });
    },
    onError: (err: Error) => toast.error(`Update failed: ${err.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => invokeShowcase({ action: "delete", id }),
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin-showcase-all"] });
      qc.invalidateQueries({ queryKey: ["hero-showcase-published"] });
    },
    onError: (err: Error) => toast.error(`Delete failed: ${err.message}`),
  });

  const reorderMutation = useMutation({
    mutationFn: ({ id, display_order }: { id: string; display_order: number }) =>
      invokeShowcase({ action: "update", id, display_order }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-showcase-all"] }),
    onError: (err: Error) => toast.error(`Reorder failed: ${err.message}`),
  });

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Hero Showcase</h2>
          <p className="text-sm text-muted-foreground">
            Manage examples shown on the landing page carousel
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          {examples ? `${examples.filter(e => e.is_published).length} published · ${examples.filter(e => !e.is_published).length} draft` : "—"}
        </div>
      </div>

      {/* Current examples */}
      <Card className="p-4">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <ImageIcon className="w-4 h-4" /> Current examples
        </h3>
        {examplesLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground py-4">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading…
          </div>
        ) : !examples || examples.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">No examples yet. Import from history below.</p>
        ) : (
          <div className="space-y-2">
            {examples.map((ex, idx) => (
              <div key={ex.id} className="flex items-center gap-3 p-2 rounded-lg border hover:bg-muted/30 transition-colors">
                {/* Before/After thumbnails */}
                <div className="flex gap-1 shrink-0">
                  <img src={ex.before_image_url} alt="before" className="w-10 h-10 rounded object-cover" />
                  <img src={ex.after_image_url} alt="after" className="w-10 h-10 rounded object-cover" />
                </div>

                {/* Metadata */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-1 items-center">
                    <StatusBadge status={ex.validation_status} />
                    {ex.render_mode && (
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${ex.render_mode === 'faithful' ? 'bg-blue-100 text-blue-700' : 'bg-primary/10 text-primary'}`}>
                        {ex.render_mode === 'faithful' ? 'Pro Retouch' : 'Magic Transform'}
                      </span>
                    )}
                    {ex.model_display_name && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {ex.model_display_name}
                      </span>
                    )}
                    {ex.technician_name && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {ex.technician_name}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {ex.before_score?.toFixed(1)} → {ex.after_score?.toFixed(1)}&nbsp;·&nbsp;
                    +{ex.total_gain?.toFixed(1)} pts
                    {ex.metadata_missing_reason && (
                      <span className="ml-1 text-amber-600">{ex.metadata_missing_reason}</span>
                    )}
                  </div>
                </div>

                {/* Order controls */}
                <div className="flex gap-1 shrink-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0"
                    disabled={idx === 0 || reorderMutation.isPending}
                    onClick={() => reorderMutation.mutate({ id: ex.id, display_order: ex.display_order - 1 })}
                  >↑</Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0"
                    disabled={idx === examples.length - 1 || reorderMutation.isPending}
                    onClick={() => reorderMutation.mutate({ id: ex.id, display_order: ex.display_order + 1 })}
                  >↓</Button>
                </div>

                {/* Publish toggle */}
                <div className="flex flex-col items-end shrink-0 gap-0.5">
                  <Button
                    size="sm"
                    variant={ex.is_published ? "outline" : "default"}
                    className="h-7 text-xs"
                    disabled={
                      publishMutation.isPending ||
                      (!ex.is_published && ex.validation_status !== 'ready')
                    }
                    title={
                      !ex.is_published && ex.validation_status !== 'ready'
                        ? `Cannot publish: ${ex.metadata_missing_reason ?? 'metadata incomplete'}`
                        : undefined
                    }
                    onClick={() => publishMutation.mutate({ id: ex.id, is_published: !ex.is_published })}
                  >
                    {ex.is_published ? (
                      <><EyeOff className="w-3 h-3 mr-1" /> Unpublish</>
                    ) : (
                      <><Eye className="w-3 h-3 mr-1" /> Publish</>
                    )}
                  </Button>
                  {!ex.is_published && ex.validation_status !== 'ready' && ex.metadata_missing_reason && (
                    <span className="text-[9px] text-amber-600 text-right max-w-[100px] leading-tight">
                      {ex.metadata_missing_reason}
                    </span>
                  )}
                </div>

                {/* Delete */}
                <Button
                  size="sm"
                  variant="ghost"
                  className="shrink-0 h-7 w-7 p-0 text-destructive hover:text-destructive"
                  disabled={deleteMutation.isPending}
                  onClick={() => {
                    if (confirm("Delete this showcase example?")) {
                      deleteMutation.mutate(ex.id);
                    }
                  }}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Import from history */}
      <Card className="p-4">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Upload className="w-4 h-4" /> Import from history
        </h3>
        <p className="text-xs text-muted-foreground mb-3">
          Records with saved generated variants can be imported. Select a variant thumbnail to choose the after image.
        </p>
        {historyLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground py-4">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading history…
          </div>
        ) : historyError ? (
          <p className="text-sm text-destructive">Failed to load history records. Check console for query error.</p>
        ) : !recentHistory || recentHistory.length === 0 ? (
          <p className="text-sm text-muted-foreground">No history records found.</p>
        ) : (
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {recentHistory.map((row) => (
              <div
                key={row.id}
                className={`flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-colors ${
                  selectedHistory?.id === row.id
                    ? "border-primary bg-primary/5"
                    : "hover:bg-muted/30"
                }`}
                onClick={() => setSelectedHistory(selectedHistory?.id === row.id ? null : row)}
              >
                {/* Thumbnails */}
                <div className="flex gap-1 shrink-0">
                  {row.original_image_url ? (
                    <img src={row.original_image_url} alt="" className="w-8 h-8 rounded object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-[8px] text-muted-foreground">Before</div>
                  )}
                  {(() => { const afterUrl = getAfterPreviewUrl(row); return afterUrl ? (
                    <img src={afterUrl} alt="" className="w-8 h-8 rounded object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-[8px] text-muted-foreground">After</div>
                  ); })()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-1 mb-0.5">
                    {row.render_mode && (
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${row.render_mode === 'faithful' ? 'bg-blue-100 text-blue-700' : 'bg-primary/10 text-primary'}`}>
                        {row.render_mode === 'faithful' ? 'Pro Retouch' : 'Magic Transform'}
                      </span>
                    )}
                    {row.selected_model && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {modelLabel(row.selected_model)}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {row.score_original != null && row.final_score != null
                      ? <>{row.score_original.toFixed(1)} → {row.final_score.toFixed(1)}</>
                      : "Saved generation"
                    }
                    {row.all_generated_images && row.all_generated_images.length > 0 ? (
                      <span className="ml-1 text-primary">· {row.all_generated_images.length} variant{row.all_generated_images.length !== 1 ? "s" : ""}</span>
                    ) : (
                      <span className="ml-1 text-amber-600">· chosen only</span>
                    )}
                  </div>
                </div>

                <div className="text-[10px] text-muted-foreground shrink-0">
                  {new Date(row.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedHistory && (() => {
          // Compute the after URL that will be imported
          const selectedVariant =
            selectedHistory.all_generated_images && selectedVariantIndex !== null
              ? selectedHistory.all_generated_images[selectedVariantIndex]
              : null;
          const selectedAfterUrl =
            selectedVariant?.url
            ?? selectedHistory.chosen_improved_url
            ?? selectedHistory.all_generated_images?.[0]?.url
            ?? null;
          const canImport = !!selectedHistory.original_image_url && !!selectedAfterUrl;
          const hasVariants = (selectedHistory.all_generated_images?.length ?? 0) > 0;

          return (
            <div className="mt-3 pt-3 border-t space-y-3">
              {/* Before image */}
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">Before — original input</p>
                {selectedHistory.original_image_url ? (
                  <img src={selectedHistory.original_image_url} alt="before" className="h-16 w-16 rounded object-cover border" />
                ) : (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Original image missing — import disabled
                  </p>
                )}
              </div>

              {/* After variant selection */}
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                  After — {hasVariants ? `select variant (${selectedHistory.all_generated_images!.length} available)` : "chosen result"}
                </p>
                {hasVariants ? (
                  <>
                    <div className="flex gap-2 flex-wrap">
                      {selectedHistory.all_generated_images!.map((v, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedVariantIndex(selectedVariantIndex === idx ? null : idx)}
                          className={`relative rounded overflow-hidden border-2 transition-colors ${
                            selectedVariantIndex === idx
                              ? "border-primary"
                              : "border-muted hover:border-primary/50"
                          }`}
                          title={`Variant ${idx + 1}`}
                        >
                          <img src={v.url} alt={`Variant ${idx + 1}`} className="h-16 w-16 object-cover" />
                          {selectedVariantIndex === idx && (
                            <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                              <CheckCircle className="w-4 h-4 text-primary" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                    {selectedVariantIndex === null && (
                      <p className="text-[11px] text-muted-foreground mt-1">
                        No variant selected — will import chosen result
                        {!selectedHistory.chosen_improved_url &&
                         !selectedHistory.all_generated_images?.[0]?.url &&
                         " (⚠ missing)"}
                      </p>
                    )}
                  </>
                ) : selectedHistory.chosen_improved_url ? (
                  <img src={selectedHistory.chosen_improved_url} alt="chosen" className="h-16 w-16 rounded object-cover border" />
                ) : (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> No after image available — import disabled
                  </p>
                )}
              </div>

              {/* Import action */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground font-mono">{selectedHistory.id.slice(0, 8)}…</span>
                <Button
                  size="sm"
                  disabled={importMutation.isPending || !canImport}
                  title={
                    !selectedHistory.original_image_url
                      ? "Missing original image"
                      : !selectedAfterUrl
                      ? "No after image available"
                      : undefined
                  }
                  onClick={() => importMutation.mutate(selectedHistory)}
                >
                  {importMutation.isPending ? (
                    <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Importing…</>
                  ) : (
                    <><Upload className="w-3 h-3 mr-1" /> Import as draft</>
                  )}
                </Button>
              </div>
            </div>
          );
        })()}
      </Card>
    </div>
  );
}
