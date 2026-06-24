import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff, Trash2, Upload, ImageIcon, AlertCircle, CheckCircle } from "lucide-react";
import type { HeroShowcaseDbRow } from "@/lib/heroShowcaseData";

// ── Types ────────────────────────────────────────────────────────────────────

interface HistoryRow {
  id: string;
  original_image_url: string | null;
  chosen_improved_url: string | null;
  final_score: number | null;
  score: number | null;
  render_mode: string | null;
  selected_model: string | null;
  technician_name: string | null;
  all_generated_images: { url: string; variant_index: number }[] | null;
  quantum_scores: { variants: { index: number; final_score: number }[] } | null;
  criteria?: unknown;
  created_at: string;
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
  const { data: recentHistory, isLoading: historyLoading } = useQuery<HistoryRow[]>({
    queryKey: ["admin-showcase-history"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("history")
        .select(
          "id, original_image_url, chosen_improved_url, final_score, score, render_mode, selected_model, technician_name, all_generated_images, quantum_scores, created_at"
        )
        .not("chosen_improved_url", "is", null)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data ?? []) as HistoryRow[];
    },
    staleTime: 60_000,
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
      const afterUrl = selectedVariant?.url ?? row.chosen_improved_url;
      if (!afterUrl) throw new Error("No after image URL available — cannot import");

      const variantIndex = selectedVariant?.variant_index ?? 0;
      const beforeScore = row.score ?? 5.0;
      const afterScore = row.final_score ?? row.score ?? beforeScore;

      return invokeShowcase({
        action: "import",
        history_id: row.id,
        variant_index: variantIndex,
        before_image_url: row.original_image_url,
        after_image_url: afterUrl,
        before_score: beforeScore,
        after_score: afterScore,
        criteria: [],
        render_mode: row.render_mode ?? null,
        model_slug: row.selected_model ?? null,
        technician_name: row.render_mode === 'faithful' ? (row.technician_name ?? null) : null,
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
          Select a history record to import its chosen variant into the showcase.
          Only the selected (chosen_improved_url) variant is available unless all_generated_images was captured.
        </p>
        {historyLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground py-4">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading history…
          </div>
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
                  {row.original_image_url && (
                    <img src={row.original_image_url} alt="before" className="w-8 h-8 rounded object-cover" />
                  )}
                  {row.chosen_improved_url && (
                    <img src={row.chosen_improved_url} alt="after" className="w-8 h-8 rounded object-cover" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-1">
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
                    {row.technician_name && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {row.technician_name}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Score: {row.score?.toFixed(1) ?? "?"} → {row.final_score?.toFixed(1) ?? "?"}
                    {row.all_generated_images && row.all_generated_images.length > 1 && (
                      <span className="ml-1 text-primary">· {row.all_generated_images.length} variants</span>
                    )}
                    {(!row.all_generated_images || row.all_generated_images.length <= 1) && (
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
          const selectedAfterUrl = selectedVariant?.url ?? selectedHistory.chosen_improved_url;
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
                        {!selectedHistory.chosen_improved_url && " (⚠ missing)"}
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
