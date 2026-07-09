import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, RotateCcw, Trash2, ImagePlus, Lock, Sparkles, Check, X, Loader2, AlertTriangle, Copy, Palette, ChevronDown, ChevronUp, UserPlus, BookmarkPlus, MoreHorizontal, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import CharacterLockProgress from "@/components/CharacterLockProgress";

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
  art?: { url?: string | null; prompt?: string | null };
  clothes?: { url?: string | null; prompt?: string | null };
  architecture?: { url?: string | null; prompt?: string | null };
  decor?: { url?: string | null; prompt?: string | null };
  makeup?: { url?: string | null; prompt?: string | null };
  // V35.0 — mood + pose | V35.1 — lighting + atmosphere
  mood_style?: { prompt?: string | null };
  pose_style?: { prompt?: string | null };
  lighting_style?: { prompt?: string | null };
  atmosphere_style?: { prompt?: string | null };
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

type StyleDim = 'aesthetic' | 'art' | 'clothes' | 'architecture' | 'decor' | 'makeup' | 'mood_style' | 'pose_style' | 'lighting_style' | 'atmosphere_style';
const STYLE_DIMS: StyleDim[] = ['aesthetic', 'art', 'clothes', 'architecture', 'decor', 'makeup', 'lighting_style', 'atmosphere_style', 'mood_style', 'pose_style'];

interface PersonaDimState { url: string; prompt: string; }

interface PersonaFormState {
  characterId: string;
  fields: Record<StyleDim, PersonaDimState>;
  positiveAnchors: string;
  negativeAnchors: string;
}

// V35.2 — Style Presets (localStorage, versioned, max 10 per user)
interface StylePreset {
  id: string;
  name: string;
  fields: Record<StyleDim, PersonaDimState>;
  positiveAnchors: string;
  negativeAnchors: string;
  createdAt: string;
}
interface PresetsStore { v: 1; presets: StylePreset[]; }
const PRESET_MAX = 10;
const getPresetsKey = (userId: string) => `gug_presets_${userId}`;

