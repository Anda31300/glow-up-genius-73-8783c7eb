import { useEffect, useRef, useState } from "react";
import { Pencil, RotateCcw, Trash2, ImagePlus, Lock, Sparkles, Check, X, Loader2, AlertTriangle, Copy, Palette, ChevronDown, ChevronUp, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  getLevelFromPhotos,
  isCharacterSaturated,
  type CharacterLockLevel,
} from "@/lib/characterLockLevels";
import CreateCharacterDialog from "@/components/CreateCharacterDialog";

/**
 * CharactersManager — C6 LOT 5.
 *
 * Settings-side multi-character manager. Each row exposes inline rename,
 * reset, delete (cascade Storage purge) and "set reference photo" (EUREKA
 * M-5). Mutations go through the manage-character Edge Function so that the
 * server gates ownership + RGPD consent + invariants (default character
 * preserved, last character refused).
 */

interface StyleMatrix {
  aesthetic?: { url?: string | null; prompt?: string | null };
  art?: { prompt?: string | null };
  clothes?: { prompt?: string | null };
  architecture?: { prompt?: string | null };
  decor?: { prompt?: string | null };
  makeup?: { prompt?: string | null };
  positive_anchors?: string[];
  negative_anchors?: string[];
}

interface CharacterRow {
  id: string;
  name: string;
  is_default: boolean;
  avatar_color: string | null;
  total_photos_analyzed: number;
  character_lock_enabled: boolean;
  gdpr_consent_given: boolean;
  reference_photo_uploaded_at: string | null;
  reference_photo_storage_path: string | null;
  consecutive_drift_blocks: number;
  /** V32.8 Persona Sovereignty — modular style matrix per-character. */
  style_matrix: StyleMatrix | null;
}

interface ConfirmState {
  characterId: string;
  characterName: string;
  kind: 'reset' | 'delete';
}

interface PersonaFormState {
  characterId: string;
  aestheticUrl: string;
  aestheticPrompt: string;
  artPrompt: string;
  clothesPrompt: string;
  architecturePrompt: string;
  decorPrompt: string;
  makeupPrompt: string;
  positiveAnchors: string;
  negativeAnchors: string;
}

const PROMPT_MAX = 500;
const ANCHORS_MAX_TAGS = 10;

