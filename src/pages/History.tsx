import { useEffect, useState, forwardRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import CreditsCounter from "@/components/CreditsCounter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Star, Loader2, RefreshCw, ChevronDown, ChevronUp, ArrowLeft, Search, X, Trash2, ImageOff, Download, BarChart3, AlertCircle, XCircle, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useBackendStatus } from "@/hooks/useBackendStatus";
import { getPendingHistory, clearPendingByIds, cleanupOldPending, removeDuplicates } from "@/lib/pendingQueue";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { sanitizeAiText } from "@/lib/utils";
import { SCORE_COLOR_THRESHOLDS } from "@/lib/scoringConstants";
import { t_quantum } from "@/lib/translations";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { SplitSquareHorizontal } from "lucide-react";
import { useImageNaturalRatio } from "@/hooks/useImageNaturalRatio";

export const historyQueryKey = (userId?: string) => ['history', userId] as const;

const HISTORY_SELECT = "id, created_at, image_url, category, sub_category, score_original, final_score, explanation, advice, chosen_improved_url, quantum_scores, all_generated_images, improved_images, processing_status, source_mode, render_mode";

// Frame shaped from the BEFORE image's ratio — beforeSrc is a permanent Supabase
// Storage URL (never expires). afterSrc can be a temporary provider URL that
// expires and would cause null → square fallback → portrait mismatch.
// forwardRef + prop spread so it can be a Radix DialogTrigger asChild target.
const PairPreviewFrame = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { afterSrc: string; beforeSrc?: string }>(
  ({ afterSrc, beforeSrc, style, children, ...rest }, ref) => {
    const ratio = useImageNaturalRatio(beforeSrc ?? afterSrc);
    return (
      <div ref={ref} {...rest} style={{ ...style, aspectRatio: ratio ?? 1 }}>
        {children}
      </div>
    );
  }
);
PairPreviewFrame.displayName = "PairPreviewFrame";

// After half of the split thumbnail: error state is right-anchored so it stays
// visible inside the clipPath: inset(0 0 0 50%) that hides the left half.
const SplitAfterImage = ({ src }: { src: string }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return (
    <div className="w-full h-full bg-muted/40 flex items-center justify-end pr-2">
      <ImageOff className="w-4 h-4 text-muted-foreground/50" />
    </div>
  );
  return (
    <img
      src={src}
      alt="After"
      className="w-full h-full object-cover"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
};

const HistoryImage = ({ src, alt, className, onClick }: { src: string; alt: string; className?: string; onClick?: () => void }) => {
  const [failed, setFailed] = useState(false);
  const { t } = useLanguage();
  if (failed) return (
    <div className={`flex items-center justify-center bg-muted rounded-lg ${className ?? ''}`}>
      <div className="text-center p-4">
        <ImageOff className="w-8 h-8 text-muted-foreground mx-auto mb-1" />
        <span className="text-xs text-muted-foreground">{t('history.imageUnavailable')}</span>
      </div>
    </div>
  );
  return <img src={src} alt={alt} className={className} loading="lazy" decoding="async" onError={() => setFailed(true)} onClick={onClick} />;
};

const HistoryStatusBadge = ({ status, onRetry }: { status?: string | null; onRetry?: () => void }) => {
  const { t } = useLanguage();
  if (status === 'processing') return (
    <Badge className="gap-1 history-badge-processing bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700">
      <Loader2 className="h-3 w-3 animate-spin" />
      <span className="text-[10px] leading-none">{t('history.statusProcessing')}</span>
    </Badge>
  );
  if (status === 'failed') return (
    <div className="flex items-center gap-1.5">
      <Badge variant="destructive" className="gap-1">
        <XCircle className="h-3 w-3" />
        <span className="text-[10px] leading-none">{t('history.statusFailed')}</span>
      </Badge>
      {onRetry && (
        <button onClick={onRetry} className="text-[10px] text-muted-foreground hover:text-foreground underline underline-offset-2">
          {t('history.retryFailed')}
        </button>
      )}
    </div>
  );
  return null;
};

interface QuantumVariant {
  index: number;
  final_score: number;
  identity: { score: number; subScores: Record<string, number> };
  theme: { score: number; subScores: Record<string, number> };
  aesthetics: { score: number; subScores: Record<string, number> };
  technical: { score: number; subScores: Record<string, number> };
  isQuantum?: boolean;
}

interface HistoryItem {
  id: string;
  created_at: string;
  image_url: string;
  category: string;
  sub_category: string;
  score_original: number;
  final_score: number | null;
  explanation: string;
  advice: string;
  chosen_improved_url: string | null;
  all_generated_images?: { url: string; variant_index?: number }[];
  improved_images?: string[];
  quantum_scores?: { variants: QuantumVariant[] } | null;
  processing_status?: string | null;
  source_mode?: string | null;
  render_mode?: string | null;
}

const History = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { backendUp } = useBackendStatus();
  const { t, language } = useLanguage();
  const queryClient = useQueryClient();
  const [pendingHistory, setPendingHistory] = useState<Record<string, unknown>[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  // P2-9: Search + sort
  const [searchQuery, setSearchQuery] = useState('');
  type SortKey = 'date_desc' | 'date_asc' | 'score_desc' | 'score_asc';
  const [sortKey, setSortKey] = useState<SortKey>('date_desc');

  // P1-6: Load More pagination — cursor-based, appends to first page
  const PAGE_SIZE = 50;
  const [extraHistory, setExtraHistory] = useState<HistoryItem[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const localeMap: Record<string, string> = { fr: 'fr-FR', de: 'de-DE', es: 'es-ES', it: 'it-IT', pt: 'pt-PT' };
  const dateLocale = localeMap[language] ?? 'en-US';

  // React Query: cache intelligent — chargement instantané au retour sur la page
  const { data: history = [], isLoading, isError, error, refetch } = useQuery<HistoryItem[]>({
    queryKey: ['history', user?.id],
    enabled: !!user,
    staleTime: 30_000,
    refetchOnMount: 'always',
    retry: (failureCount, error) => {
      const code = (error as { code?: string })?.code ?? '';
      const status = (error as { status?: number })?.status ?? 0;
      const msg = (error as Error)?.message?.toLowerCase() ?? '';
      if (code === '42703') return false;        // undefined_column — schema contract broken
      if (String(code).startsWith('PGRST')) return false; // any PostgREST schema error
      if (status === 400) return false;
      if (status === 401 || status === 403) return false;
      if (msg.includes('jwt') || msg.includes('unauthorized')) return false;
      return failureCount < 1;
    },
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 3000),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("history")
        .select(HISTORY_SELECT)
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(PAGE_SIZE);
      if (error) throw error;
      const items = data || [];
      setHasMore(items.length === PAGE_SIZE);
      setExtraHistory([]); // reset extras on fresh load
      return items;
    },
  });

  const allHistory = [...history, ...extraHistory];

  // P2-9: filter + sort (client-side on loaded data)
  const filteredHistory = allHistory
    .filter(item => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        (item.category || '').toLowerCase().includes(q) ||
        (item.sub_category || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      switch (sortKey) {
        case 'date_asc':  return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'score_desc': return (b.final_score ?? b.score_original ?? 0) - (a.final_score ?? a.score_original ?? 0);
        case 'score_asc':  return (a.final_score ?? a.score_original ?? 0) - (b.final_score ?? b.score_original ?? 0);
        default:           return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

  const loadMore = async () => {
    const cursor = allHistory[allHistory.length - 1]?.created_at;
    if (!cursor || !user || loadingMore) return;
    setLoadingMore(true);
    try {
      const { data, error } = await supabase
        .from("history")
        .select(HISTORY_SELECT)
        .eq("user_id", user.id)
        .lt("created_at", cursor)
        .order("created_at", { ascending: false })
        .limit(PAGE_SIZE);
      if (error) throw error;
      const newItems = (data || []) as HistoryItem[];
      setExtraHistory(prev => [...prev, ...newItems]);
      setHasMore(newItems.length === PAGE_SIZE);
    } catch (e) {
      console.error('[History] loadMore error:', e);
    } finally {
      setLoadingMore(false);
    }
  };

  // Pending queue init + auto-sync
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      toast.error(t('upload.errors.signInRequired'));
      navigate("/auth");
      return;
    }

    cleanupOldPending(7);
    const pending = getPendingHistory();

    if (history.length > 0) {
      const dbImageUrls = history.map(item => item.image_url);
      removeDuplicates(dbImageUrls);
    }

    const cleanedPending = getPendingHistory();
    setPendingHistory(cleanedPending);

    if (cleanedPending.length > 0 && backendUp) {
      syncPending();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, history.length]);

  useEffect(() => {
    if (!isError || !import.meta.env.DEV) return;
    const err = error as Record<string, unknown> | null;
    console.group('[HISTORY QUERY ERROR]');
    console.log('code:', err?.code);
    console.log('status:', err?.status);
    console.log('message:', err?.message);
    console.log('details:', err?.details);
    console.log('hint:', err?.hint);
    console.groupEnd();
  }, [isError, error]);

  const syncPending = async () => {
    if (!backendUp || !user || pendingHistory.length === 0) {
      toast.error(t('history.cannotSyncNow'));
      return;
    }

    setSyncing(true);
    try {
      const toSync = pendingHistory.map(item => ({
        user_id: user.id,
        image_url: item.imageUrl,
        category: item.category,
        sub_category: item.subCategory,
        score_original: item.score,
        explanation: item.explanation,
        advice: item.advice,
        derivatives: item.derivatives,
      }));

      const { error } = await supabase.from('history').insert(toSync);
      if (error) throw error;

      clearPendingByIds(pendingHistory.map(p => p.id));
      setPendingHistory([]);
      toast.success(t('history.syncSuccess'));
      queryClient.invalidateQueries({ queryKey: ['history', user?.id] });
    } catch (error) {
      console.error("Sync error:", error);
      toast.error(t('history.syncError'));
    } finally {
      setSyncing(false);
    }
  };

  const loadVariants = async (historyId: string) => {
    try {
      const { data, error } = await supabase
        .from('history')
        .select('all_generated_images, improved_images')
        .eq('id', historyId)
        .single();

      if (error) throw error;
      
      // Update the history item with the variants — patch React Query cache + extraHistory
      const patcher = (item: HistoryItem) =>
        item.id === historyId
          ? { ...item, all_generated_images: data.all_generated_images, improved_images: data.improved_images }
          : item;
      queryClient.setQueryData<HistoryItem[]>(['history', user?.id], prev => (prev ?? []).map(patcher));
      setExtraHistory(prev => prev.map(patcher));
    } catch (error) {
      console.error("Error loading variants:", error);
      toast.error(t('history.cannotLoadVariants'));
    }
  };

  const selectVariant = async (historyId: string, variantUrl: string) => {
    try {
      const { error } = await supabase
        .from('history')
        .update({ chosen_improved_url: variantUrl })
        .eq('id', historyId)
        .eq('user_id', user!.id);

      if (error) throw error;

      toast.success(t('history.variantSelected'));
      navigate(`/before-after?id=${historyId}`);
    } catch (error) {
      console.error("Error selecting variant:", error);
      toast.error(t('history.cannotSelectVariant'));
    }
  };

  const deleteItem = async (historyId: string) => {
    try {
      const { error } = await supabase
        .from('history')
        .delete()
        .eq('id', historyId)
        .eq('user_id', user!.id);
      if (error) throw error;
      const remove = (items: HistoryItem[]) => items.filter(i => i.id !== historyId);
      queryClient.setQueryData<HistoryItem[]>(['history', user?.id], prev => remove(prev ?? []));
      setExtraHistory(prev => remove(prev));
      setDeleteConfirmId(null);
      toast.success(t('history.deleteSuccess'));
    } catch (e) {
      console.error('[History] delete error:', e);
      toast.error(t('history.deleteError'));
    }
  };

  const getRelativeTime = (iso: string) => {
    const diffMs = Date.now() - new Date(iso).getTime();
    const diffH = Math.floor(diffMs / 3_600_000);
    const diffD = Math.floor(diffMs / 86_400_000);
    if (diffH < 1) return t('history.timeJustNow');
    if (diffH < 24) return `${diffH}${t('history.timeHoursAgo')}`;
    if (diffD === 1) return t('history.timeYesterday');
    return `${diffD}${t('history.timeDaysAgo')}`;
  };

  const handleDownload = (url: string, filename: string) => {
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      toast.error(t('history.downloadFailed'));
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-dvh pb-20">
        <div className="container py-8 space-y-6">
          <Skeleton className="h-9 w-48 rounded-xl" />
          <Skeleton className="h-9 w-full rounded-lg" />
          {[1, 2, 3].map(i => (
            <Card key={i} className="p-6">
              <div className="flex flex-col md:flex-row gap-6">
                <Skeleton className="md:w-1/3 h-48 rounded-lg" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }
  if (isError) return (
    <div className="min-h-dvh pb-20 container py-8">
      <Card className="p-12 text-center">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">{t('history.errorTitle')}</h3>
        <p className="text-muted-foreground text-sm mb-4">{t('history.errorBody')}</p>
        <Button onClick={() => refetch()}>{t('history.retry')}</Button>
      </Card>
    </div>
  );

  return (
    <div className="min-h-dvh pb-20 lg:pb-8 animate-fade-in lg:pl-16">
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" aria-label="Go back" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Logo />
          </div>
          <CreditsCounter />
        </div>
      </header>
      
      <main className="container py-8">
        <h1 className="text-3xl font-heading font-bold tracking-tight mb-4">{t('history.title')}</h1>

        {/* P2-9: Search + sort controls */}
        <div className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t('history.searchPlaceholder')}
              className="pl-9 pr-8 h-9 text-sm"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <select
            value={sortKey}
            onChange={e => setSortKey(e.target.value as SortKey)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground"
          >
            <option value="date_desc">{t('history.sortNewest')}</option>
            <option value="date_asc">{t('history.sortOldest')}</option>
            <option value="score_desc">{t('history.sortBestScore')}</option>
            <option value="score_asc">{t('history.sortLowestScore')}</option>
          </select>
        </div>

        {pendingHistory.length > 0 && (
          <Card className="mb-6 p-4 border-orange-500/50 bg-orange-50/50 dark:bg-orange-950/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">
                  {pendingHistory.length} {t('history.pendingSync')}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t('history.pendingDescription')}
                </p>
              </div>
              <Button
                onClick={syncPending}
                disabled={!backendUp || syncing}
                size="sm"
                variant="outline"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
                {t('history.synchronize')}
              </Button>
            </div>
          </Card>
        )}
        
        {filteredHistory.length === 0 && pendingHistory.length === 0 ? (
          <Card className="p-12 text-center">
            {searchQuery.trim() ? (
              <>
                <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {t('history.searchNoResults')}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {`${t('history.searchNoResultsFor')} "${searchQuery}".`}
                </p>
              </>
            ) : (
              <>
                <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">{t('history.empty')}</h3>
                <p className="text-muted-foreground">{t('history.emptyDescription')}</p>
              </>
            )}
          </Card>
        ) : (
          <div className="grid gap-6">
            {pendingHistory.map((item) => (
              <Card key={item.id} className="p-6 border-orange-500/50">
                <Badge variant="outline" className="mb-4 bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-200">
                  {t('history.toSync')}
                </Badge>
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="md:w-1/3">
                    <p className="text-sm text-muted-foreground mb-2">{t('beforeAfter.before')}</p>
                    <HistoryImage
                      src={item.imageUrl as string}
                      alt="Original"
                      className="w-full rounded-lg border-2 border-border"
                    />
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold">{item.category}</h3>
                        <p className="text-sm text-muted-foreground">{item.subCategory}</p>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full">
                        <Star className="w-4 h-4 text-primary fill-primary" />
                        <span className="font-bold text-primary">{item.score}/10</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-semibold mb-1">{t('upload.result.explanation')}</h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-line">{sanitizeAiText(item.explanation)}</p>
                      </div>
                      {item.advice && (
                        <div>
                          <h4 className="font-semibold mb-1">{item.render_mode === 'creative' ? t('history.creativeVisionApplied') : t('history.whatWasRetouched')}</h4>
                          <p className="text-sm text-muted-foreground whitespace-pre-line">{sanitizeAiText(item.advice)}</p>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(item.timestamp).toLocaleDateString(dateLocale, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
            
            {filteredHistory.map((item) => {
              const variants = item.all_generated_images || item.improved_images || [];
              const hasVariants = Array.isArray(variants) && variants.length > 0;
              const isOpen = expandedItems[item.id] || false;

              return (
                <Card key={item.id} className="p-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="md:w-1/3">
                      {item.render_mode === 'faithful' && item.chosen_improved_url ? (
                        /* Pro Retouch — mini 50/50 static preview, click → full slider dialog */
                        <BeforeAfterSlider
                          beforeSrc={item.image_url}
                          afterSrc={item.chosen_improved_url}
                          trigger={
                            <PairPreviewFrame afterSrc={item.chosen_improved_url} beforeSrc={item.image_url} className="relative w-full cursor-pointer rounded-lg overflow-hidden group">
                              {/* Before — left half */}
                              <div className="absolute inset-0 overflow-hidden" style={{ clipPath: 'inset(0 50% 0 0)' }}>
                                <HistoryImage
                                  src={item.image_url}
                                  alt="Before"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              {/* After — right half — SplitAfterImage anchors error to right edge */}
                              <div className="absolute inset-0 overflow-hidden" style={{ clipPath: 'inset(0 0 0 50%)' }}>
                                <SplitAfterImage src={item.chosen_improved_url} />
                              </div>
                              {/* Divider */}
                              <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white z-10" />
                              {/* Handle */}
                              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 bg-white rounded-full shadow-lg z-20 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <SplitSquareHorizontal className="w-4 h-4 text-gray-600" />
                              </div>
                              {/* Scores */}
                              <div className="absolute bottom-1 left-1 bg-background/90 backdrop-blur-sm px-2 py-0.5 rounded-full shadow-sm z-10">
                                <span className="text-xs font-bold tabular-nums">{item.score_original}/10</span>
                              </div>
                              {item.final_score && (
                                <div className="absolute bottom-1 right-1 bg-primary/90 backdrop-blur-sm px-2 py-0.5 rounded-full shadow-sm z-10">
                                  <span className="text-xs font-bold text-white tabular-nums">{item.final_score}/10</span>
                                </div>
                              )}
                              {/* Labels */}
                              <div className="absolute top-1.5 left-2 text-[10px] font-medium text-white bg-black/50 px-1.5 py-0.5 rounded z-10">
                                {t('beforeAfter.before')}
                              </div>
                              <div className="absolute top-1.5 right-2 text-[10px] font-medium text-white bg-primary/80 px-1.5 py-0.5 rounded z-10">
                                {t('beforeAfter.after')}
                              </div>
                            </PairPreviewFrame>
                          }
                        />
                      ) : (
                        /* Magic Transform + other modes — 2-column grid (before + after) */
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground text-center">{t('beforeAfter.before')}</p>
                            <div className="relative aspect-square w-full">
                              {item.source_mode === 'character' ? (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-muted/30 rounded-lg border-2 border-border gap-1">
                                  <Sparkles className="w-6 h-6 text-muted-foreground/60" />
                                  <span className="text-[10px] text-muted-foreground text-center px-1">{t('history.characterMode')}</span>
                                </div>
                              ) : (
                                <HistoryImage
                                  src={item.image_url}
                                  alt="Original"
                                  className="w-full h-full object-cover rounded-lg border-2 border-border"
                                />
                              )}
                              <div className="absolute bottom-1 left-1 bg-background/90 backdrop-blur-sm px-2 py-0.5 rounded-full shadow-sm">
                                <span className="text-xs font-bold tabular-nums">{item.score_original}/10</span>
                              </div>
                            </div>
                          </div>

                          {item.chosen_improved_url ? (
                            <div className="space-y-1">
                              <p className="text-xs text-primary font-medium text-center">{t('beforeAfter.after')}</p>
                              <div className="relative aspect-square w-full">
                                <HistoryImage
                                  src={item.chosen_improved_url}
                                  alt="Enhanced"
                                  className="w-full h-full object-cover rounded-lg border-2 border-primary shadow-coral cursor-pointer hover:opacity-90 transition-opacity"
                                  onClick={() => navigate(`/before-after?id=${item.id}`)}
                                />
                                {item.final_score && (
                                  <div className="absolute bottom-1 left-1 bg-primary/90 backdrop-blur-sm px-2 py-0.5 rounded-full shadow-sm">
                                    <span className="text-xs font-bold text-white tabular-nums">{item.final_score}/10</span>
                                  </div>
                                )}
                                {item.final_score && item.final_score > item.score_original && (
                                  <div className="absolute bottom-1 right-1 bg-green-500/90 backdrop-blur-sm px-2 py-0.5 rounded-full shadow-sm">
                                    <span className="text-xs font-bold text-white tabular-nums">+{((item.final_score ?? 0) - (item.score_original ?? 0)).toFixed(1)}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : item.processing_status !== 'processing' && item.processing_status !== 'failed' ? (
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground text-center">{t('beforeAfter.after')}</p>
                              <div className="relative aspect-square w-full flex items-center justify-center bg-muted/20 rounded-lg border-2 border-dashed border-border">
                                <ImageOff className="w-6 h-6 text-muted-foreground/40" />
                              </div>
                            </div>
                          ) : null}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xl font-bold">{item.category}</h3>
                          <p className="text-sm text-muted-foreground">{item.sub_category}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <HistoryStatusBadge
                            status={item.processing_status}
                            onRetry={() => navigate('/upload', { state: { retryImageUrl: item.image_url } })}
                          />
                          {item.quantum_scores?.variants?.length ? (
                            <Badge variant="secondary" className="gap-1 text-[10px]">
                              <Sparkles className="h-3 w-3" />
                              {t('history.quantumAvailable')}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-muted-foreground text-[10px]">
                              {t('history.quantumUnavailableShort')}
                            </Badge>
                          )}
                          <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full">
                            <Star className="w-4 h-4 text-primary fill-primary" />
                            <span className="font-bold text-primary">{item.final_score || item.score_original}/10</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <h4 className="font-semibold mb-1">{t('upload.result.explanation')}</h4>
                          <p className="text-sm text-muted-foreground whitespace-pre-line">{sanitizeAiText(item.explanation)}</p>
                        </div>

                        {item.advice && (
                          <div>
                            <h4 className="font-semibold mb-1">{item.render_mode === 'creative' ? t('history.creativeVisionApplied') : t('history.whatWasRetouched')}</h4>
                            <p className="text-sm text-muted-foreground whitespace-pre-line">{sanitizeAiText(item.advice)}</p>
                          </div>
                        )}
                      </div>

                      {/* 🔬 v17: Full 16-criteria quantum display from DB */}
                      {item.quantum_scores?.variants && item.quantum_scores.variants.length > 0 && (() => {
                        const best = item.quantum_scores!.variants.reduce((a, b) => a.final_score > b.final_score ? a : b);
                        const cats = [
                          { key: 'identity', label: '👤 ' + t('variant.identity'), data: best.identity },
                          { key: 'theme', label: '🎨 ' + t('variant.theme'), data: best.theme },
                          { key: 'aesthetics', label: '✨ ' + t('variant.aesthetics'), data: best.aesthetics },
                          { key: 'technical', label: '⚙️ ' + t('variant.technical'), data: best.technical },
                        ];
                        const scoreColorClass = (s: number) =>
                          s >= SCORE_COLOR_THRESHOLDS.green ? 'text-green-500' : s >= SCORE_COLOR_THRESHOLDS.amber ? 'text-amber-500' : 'text-red-500';
                        const barColorClass = (s: number) =>
                          s >= SCORE_COLOR_THRESHOLDS.green ? 'bg-green-500' : s >= SCORE_COLOR_THRESHOLDS.amber ? 'bg-amber-500' : 'bg-red-500';
                        return (
                          <div className="space-y-3 p-3 rounded-lg bg-muted/30">
                            <div className="text-xs font-semibold text-primary">
                              ✦ {t('history.quantumTitle')} — {best.final_score.toFixed(1)}/10
                            </div>
                            {cats.map(({ key, label, data }) => (
                              <div key={key} className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-medium">{label}</span>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs text-muted-foreground tabular-nums">~{item.score_original?.toFixed(1)}</span>
                                    <span className="text-xs text-muted-foreground">→</span>
                                    <span className={`text-xs font-bold tabular-nums ${scoreColorClass(data.score)}`}>
                                      {data.score.toFixed(1)}
                                    </span>
                                    {item.score_original != null && (
                                      <span className={`text-xs font-bold tabular-nums ${data.score > item.score_original ? 'text-blue-500' : data.score < item.score_original ? 'text-red-500' : 'text-muted-foreground'}`}>
                                        ({data.score > item.score_original ? '+' : ''}{(data.score - item.score_original).toFixed(1)})
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="relative h-1.5 bg-muted/40 rounded-full overflow-hidden">
                                  {item.score_original != null && data.score >= item.score_original ? (
                                    <>
                                      <div
                                        className={`absolute h-full ${barColorClass(data.score)} rounded-full`}
                                        style={{ width: `${(item.score_original / 10) * 100}%` }}
                                      />
                                      <div
                                        className="absolute h-full bg-blue-500 rounded-r-full"
                                        style={{ left: `${(item.score_original / 10) * 100}%`, width: `${((data.score - item.score_original) / 10) * 100}%` }}
                                      />
                                    </>
                                  ) : (
                                    <div
                                      className={`h-full rounded-full ${barColorClass(data.score)}`}
                                      style={{ width: `${(data.score / 10) * 100}%` }}
                                    />
                                  )}
                                </div>
                                {/* v17: Sub-scores per category */}
                                {data.subScores && (
                                  <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 pl-2">
                                    {Object.entries(data.subScores).map(([subKey, subVal]) => (
                                      <div key={subKey} className="flex items-center justify-between gap-1">
                                        <span className="text-xs text-muted-foreground truncate">
                                          {t_quantum(subKey, language)}
                                        </span>
                                        <span className={`text-xs font-mono font-bold ${scoreColorClass(subVal as number)}`}>
                                          {(subVal as number).toFixed(1)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        );
                      })()}

                      {!item.quantum_scores?.variants?.length && (
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/20 text-xs text-muted-foreground">
                          <BarChart3 className="w-4 h-4 shrink-0" />
                          <span>{t('history.quantumUnavailable')}</span>
                        </div>
                      )}

                      {hasVariants && (
                        <Collapsible
                          open={isOpen} 
                          onOpenChange={(open) => {
                            setExpandedItems(prev => ({ ...prev, [item.id]: open }));
                            if (open && !item.all_generated_images && !item.improved_images) {
                              loadVariants(item.id);
                            }
                          }}
                        >
                          <CollapsibleTrigger asChild>
                            <Button variant="outline" className="w-full">
                              {isOpen ? <ChevronUp className="w-4 h-4 mr-2" /> : <ChevronDown className="w-4 h-4 mr-2" />}
                              {isOpen ? t('history.hide') : t('history.view')} {t('history.variants')} {variants.length > 0 && `(${variants.length})`}
                            </Button>
                          </CollapsibleTrigger>
                          <CollapsibleContent className="mt-4">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                              {variants.map((variant: { url?: string; score?: number } | string, idx: number) => {
                                const variantUrl = typeof variant === 'string' ? variant : variant?.url || '';
                                return (
                                  <div 
                                    key={idx}
                                    className="relative aspect-square cursor-pointer group"
                                    onClick={() => selectVariant(item.id, variantUrl)}
                                  >
                                    <HistoryImage
                                      src={variantUrl}
                                      alt={`${t('history.select')} ${idx + 1}`}
                                      className="w-full h-full object-cover rounded-lg border-2 border-border group-hover:border-primary transition-all"
                                    />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all rounded-lg flex items-center justify-center">
                                      <span className="text-white opacity-0 group-hover:opacity-100 font-semibold">
                                        {t('history.select')}
                                      </span>
                                    </div>
                                    {typeof variant !== 'string' && variant?.score && (
                                      <div className="absolute top-2 right-2 bg-primary/90 px-2 py-1 rounded-full text-xs font-bold text-white">
                                        {variant.score}/10
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      )}

                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <p className="text-xs text-muted-foreground" title={new Date(item.created_at).toLocaleString(dateLocale)}>
                          {getRelativeTime(item.created_at)}
                        </p>
                        <div className="flex items-center gap-1">
                          {item.chosen_improved_url && (
                            <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground" onClick={() => handleDownload(item.chosen_improved_url!, `glow-up-${item.id}.jpg`)}>
                              <Download className="w-3 h-3 mr-1" />
                              {t('history.download')}
                            </Button>
                          )}
                          {deleteConfirmId === item.id ? (
                            <div className="flex gap-2">
                              <Button size="sm" variant="destructive" className="h-7 text-xs" onClick={() => deleteItem(item.id)}>
                                {t('history.deleteConfirm')}
                              </Button>
                              <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setDeleteConfirmId(null)}>
                                {t('history.deleteCancel')}
                              </Button>
                            </div>
                          ) : (
                            <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => setDeleteConfirmId(item.id)}>
                              <Trash2 className="w-3 h-3 mr-1" />
                              {t('history.delete')}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}

            {/* P1-6: Load More — cursor-based pagination beyond 50 items */}
            {hasMore && (
              <div className="flex justify-center pt-4 pb-2">
                <Button
                  variant="outline"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="min-w-[160px]"
                >
                  {loadingMore ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{t('history.loading')}</>
                  ) : (
                    <>{t('history.loadMore')}</>
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </main>

      <MobileNav />
    </div>
  );
};

export default History;