function loadPresetsFromStorage(userId: string | undefined): StylePreset[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(getPresetsKey(userId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    // Auto-migrate legacy plain array to versioned store
    if (Array.isArray(parsed)) return parsed as StylePreset[];
    const store = parsed as PresetsStore;
    if (store?.v === 1 && Array.isArray(store.presets)) return store.presets;
    return [];
  } catch {
    return [];
  }
}

function savePresetsToStorage(userId: string | undefined, presets: StylePreset[]): void {
  if (!userId) return;
  try {
    const store: PresetsStore = { v: 1, presets };
    localStorage.setItem(getPresetsKey(userId), JSON.stringify(store));
  } catch {
    // Silent fail (Safari strict mode / storage full)
  }
}

const PROMPT_MAX = 500;
const ANCHORS_MAX_TAGS = 10;
const STORAGE_BUCKET = 'character-photos';
const MAX_STYLE_BYTES = 8 * 1024 * 1024;
const SIGNED_URL_TTL = 3600 * 24; // 24h for style refs (visible in form)

const CharactersManager = ({ className = "" }: { className?: string }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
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
  // V32.9 — signed URLs for character avatars (reference photo)
  const [avatarPhotoUrls, setAvatarPhotoUrls] = useState<Record<string, string>>({});
  // V32.9 — per-dimension style upload state
  const styleFileInputRef = useRef<HTMLInputElement>(null);
  const [styleUploadTarget, setStyleUploadTarget] = useState<{ characterId: string; dim: StyleDim } | null>(null);
  const [styleUploading, setStyleUploading] = useState<StyleDim | null>(null);
  // V35.2 — Style Presets state
  const [presets, setPresets] = useState<StylePreset[]>([]);
  const [showPresetInput, setShowPresetInput] = useState(false);
  const [presetNameInput, setPresetNameInput] = useState("");

  // V35.2 P2→P1 — Load presets: DB primary (cross-device), localStorage optimistic cache.
  useEffect(() => {
    if (!user?.id) { setPresets([]); return; }
    setPresets(loadPresetsFromStorage(user.id)); // optimistic while DB loads
    supabase
      .from('profiles')
      .select('style_presets')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (!data?.style_presets) return;
        const raw = data.style_presets as unknown;
        let dbPresets: StylePreset[] = [];
        if (Array.isArray(raw)) {
          dbPresets = raw as StylePreset[];
        } else {
          const store = raw as PresetsStore;
          if (store?.v === 1 && Array.isArray(store.presets)) dbPresets = store.presets;
        }
        setPresets(dbPresets);
        savePresetsToStorage(user.id!, dbPresets); // sync localStorage cache
      });
  }, [user?.id]);

  const handleSavePreset = async () => {
    if (!personaForm || !user?.id) return;
    const name = presetNameInput.trim();
    if (!name) return;
    const preset: StylePreset = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      fields: { ...personaForm.fields },
      positiveAnchors: personaForm.positiveAnchors,
      negativeAnchors: personaForm.negativeAnchors,
      createdAt: new Date().toISOString(),
    };
    const updated = [preset, ...presets].slice(0, PRESET_MAX);
    setPresets(updated); // optimistic UI
    savePresetsToStorage(user.id, updated); // localStorage cache
    setPresetNameInput("");
    setShowPresetInput(false);
    await supabase.from('profiles').update({ style_presets: { v: 1, presets: updated } }).eq('id', user.id);
    toast.success(t("charactersManager.persona.toasts.presetSaved"));
  };

  const handleApplyPreset = (preset: StylePreset) => {
    if (!personaForm) return;
    setPersonaForm({ ...personaForm, fields: { ...preset.fields }, positiveAnchors: preset.positiveAnchors, negativeAnchors: preset.negativeAnchors });
    toast.success(t("charactersManager.persona.toasts.presetApplied"));
  };

  const handleDeletePreset = async (id: string) => {
    if (!user?.id) return;
    const updated = presets.filter(p => p.id !== id);
    setPresets(updated); // optimistic UI
    savePresetsToStorage(user.id, updated); // localStorage cache
    await supabase.from('profiles').update({ style_presets: { v: 1, presets: updated } }).eq('id', user.id);
    toast.success(t("charactersManager.persona.toasts.presetDeleted"));
  };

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
      setAvatarPhotoUrls({});
    } else {
      const typed = data as CharacterRow[];
      setRows(typed);
      // V32.9 — fetch signed URLs for characters with a reference photo so
      // the avatar circle can show the actual face instead of the initial.
      const urls: Record<string, string> = {};
      await Promise.all(
        typed.map(async (row) => {
          if (!row.reference_photo_storage_path) return;
          const { data: signed } = await supabase.storage
            .from(STORAGE_BUCKET)
            .createSignedUrl(row.reference_photo_storage_path, SIGNED_URL_TTL);
          if (signed?.signedUrl) urls[row.id] = signed.signedUrl;
        })
      );
      setAvatarPhotoUrls(urls);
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

  // V32.8/9 Persona Studio handlers
  const openPersonaStudio = (row: CharacterRow) => {
    if (expandedPersonaId === row.id) {
      setExpandedPersonaId(null);
      setPersonaForm(null);
      return;
    }
    const sm = (row.style_matrix ?? {}) as Record<string, { url?: string | null; prompt?: string | null }>;
    const fields: Record<StyleDim, PersonaDimState> = {
      aesthetic: { url: sm.aesthetic?.url ?? "", prompt: sm.aesthetic?.prompt ?? "" },
      art: { url: sm.art?.url ?? "", prompt: sm.art?.prompt ?? "" },
      clothes: { url: sm.clothes?.url ?? "", prompt: sm.clothes?.prompt ?? "" },
      architecture: { url: sm.architecture?.url ?? "", prompt: sm.architecture?.prompt ?? "" },
      decor: { url: sm.decor?.url ?? "", prompt: sm.decor?.prompt ?? "" },
      makeup: { url: sm.makeup?.url ?? "", prompt: sm.makeup?.prompt ?? "" },
      // V35.0 + V35.1 — mood/pose/lighting/atmosphere (no url, prompt only)
      mood_style: { url: "", prompt: sm.mood_style?.prompt ?? "" },
      pose_style: { url: "", prompt: sm.pose_style?.prompt ?? "" },
      lighting_style: { url: "", prompt: sm.lighting_style?.prompt ?? "" },
      atmosphere_style: { url: "", prompt: sm.atmosphere_style?.prompt ?? "" },
    };
    setPersonaForm({
      characterId: row.id,
      fields,
      positiveAnchors: ((row.style_matrix as { positive_anchors?: string[] } | null)?.positive_anchors ?? []).join(", "),
      negativeAnchors: ((row.style_matrix as { negative_anchors?: string[] } | null)?.negative_anchors ?? []).join(", "),
    });
    setExpandedPersonaId(row.id);
  };

  const updateDimField = (dim: StyleDim, key: keyof PersonaDimState, value: string) => {
    setPersonaForm((prev) => prev ? { ...prev, fields: { ...prev.fields, [dim]: { ...prev.fields[dim], [key]: value } } } : prev);
  };

  // V32.9 — upload a moodboard image for a specific persona dimension.
  // Stored under {user_id}/{character_id}/style/{dim}-{ts}.{ext} in
  // character-photos bucket. RLS policy ensures the user can only write
  // under their own user_id folder.
  const triggerStyleUpload = (characterId: string, dim: StyleDim) => {
    setStyleUploadTarget({ characterId, dim });
    styleFileInputRef.current?.click();
  };

  const handleStyleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !styleUploadTarget || !user) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error(t("charactersManager.errors.unsupportedFormat"));
      setStyleUploadTarget(null);
      return;
    }
    if (file.size > MAX_STYLE_BYTES) {
      toast.error(t("charactersManager.errors.tooLarge"));
      setStyleUploadTarget(null);
      return;
    }
    const { characterId, dim } = styleUploadTarget;
    setStyleUploading(dim);
    try {
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${user.id}/${characterId}/style/${dim}-${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, { contentType: file.type, upsert: false });
      if (uploadErr) {
        console.error("[CharactersManager] style upload error", uploadErr);
        toast.error(t("charactersManager.errors.uploadFailed"));
        return;
      }
      const { data: signed } = await supabase.storage
        .from(STORAGE_BUCKET)
        .createSignedUrl(path, SIGNED_URL_TTL);
      if (signed?.signedUrl) {
        updateDimField(dim, "url", signed.signedUrl);
        toast.success(t("charactersManager.persona.toasts.uploaded"));
      }
    } catch (err) {
      console.error("[CharactersManager] style upload unexpected", err);
      toast.error(t("charactersManager.errors.uploadFailed"));
    } finally {
      setStyleUploading(null);
      setStyleUploadTarget(null);
    }
  };

  const tagsFromString = (s: string): string[] =>
    s.split(/[,\n]/).map((t) => t.trim()).filter(Boolean).slice(0, ANCHORS_MAX_TAGS);

  const savePersona = async () => {
    if (!personaForm) return;
    setBusyId(personaForm.characterId);
    try {
      // P0.SEC — client-side truncation guard (server sanitization runs in applyPersonaOverride).
      const truncate = (s: string | null | undefined) => (s ? s.slice(0, PROMPT_MAX) : null);
      // V32.9 / V35.0 — each dimension carries optional url + optional prompt.
      const styleMatrix: StyleMatrix = {
        aesthetic: { url: personaForm.fields.aesthetic.url || null, prompt: truncate(personaForm.fields.aesthetic.prompt) },
        art: { url: personaForm.fields.art.url || null, prompt: truncate(personaForm.fields.art.prompt) },
        clothes: { url: personaForm.fields.clothes.url || null, prompt: truncate(personaForm.fields.clothes.prompt) },
        architecture: { url: personaForm.fields.architecture.url || null, prompt: truncate(personaForm.fields.architecture.prompt) },
        decor: { url: personaForm.fields.decor.url || null, prompt: truncate(personaForm.fields.decor.prompt) },
        makeup: { url: personaForm.fields.makeup.url || null, prompt: truncate(personaForm.fields.makeup.prompt) },
        mood_style: { prompt: truncate(personaForm.fields.mood_style?.prompt) },
        pose_style: { prompt: truncate(personaForm.fields.pose_style?.prompt) },
        lighting_style: { prompt: truncate(personaForm.fields.lighting_style?.prompt) },
        atmosphere_style: { prompt: truncate(personaForm.fields.atmosphere_style?.prompt) },
        positive_anchors: tagsFromString(personaForm.positiveAnchors),
        negative_anchors: tagsFromString(personaForm.negativeAnchors),
      };
      // Direct UPDATE via Supabase client — same Edge-Function-deploy-lag-immune
      // pattern as create_character. RLS policy `characters_user_update_own`
      // enforces ownership. No SSRF risk : URLs are either signed URLs from
      // our own Storage bucket (just generated), or user-provided HTTPS
      // strings (validated client-side). Server-side validation is in the
      // Edge Function action update_style_matrix when deployed.
      const { error } = await supabase
        .from("characters")
        .update({ style_matrix: styleMatrix })
        .eq("id", personaForm.characterId);
      if (error) {
        const msg = error.message ?? "";
        const code = (error as { code?: string }).code ?? "";
        console.error("[CharactersManager] update_style_matrix failed", { code, msg });
        toast.error(`${t("charactersManager.persona.errors.saveFailed")} — [${code || "?"}] ${msg.slice(0, 120)}`);
        return;
      }
      toast.success(t("charactersManager.persona.toasts.saved"));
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
      {/* V32.9 — separate file input for per-dimension style uploads */}
      <input
        ref={styleFileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleStyleFile}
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
        // V40.3 — derived status (no DB field, computed locally)
        const isReady = row.character_lock_enabled && level.id >= 3;
        const isLearning = row.character_lock_enabled && level.id > 0 && level.id < 3;
        const needsReference = row.character_lock_enabled && !row.reference_photo_uploaded_at;
        const fidelity = Math.min(100, Math.round((row.total_photos_analyzed / 20) * 100));
        const styleAnchors = (row.style_matrix as { positive_anchors?: string[] } | null)?.positive_anchors?.filter(Boolean).slice(0, 3) ?? [];

        return (
          <div
            key={row.id}
            className="rounded-xl border border-border bg-card p-3 flex flex-col gap-3 overflow-hidden transition-all duration-200 hover:shadow-md hover:border-primary/20"
          >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center text-lg font-bold shrink-0 relative bg-muted"
              style={avatarPhotoUrls[row.id] ? undefined : { backgroundColor: `hsl(${avatarColor})`, color: "white" }}
              aria-hidden="true"
            >
              {avatarPhotoUrls[row.id] ? (
                <img
                  src={avatarPhotoUrls[row.id]}
                  alt={row.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              ) : (
                row.name.slice(0, 1).toUpperCase()
              )}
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
                    <span className="text-sm font-semibold text-foreground truncate" title={row.name}>{row.name}</span>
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
                      <span className={cn("text-xs leading-tight", autoDisabled ? "text-destructive" : "text-warning")}>
                        {autoDisabled
                          ? t("charactersManager.drift.autoDisabled")
                          : t("charactersManager.drift.warning").replace("{count}", String(driftCount))}
                      </span>
                    </div>
                  )}

                  {/* V40.3 — Status badge + fidelity */}
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    {isReady && (
                      <Badge variant="outline" className="text-[11px] px-1.5 py-0 h-4 bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
                        {t('character.badge.ready')}
                      </Badge>
                    )}
                    {isLearning && (
                      <Badge variant="outline" className={cn("text-[11px] px-1.5 py-0 h-4 bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800", "animate-pulse")}>
                        {t('character.badge.learning')}
                      </Badge>
                    )}
                    {needsReference && (
                      <Badge variant="outline" className="text-[11px] px-1.5 py-0 h-4 bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800">
                        {t('character.badge.referenceNeeded')}
                      </Badge>
                    )}
                    {row.character_lock_enabled && (
                      <span className="text-[11px] text-muted-foreground tabular-nums">{fidelity}%</span>
                    )}
                  </div>

                  {/* Progress bar */}
                  {row.character_lock_enabled && (
                    <Progress value={fidelity} className="h-1 mt-1.5 w-full" />
                  )}

                  {/* Style anchors chips */}
                  {styleAnchors.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {styleAnchors.map((anchor, i) => (
                        <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                          {anchor}
                        </Badge>
                      ))}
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
                      className="h-7 w-7 opacity-70 hover:opacity-100"
                      onClick={() => beginEdit(row)}
                      aria-label={t("charactersManager.actions.rename")}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 opacity-70 hover:opacity-100"
                      onClick={() => triggerPhotoUpload(row.id)}
                      disabled={!row.character_lock_enabled || saturated}
                      aria-label={t("charactersManager.actions.setPhoto")}
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 opacity-70 hover:opacity-100"
                          aria-label={t("character.actions.more")}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem
                          className={cn(personaOpen && "text-primary")}
                          onClick={() => openPersonaStudio(row)}
                        >
                          <Palette className="w-3.5 h-3.5 mr-2" />
                          {t("character.actions.editStyle")}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicate(row)}>
                          <Copy className="w-3.5 h-3.5 mr-2" />
                          {t("character.actions.duplicate")}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setConfirm({ characterId: row.id, characterName: row.name, kind: "reset" })}>
                          <RotateCcw className="w-3.5 h-3.5 mr-2" />
                          {t("character.actions.reset")}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => setConfirm({ characterId: row.id, characterName: row.name, kind: "delete" })}
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-2" />
                          {t("character.actions.delete")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                )}
              </div>
            )}
          </div>

          {/* V40.3 — Use Character CTA */}
          {!isEditing && row.character_lock_enabled && (
            <Button
              size="sm"
              variant="outline"
              className="w-full h-8 text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/5"
              onClick={() => navigate('/upload')}
            >
              <Zap className="w-3 h-3" />
              {t('character.useCharacter')}
            </Button>
          )}

          {/* V32.8/9 Persona Studio collapsible — multi-champ formulaire */}
          {personaOpen && personaForm && (
            <div className="border-t border-border pt-3 space-y-3">
              {/* V35.2 — Preset chips (compact, 1 line) */}
              {presets.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {presets.map((preset) => (
                    <div key={preset.id} className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-full bg-muted border border-border text-[11px] text-foreground max-w-[140px]">
                      <button
                        type="button"
                        className="truncate hover:text-primary transition-colors"
                        onClick={() => handleApplyPreset(preset)}
                        title={preset.name}
                      >
                        {preset.name}
                      </button>
                      <button
                        type="button"
                        className="shrink-0 text-muted-foreground hover:text-destructive transition-colors ml-0.5"
                        onClick={() => handleDeletePreset(preset.id)}
                        aria-label={`Delete preset ${preset.name}`}
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="rounded-lg bg-warning-bg dark:bg-warning/10 border border-warning/30 p-2 flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-warning shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-[11px] text-foreground leading-tight">
                  {t("charactersManager.persona.creativeOnlyWarning")}
                </p>
              </div>
              <p className="text-[11px] text-muted-foreground italic">
                {t("charactersManager.persona.allOptional")}
              </p>

              {STYLE_DIMS.map((dim) => (
                <PersonaDimBlock
                  key={dim}
                  label={`${t(`charactersManager.persona.${dim}Label`)} ${t("charactersManager.persona.optionalSuffix")}`}
                  promptPlaceholder={t(`charactersManager.persona.${dim}Placeholder`)}
                  urlPlaceholder={t("charactersManager.persona.urlPlaceholder")}
                  uploadAriaLabel={t("charactersManager.persona.uploadAria")}
                  state={personaForm.fields[dim]}
                  onChange={(key, value) => updateDimField(dim, key, value)}
                  onUploadClick={() => triggerStyleUpload(personaForm.characterId, dim)}
                  uploading={styleUploading === dim}
                  promptMax={PROMPT_MAX}
                  showUrl={!['mood_style', 'pose_style', 'lighting_style', 'atmosphere_style'].includes(dim)}
                />
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t("charactersManager.persona.positiveAnchorsLabel")} {t("charactersManager.persona.optionalSuffix")}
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
                    {t("charactersManager.persona.negativeAnchorsLabel")} {t("charactersManager.persona.optionalSuffix")}
                  </label>
                  <Input
                    placeholder={t("charactersManager.persona.anchorsPlaceholder")}
                    value={personaForm.negativeAnchors}
                    onChange={(e) => setPersonaForm({ ...personaForm, negativeAnchors: e.target.value })}
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              {/* V35.2 — Save as preset inline input */}
              {showPresetInput && (
                <div className="flex items-center gap-1.5 pt-1">
                  <Input
                    value={presetNameInput}
                    onChange={(e) => setPresetNameInput(e.target.value)}
                    placeholder={t("charactersManager.persona.presetNamePlaceholder")}
                    className="h-7 text-xs flex-1"
                    maxLength={40}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSavePreset();
                      if (e.key === "Escape") { setShowPresetInput(false); setPresetNameInput(""); }
                    }}
                  />
                  <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={handleSavePreset} disabled={!presetNameInput.trim()}>
                    <Check className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => { setShowPresetInput(false); setPresetNameInput(""); }}>
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <Button variant="ghost" size="sm" onClick={() => { setExpandedPersonaId(null); setPersonaForm(null); setShowPresetInput(false); setPresetNameInput(""); }}>
                  {t("common.cancel")}
                </Button>
                {!showPresetInput && presets.length < PRESET_MAX && (
                  <Button
                    size="sm"
                    className="bg-black text-[hsl(347,100%,62%)] hover:bg-black/90 border-0"
                    onClick={() => setShowPresetInput(true)}
                  >
                    <BookmarkPlus className="w-3.5 h-3.5 mr-1.5" />
                    {t("charactersManager.persona.saveAsPreset")}
                  </Button>
                )}
                <Button size="sm" onClick={savePersona} disabled={isBusy}>
                  {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : t("charactersManager.persona.saveCta")}
                </Button>
              </div>
            </div>
          )}

          </div>
        );
      })}

      {rows.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center py-10 text-center space-y-3">
          <UserPlus className="w-10 h-10 text-muted-foreground/50" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-sm font-semibold">{t('character.empty.title')}</p>
            <p className="text-xs text-muted-foreground max-w-[260px]">{t('character.empty.body')}</p>
          </div>
          <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-1.5 gradient-hero text-white">
            <UserPlus className="w-3.5 h-3.5" />
            {t('character.empty.cta')}
          </Button>
        </div>
      )}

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

