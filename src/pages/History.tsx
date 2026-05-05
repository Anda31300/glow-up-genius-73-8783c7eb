import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import CreditsCounter from "@/components/CreditsCounter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Star, Loader2, RefreshCw, ChevronDown, ChevronUp, ArrowLeft, Search, SortAsc, SortDesc, X } from "lucide-react";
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

  // React Query: cache intelligent — chargement instantané au retour sur la page
  const { data: history = [], isLoading } = useQuery<HistoryItem[]>({
    queryKey: ['history', user?.id],
    enabled: !!user,
    staleTime: 30_000, // 30s before refetch
    queryFn: async () => {
      const { data, error } = await supabase
        .from("history")
        .select("id, created_at, image_url, category, sub_category, score_original, final_score, explanation, advice, chosen_improved_url, quantum_scores")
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
        .select("id, created_at, image_url, category, sub_category, score_original, final_score, explanation, advice, chosen_improved_url, quantum_scores")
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
        .eq('id', historyId);

      if (error) throw error;
      
      toast.success(t('history.variantSelected'));
      navigate(`/before-after?id=${historyId}`);
    } catch (error) {
      console.error("Error selecting variant:", error);
      toast.error(t('history.cannotSelectVariant'));
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  return (
    <div className="min-h-dvh pb-20 animate-fade-in">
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
              placeholder={language === 'fr' ? 'Chercher par catégorie…' : 'Search by category…'}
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
            <option value="date_desc">{language === 'fr' ? 'Plus récent' : 'Newest first'}</option>
            <option value="date_asc">{language === 'fr' ? 'Plus ancien' : 'Oldest first'}</option>
            <option value="score_desc">{language === 'fr' ? 'Meilleur score' : 'Best score'}</option>
            <option value="score_asc">{language === 'fr' ? 'Score le plus bas' : 'Lowest score'}</option>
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
                  {language === 'fr' ? 'Aucun résultat' : 'No results'}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {language === 'fr'
                    ? `Aucune session trouvée pour "${searchQuery}".`
                    : `No sessions found for "${searchQuery}".`}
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
                    <img
                      src={item.imageUrl}
                      alt="Original"
                      loading="lazy"
                      decoding="async"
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
                          <h4 className="font-semibold mb-1">{t('upload.result.tips')}</h4>
                          <p className="text-sm text-muted-foreground whitespace-pre-line">{sanitizeAiText(item.advice)}</p>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(item.timestamp).toLocaleDateString('fr-FR', {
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
                    <div className="md:w-1/3 space-y-4">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">{t('beforeAfter.before')}</p>
                        <div className="relative">
                          <img
                            src={item.image_url}
                            alt="Original"
                            loading="lazy"
                            decoding="async"
                            className="w-full rounded-lg border-2 border-border"
                          />
                          <div className="absolute top-4 left-4 bg-background/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                            <span className="text-xl font-bold">{item.score_original}/10</span>
                          </div>
                        </div>
                      </div>
                      
                      {item.chosen_improved_url && (
                        <div className="space-y-2">
                          <p className="text-sm text-primary font-medium">{t('beforeAfter.after')}</p>
                          <div className="relative">
                            <img
                              src={item.chosen_improved_url}
                              alt="Enhanced"
                              loading="lazy"
                              decoding="async"
                              className="w-full rounded-lg border-2 border-primary shadow-coral cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={() => navigate(`/before-after?id=${item.id}`)}
                            />
                            {item.final_score && (
                              <div className="absolute top-4 left-4 bg-primary/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                                <span className="text-xl font-bold text-white">{item.final_score}/10</span>
                              </div>
                            )}
                            {item.final_score && item.final_score > item.score_original && (
                              <div className="absolute top-4 right-4 bg-green-500/95 backdrop-blur-sm px-3 py-2 rounded-full shadow-lg">
                                <span className="text-sm font-bold text-white">+{item.final_score - item.score_original}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xl font-bold">{item.category}</h3>
                          <p className="text-sm text-muted-foreground">{item.sub_category}</p>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full">
                          <Star className="w-4 h-4 text-primary fill-primary" />
                          <span className="font-bold text-primary">{item.final_score || item.score_original}/10</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <h4 className="font-semibold mb-1">{t('upload.result.explanation')}</h4>
                          <p className="text-sm text-muted-foreground whitespace-pre-line">{sanitizeAiText(item.explanation)}</p>
                        </div>

                        {item.advice && (
                          <div>
                            <h4 className="font-semibold mb-1">{t('upload.result.tips')}</h4>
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
                              ✦ Quantum Analysis — {best.final_score.toFixed(1)}/10
                            </div>
                            {cats.map(({ key, label, data }) => (
                              <div key={key} className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-medium">{label}</span>
                                  <span className={`text-[11px] font-bold ${scoreColorClass(data.score)}`}>
                                    {data.score.toFixed(1)}
                                  </span>
                                </div>
                                <div className="h-1.5 bg-muted/40 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${barColorClass(data.score)}`}
                                    style={{ width: `${(data.score / 10) * 100}%` }}
                                  />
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
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              {variants.map((variant: { url?: string; score?: number } | string, idx: number) => {
                                const variantUrl = typeof variant === 'string' ? variant : variant?.url || '';
                                return (
                                  <div 
                                    key={idx}
                                    className="relative aspect-square cursor-pointer group"
                                    onClick={() => selectVariant(item.id, variantUrl)}
                                  >
                                    <img
                                      src={variantUrl}
                                      alt={`${t('history.select')} ${idx + 1}`}
                                      loading="lazy"
                                      decoding="async"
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

                      <p className="text-xs text-muted-foreground">
                        {new Date(item.created_at).toLocaleDateString('fr-FR', {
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
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{language === 'fr' ? 'Chargement…' : 'Loading…'}</>
                  ) : (
                    <>{language === 'fr' ? 'Voir plus' : 'Load more'}</>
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