const CharactersManager = ({ className = "" }: { className?: string }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [rows, setRows] = useState<CharacterRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  // V32.8 Persona Studio expansion state.
  const [expandedPersonaId, setExpandedPersonaId] = useState<string | null>(null);
  const [personaForm, setPersonaForm] = useState<PersonaFormState | null>(null);
  // V32.8 wire-up — create character dialog state.
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoTargetId, setPhotoTargetId] = useState<string | null>(null);

  const reload = async () => {
    if (!user) {
      setRows([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("characters")
      .select("id, name, is_default, avatar_color, total_photos_analyzed, character_lock_enabled, gdpr_consent_given, reference_photo_uploaded_at, reference_photo_storage_path, consecutive_drift_blocks, style_matrix")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: true });
    if (error || !data) {
      setRows([]);
    } else {
      setRows(data as CharacterRow[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    reload();
  }, [user]);

  const beginEdit = (row: CharacterRow) => {
    setEditingId(row.id);
    setEditingName(row.name);
  };

  const commitEdit = async () => {
    if (!editingId) return;
    const trimmed = editingName.trim();
    if (trimmed.length < 1 || trimmed.length > 50) {
      toast.error(t("charactersManager.errors.invalidName"));
      return;
    }
    setBusyId(editingId);
    try {
      const { data, error } = await supabase.functions.invoke("manage-character", {
        body: { action: "update_name", characterId: editingId, name: trimmed },
      });
      if (error || !data?.success) {
        toast.error(t("charactersManager.errors.updateFailed"));
        return;
      }
      toast.success(t("charactersManager.toasts.renamed"));
      setEditingId(null);
      await reload();
    } finally {
      setBusyId(null);
    }
  };

  const handleReset = async (id: string) => {
    setBusyId(id);
    try {
      const { data, error } = await supabase.functions.invoke("manage-character", {
        body: { action: "reset_profile", characterId: id },
      });
      if (error || !data?.success) {
        toast.error(t("charactersManager.errors.resetFailed"));
        return;
      }
      toast.success(t("charactersManager.toasts.reset"));
      await reload();
    } finally {
      setBusyId(null);
      setConfirm(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const { data, error } = await supabase.functions.invoke("manage-character", {
        body: { action: "delete", characterId: id },
      });
      if (error || !data?.success) {
        const code = (data && typeof data === "object" && "error" in data) ? String(data.error) : "unknown";
        if (code === "CANNOT_DELETE_ONLY_CHARACTER") {
          toast.error(t("charactersManager.errors.lastCharacter"));
        } else {
          toast.error(t("charactersManager.errors.deleteFailed"));
        }
        return;
      }
      toast.success(t("charactersManager.toasts.deleted"));
      await reload();
    } finally {
      setBusyId(null);
      setConfirm(null);
    }
  };

  const triggerPhotoUpload = (id: string) => {
    setPhotoTargetId(id);
    fileInputRef.current?.click();
  };

  const handlePhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selection of same file
    if (!file || !photoTargetId) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error(t("charactersManager.errors.unsupportedFormat"));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error(t("charactersManager.errors.tooLarge"));
      return;
    }
    setBusyId(photoTargetId);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error("reader_failed"));
        reader.readAsDataURL(file);
      });
      const { data, error } = await supabase.functions.invoke("manage-character", {
        body: {
          action: "set_reference_photo",
          characterId: photoTargetId,
          imageBase64: base64,
          mime: file.type,
        },
      });
      if (error || !data?.success) {
        const code = (data && typeof data === "object" && "error" in data) ? String(data.error) : "unknown";
        if (code === "GDPR_CONSENT_MISSING") {
          toast.error(t("charactersManager.errors.consentRequired"));
        } else if (code === "CHARACTER_LOCK_DISABLED") {
          toast.error(t("charactersManager.errors.lockDisabled"));
        } else {
          toast.error(t("charactersManager.errors.uploadFailed"));
        }
        return;
      }
      toast.success(t("charactersManager.toasts.photoSet"));
      await reload();
    } catch {
      toast.error(t("charactersManager.errors.uploadFailed"));
    } finally {
      setBusyId(null);
      setPhotoTargetId(null);
    }
  };

  // V32.8 Persona Studio handlers
  const openPersonaStudio = (row: CharacterRow) => {
    if (expandedPersonaId === row.id) {
      setExpandedPersonaId(null);
      setPersonaForm(null);
      return;
    }
    const sm = row.style_matrix ?? {};
    setPersonaForm({
      characterId: row.id,
      aestheticUrl: sm.aesthetic?.url ?? "",
      aestheticPrompt: sm.aesthetic?.prompt ?? "",
      artPrompt: sm.art?.prompt ?? "",
      clothesPrompt: sm.clothes?.prompt ?? "",
      architecturePrompt: sm.architecture?.prompt ?? "",
      decorPrompt: sm.decor?.prompt ?? "",
      makeupPrompt: sm.makeup?.prompt ?? "",
      positiveAnchors: (sm.positive_anchors ?? []).join(", "),
      negativeAnchors: (sm.negative_anchors ?? []).join(", "),
    });
    setExpandedPersonaId(row.id);
  };

  const tagsFromString = (s: string): string[] =>
    s.split(/[,\n]/).map((t) => t.trim()).filter(Boolean).slice(0, ANCHORS_MAX_TAGS);

  const savePersona = async () => {
    if (!personaForm) return;
    setBusyId(personaForm.characterId);
    try {
      const styleMatrix: StyleMatrix = {
        aesthetic: { url: personaForm.aestheticUrl || null, prompt: personaForm.aestheticPrompt || null },
        art: { prompt: personaForm.artPrompt || null },
        clothes: { prompt: personaForm.clothesPrompt || null },
        architecture: { prompt: personaForm.architecturePrompt || null },
        decor: { prompt: personaForm.decorPrompt || null },
        makeup: { prompt: personaForm.makeupPrompt || null },
        positive_anchors: tagsFromString(personaForm.positiveAnchors),
        negative_anchors: tagsFromString(personaForm.negativeAnchors),
      };
      const { data, error } = await supabase.functions.invoke("manage-character", {
        body: { action: "update_style_matrix", characterId: personaForm.characterId, styleMatrix },
      });
      if (error || !data?.success) {
        toast.error(t("charactersManager.persona.errors.saveFailed"));
        return;
      }
      const conflicts: string[] = (data?.conflicts as string[]) ?? [];
      if (conflicts.length > 0) {
        toast.warning(t("charactersManager.persona.conflicts").replace("{tags}", conflicts.join(", ")));
      } else {
        toast.success(t("charactersManager.persona.toasts.saved"));
      }
      setExpandedPersonaId(null);
      setPersonaForm(null);
      await reload();
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateCharacter = async (newName: string) => {
    if (!user) {
      toast.error(t("charactersManager.errors.createFailed") + " (no session)");
      return;
    }
    setCreating(true);
    try {
      // Direct INSERT (RLS `characters_user_insert_own` + trigger
      // `enforce_max_characters_per_user` enforce ownership + 5-max).
      // Avoids Edge Function deployment lag and removes a network hop.
      const payload = {
        user_id: user.id,
        name: newName,
        is_default: false,
        character_lock_enabled: true,
        gdpr_consent_given: true,
        gdpr_consent_date: new Date().toISOString(),
      };
      const { data, error } = await supabase
        .from("characters")
        .insert(payload)
        .select("id, name")
        .single();

      // Always log to console for diagnostic (even prod) — toast may be missed.
      console.log("[CharactersManager] create_character result", { error, data, payload });

      if (error) {
        const msg = error.message ?? "";
        const code = (error as { code?: string }).code ?? "";
        const details = (error as { details?: string }).details ?? "";
        const hint = (error as { hint?: string }).hint ?? "";
        console.error("[CharactersManager] INSERT failed", { code, msg, details, hint });

        // Postgres error codes:
        //   23514 = check_violation (5-max trigger uses RAISE check_violation)
        //   23505 = unique_violation (e.g. duplicate default)
        //   42501 = insufficient_privilege (RLS denial)
        //   42P01 = undefined_table (migration not applied)
        //   42703 = undefined_column
        if (msg.includes("CHARACTERS_LIMIT_EXCEEDED") || code === "23514") {
          toast.error(t("charactersManager.errors.limitReached"));
        } else if (msg.includes("characters_name_length")) {
          toast.error(t("charactersManager.errors.invalidName"));
        } else if (code === "42501" || msg.toLowerCase().includes("row-level security")) {
          toast.error(`${t("charactersManager.errors.createFailed")} — RLS (auth: ${user.id.slice(0, 8)}…)`);
        } else if (code === "42P01" || code === "PGRST205" || msg.includes("Could not find the table")) {
          toast.error(`${t("charactersManager.errors.createFailed")} — table 'characters' missing. Run C1 migration (20260427_characters_multi_v1.sql) on Supabase.`);
        } else if (code === "42703" || code === "PGRST204" || msg.includes("Could not find the column")) {
          toast.error(`${t("charactersManager.errors.createFailed")} — column missing. Run V32.8 migration (20260428_persona_sovereignty.sql) on Supabase.`);
        } else {
          // Surface the precise PG message + code so the user can paste it back.
          toast.error(`${t("charactersManager.errors.createFailed")} — [${code || "?"}] ${msg.slice(0, 120)}`);
        }
        return;
      }

      toast.success(t("charactersManager.toasts.created"));
      setCreateOpen(false);
      await reload();
    } catch (e) {
      console.error("[CharactersManager] create_character unexpected", e);
      toast.error(`${t("charactersManager.errors.createFailed")} — ${(e as Error).message?.slice(0, 120) ?? "unknown"}`);
    } finally {
      setCreating(false);
    }
  };

  const handleDuplicate = async (row: CharacterRow) => {
    setBusyId(row.id);
    try {
      const { data, error } = await supabase.functions.invoke("manage-character", {
        body: { action: "duplicate_character", characterId: row.id, newName: `${row.name} (variant)` },
      });
      if (error || !data?.success) {
        const code = (data && typeof data === "object" && "error" in data) ? String(data.error) : "unknown";
        if (code === "CHARACTERS_LIMIT_EXCEEDED") {
          toast.error(t("charactersManager.errors.limitReached"));
        } else {
          toast.error(t("charactersManager.errors.duplicateFailed"));
        }
        return;
      }
      toast.success(t("charactersManager.toasts.duplicated"));
      await reload();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className={cn("space-y-2", className)}>
        <div className="h-20 animate-pulse bg-muted/30 rounded-xl" aria-hidden="true" />
        <div className="h-20 animate-pulse bg-muted/30 rounded-xl" aria-hidden="true" />
      </div>
    );
  }

  // V32.8 wire-up — empty state still allows create
  if (rows.length === 0) {
    return (
      <div className={cn("space-y-3", className)}>
        <p className="text-sm text-muted-foreground text-center py-4">
          {t("charactersManager.empty")}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCreateOpen(true)}
          className="w-full gap-2"
        >
          <UserPlus className="w-4 h-4" />
          {t("charactersManager.actions.create")}
        </Button>
        <CreateCharacterDialog
          open={createOpen}
          onConfirm={handleCreateCharacter}
          onCancel={() => setCreateOpen(false)}
          loading={creating}
        />
      </div>
    );
  }

  // V32.8 wire-up — 5-max trigger : disable button if user already has 5 characters
  const atLimit = rows.length >= 5;

  return (
    <div className={cn("space-y-3", className)}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handlePhotoFile}
        className="sr-only"
        aria-hidden="true"
      />

      {/* V32.8 wire-up — Create new character button (top of list) */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {t("charactersManager.count").replace("{n}", String(rows.length))}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCreateOpen(true)}
          disabled={atLimit}
          className="gap-2 h-8 text-xs"
          aria-label={t("charactersManager.actions.create")}
        >
          <UserPlus className="w-3.5 h-3.5" />
          {atLimit ? t("charactersManager.atLimit") : t("charactersManager.actions.create")}
        </Button>
      </div>

      <CreateCharacterDialog
        open={createOpen}
        onConfirm={handleCreateCharacter}
        onCancel={() => setCreateOpen(false)}
        loading={creating}
      />

      {rows.map((row) => {
        const level = getLevelFromPhotos(row.total_photos_analyzed);
        const levelName = t(`characterLockLevels.name.${level.key}`);
        const avatarColor = row.avatar_color || computeAvatarColor(row.id);
        const isExpert = level.id === 5;
        const hasReference = !!row.reference_photo_storage_path;
        const isBusy = busyId === row.id;
        const isEditing = editingId === row.id;
        const driftCount = row.consecutive_drift_blocks ?? 0;
        const autoDisabled = !row.character_lock_enabled && driftCount >= 3;
        const driftWarning = driftCount > 0 && driftCount < 3;
        // V32.8 Persona Sovereignty
        const saturated = isCharacterSaturated(row.total_photos_analyzed);
        const personaOpen = expandedPersonaId === row.id;
        const sm = row.style_matrix ?? {};
        const hasPersona = !!(
          sm.aesthetic?.prompt || sm.art?.prompt || sm.clothes?.prompt ||
          sm.architecture?.prompt || sm.decor?.prompt || sm.makeup?.prompt ||
          (sm.positive_anchors && sm.positive_anchors.length > 0) ||
          (sm.negative_anchors && sm.negative_anchors.length > 0)
        );

        return (
          <div
            key={row.id}
            className="rounded-xl border border-border bg-card p-3 flex flex-col gap-3"
          >
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold shrink-0 relative"
              style={{ backgroundColor: `hsl(${avatarColor})`, color: "white" }}
              aria-hidden="true"
            >
              {row.name.slice(0, 1).toUpperCase()}
              {!row.character_lock_enabled && (
                <span className="absolute -bottom-1 -right-1 bg-muted rounded-full p-1 border border-border">
                  <Lock className="w-2.5 h-2.5 text-muted-foreground" />
                </span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              {isEditing ? (
                <div className="flex items-center gap-1">
                  <Input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    maxLength={50}
                    autoFocus
                    className="h-8 text-sm"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitEdit();
                      if (e.key === "Escape") setEditingId(null);
                    }}
                  />
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={commitEdit} disabled={isBusy}>
                    <Check className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditingId(null)}>
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-foreground truncate">{row.name}</span>
                    {row.is_default && (
                      <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">
                        {t("charactersManager.defaultBadge")}
                      </span>
                    )}
                    {isExpert && <Sparkles className="w-3 h-3 text-accent" aria-hidden="true" />}
                    {saturated && (
                      <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-accent/20 text-accent">
                        {t("charactersManager.saturatedBadge")}
                      </span>
                    )}
                    {hasPersona && (
                      <Palette className="w-3 h-3 text-primary" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className={cn("text-[11px] font-medium", level.colorClass)}>{levelName}</span>
                    <span className="text-[11px] text-muted-foreground">·</span>
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      {row.total_photos_analyzed} {t("characterLockLevels.photos")}
                    </span>
                    {hasReference && (
                      <>
                        <span className="text-[11px] text-muted-foreground">·</span>
                        <span className="text-[11px] text-primary">
                          {t("charactersManager.referenceSet")}
                        </span>
                      </>
                    )}
                  </div>
                  {(autoDisabled || driftWarning) && (
                    <div className="flex items-center gap-1 mt-1">
                      <AlertTriangle className={cn("w-3 h-3", autoDisabled ? "text-destructive" : "text-warning")} aria-hidden="true" />
                      <span className={cn("text-[10px] leading-tight", autoDisabled ? "text-destructive" : "text-warning")}>
                        {autoDisabled
                          ? t("charactersManager.drift.autoDisabled")
                          : t("charactersManager.drift.warning").replace("{count}", String(driftCount))}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>

            {!isEditing && (
              <div className="flex items-center gap-0.5 shrink-0">
                {isBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin text-primary mx-2" />
                ) : (
                  <>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => beginEdit(row)}
                      aria-label={t("charactersManager.actions.rename")}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => triggerPhotoUpload(row.id)}
                      disabled={!row.character_lock_enabled || saturated}
                      aria-label={t("charactersManager.actions.setPhoto")}
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className={cn("h-8 w-8", personaOpen && "bg-primary/10 text-primary")}
                      onClick={() => openPersonaStudio(row)}
                      aria-label={t("charactersManager.actions.editPersona")}
                    >
                      <Palette className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => handleDuplicate(row)}
                      aria-label={t("charactersManager.actions.duplicate")}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => setConfirm({ characterId: row.id, characterName: row.name, kind: "reset" })}
                      aria-label={t("charactersManager.actions.reset")}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => setConfirm({ characterId: row.id, characterName: row.name, kind: "delete" })}
                      aria-label={t("charactersManager.actions.delete")}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* V32.8 Persona Studio collapsible — multi-champ formulaire */}
          {personaOpen && personaForm && (
            <div className="border-t border-border pt-3 space-y-2">
              <div className="rounded-lg bg-warning-bg dark:bg-warning/10 border border-warning/30 p-2 flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-warning shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-[11px] text-foreground leading-tight">
                  {t("charactersManager.persona.creativeOnlyWarning")}
                </p>
              </div>

              <PersonaField
                label={t("charactersManager.persona.aestheticLabel")}
                placeholder={t("charactersManager.persona.aestheticPromptPlaceholder")}
                value={personaForm.aestheticPrompt}
                onChange={(v) => setPersonaForm({ ...personaForm, aestheticPrompt: v })}
                max={PROMPT_MAX}
              />
              <Input
                placeholder={t("charactersManager.persona.aestheticUrlPlaceholder")}
                value={personaForm.aestheticUrl}
                onChange={(e) => setPersonaForm({ ...personaForm, aestheticUrl: e.target.value })}
                className="h-8 text-xs"
                maxLength={2000}
              />

              <PersonaField
                label={t("charactersManager.persona.artLabel")}
                placeholder={t("charactersManager.persona.artPlaceholder")}
                value={personaForm.artPrompt}
                onChange={(v) => setPersonaForm({ ...personaForm, artPrompt: v })}
                max={PROMPT_MAX}
              />
              <PersonaField
                label={t("charactersManager.persona.clothesLabel")}
                placeholder={t("charactersManager.persona.clothesPlaceholder")}
                value={personaForm.clothesPrompt}
                onChange={(v) => setPersonaForm({ ...personaForm, clothesPrompt: v })}
                max={PROMPT_MAX}
              />
              <PersonaField
                label={t("charactersManager.persona.architectureLabel")}
                placeholder={t("charactersManager.persona.architecturePlaceholder")}
                value={personaForm.architecturePrompt}
                onChange={(v) => setPersonaForm({ ...personaForm, architecturePrompt: v })}
                max={PROMPT_MAX}
              />
              <PersonaField
                label={t("charactersManager.persona.decorLabel")}
                placeholder={t("charactersManager.persona.decorPlaceholder")}
                value={personaForm.decorPrompt}
                onChange={(v) => setPersonaForm({ ...personaForm, decorPrompt: v })}
                max={PROMPT_MAX}
              />
              <PersonaField
                label={t("charactersManager.persona.makeupLabel")}
                placeholder={t("charactersManager.persona.makeupPlaceholder")}
                value={personaForm.makeupPrompt}
                onChange={(v) => setPersonaForm({ ...personaForm, makeupPrompt: v })}
                max={PROMPT_MAX}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t("charactersManager.persona.positiveAnchorsLabel")}
                  </label>
                  <Input
                    placeholder={t("charactersManager.persona.anchorsPlaceholder")}
                    value={personaForm.positiveAnchors}
                    onChange={(e) => setPersonaForm({ ...personaForm, positiveAnchors: e.target.value })}
                    className="h-8 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t("charactersManager.persona.negativeAnchorsLabel")}
                  </label>
                  <Input
                    placeholder={t("charactersManager.persona.anchorsPlaceholder")}
                    value={personaForm.negativeAnchors}
                    onChange={(e) => setPersonaForm({ ...personaForm, negativeAnchors: e.target.value })}
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button variant="ghost" size="sm" onClick={() => { setExpandedPersonaId(null); setPersonaForm(null); }}>
                  {t("common.cancel")}
                </Button>
                <Button size="sm" onClick={savePersona} disabled={isBusy}>
                  {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : t("charactersManager.persona.saveCta")}
                </Button>
              </div>
            </div>
          )}

          </div>
        );
      })}

      <AlertDialog open={!!confirm} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm?.kind === "reset"
                ? t("charactersManager.confirm.resetTitle")
                : t("charactersManager.confirm.deleteTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm?.kind === "reset"
                ? t("charactersManager.confirm.resetDesc").replace("{name}", confirm?.characterName ?? "")
                : t("charactersManager.confirm.deleteDesc").replace("{name}", confirm?.characterName ?? "")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!confirm) return;
                if (confirm.kind === "reset") handleReset(confirm.characterId);
                else handleDelete(confirm.characterId);
              }}
              className={confirm?.kind === "delete" ? "bg-destructive hover:bg-destructive/90" : undefined}
            >
              {confirm?.kind === "reset"
                ? t("charactersManager.confirm.resetCta")
                : t("charactersManager.confirm.deleteCta")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

function computeAvatarColor(id: string): string {
  let hash = 5381;
  for (let i = 0; i < id.length; i++) hash = (hash * 33) ^ id.charCodeAt(i);
  const hue = Math.abs(hash) % 360;
  return `${hue} 65% 55%`;
}

const PersonaField = ({
  label,
  placeholder,
  value,
  onChange,
  max,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  max: number;
}) => {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</label>
        <span className="text-[9px] text-muted-foreground tabular-nums">{value.length}/{max}</span>
      </div>
      <Textarea
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, max))}
        className="min-h-[40px] text-xs resize-none"
        maxLength={max}
      />
    </div>
  );
};

export default CharactersManager;
export type { CharacterLockLevel };