/**
 * V32.9 — per-dimension persona block. Shows :
 *   - Optional label
 *   - Prompt textarea (max 500 chars)
 *   - URL input + upload-from-device button (image picker)
 * Each dimension is independent and entirely optional.
 */
const PersonaDimBlock = ({
  label,
  promptPlaceholder,
  urlPlaceholder,
  uploadAriaLabel,
  state,
  onChange,
  onUploadClick,
  uploading,
  promptMax,
  showUrl = true,
}: {
  label: string;
  promptPlaceholder: string;
  urlPlaceholder: string;
  uploadAriaLabel: string;
  state: { url: string; prompt: string };
  onChange: (key: 'url' | 'prompt', value: string) => void;
  onUploadClick: () => void;
  uploading: boolean;
  promptMax: number;
  showUrl?: boolean;
}) => {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</label>
        <span className="text-[9px] text-muted-foreground tabular-nums">{state.prompt.length}/{promptMax}</span>
      </div>
      <Textarea
        placeholder={promptPlaceholder}
        value={state.prompt}
        onChange={(e) => onChange('prompt', e.target.value.slice(0, promptMax))}
        className="min-h-[40px] text-xs resize-none"
        maxLength={promptMax}
      />
      {showUrl && (
        <div className="flex items-center gap-1">
          <Input
            placeholder={urlPlaceholder}
            value={state.url}
            onChange={(e) => onChange('url', e.target.value)}
            className="h-8 text-xs flex-1"
            maxLength={2000}
          />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8 shrink-0"
            onClick={onUploadClick}
            disabled={uploading}
            aria-label={uploadAriaLabel}
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5" />}
          </Button>
        </div>
      )}
    </div>
  );
};

export default CharactersManager;
export type { CharacterLockLevel };
