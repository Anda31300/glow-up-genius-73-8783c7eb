import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import ProgressStepper from "@/components/ProgressStepper";
import CreditsCounter from "@/components/CreditsCounter";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { ArrowLeft, Share2, Download } from "lucide-react";
import { sanitizeAiText, formatSummary } from "@/lib/utils";
import { useShare } from "@/hooks/useShare";
import { useOnboardingChecklist } from "@/hooks/useOnboardingChecklist";
import { useHaptic } from "@/hooks/useHaptic";
import { useImageNaturalRatio } from "@/hooks/useImageNaturalRatio";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";

const BeforeAfter = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const { share, downloadImage: shareDownloadImage, isSupported: isShareSupported } = useShare();
  const { completeStep: completeOnboardingStep } = useOnboardingChecklist();
  const { vibrate } = useHaptic();
  
  const historyId = searchParams.get("id");
  // V32.10 — sourceMode propagated from Upload→Enhance→BeforeAfter to hide
  // the "Before" image in Character mode (it's the character's reference photo,
  // never a user-uploaded source).
  const sourceMode = (location.state as { sourceMode?: string } | null)?.sourceMode;
  const isCharacterMode = sourceMode === 'character';
  const fallbackDataFromNav = (location.state as Record<string, unknown> | null)?.fallbackData as Record<string, unknown> | undefined;
  const fallbackDataFromSession = (() => {
    try {
      const byId = historyId ? sessionStorage.getItem(`beforeAfterFallback:${historyId}`) : null;
      const last = sessionStorage.getItem('beforeAfterFallback:last');
      return byId ? JSON.parse(byId) : last ? JSON.parse(last) : null;
    } catch {
      return null;
    }
  })();
  const [historyData, setHistoryData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.body.classList.add('route-before-after');
    return () => {
      document.body.classList.remove('route-before-after');
    };
  }, []);

  useEffect(() => {
    // Persist the navigation fallback into session for robustness
    if (fallbackDataFromNav) {
      try {
        const key = `beforeAfterFallback:${fallbackDataFromNav.id || historyId || 'last'}`;
        sessionStorage.setItem(key, JSON.stringify(fallbackDataFromNav));
        sessionStorage.setItem('beforeAfterFallback:last', JSON.stringify(fallbackDataFromNav));
      } catch {}
    }

    const effectiveFallback = fallbackDataFromNav || fallbackDataFromSession;

    if (!historyId && !effectiveFallback) {
      navigate("/history");
      return;
    }

    if (!historyId && effectiveFallback) {
      setHistoryData(effectiveFallback);
      setLoading(false);
      return;
    }

    loadHistoryData(effectiveFallback);

    // Realtime subscription to update the "Après" image as soon as it's saved
    if (historyId) {
      const channel = supabase
        .channel(`history-row-${historyId}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'history', filter: `id=eq.${historyId}` },
          (payload) => {
            const updated = (payload as { new?: Record<string, unknown> })?.new;
            if (updated) {
              setHistoryData((prev) => prev ? { ...prev, ...updated } : updated);
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [historyId, fallbackDataFromNav, fallbackDataFromSession]);

  const loadHistoryData = async (fallback?: Record<string, unknown>) => {
    try {
      const { data, error } = await supabase
        .from('history')
        .select('*')
        .eq('id', historyId)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setHistoryData(data);
      } else if (fallback) {
        setHistoryData(fallback);
      } else {
        toast.error(t('beforeAfter.errors.loadFailed'));
        navigate('/history');
      }
    } catch (error: unknown) {
      console.error('Error loading history:', error);
      if (fallback) {
        setHistoryData(fallback);
      } else {
        toast.error(t('beforeAfter.errors.loadFailed'));
        navigate('/history');
      }
    } finally {
      setLoading(false);
    }
  };

  // Pick the exact chosen image if present, otherwise a safe fallback
  const generatedList = Array.isArray(historyData?.all_generated_images) ? historyData.all_generated_images : [];
  const lastGenerated = generatedList.length > 0 ? generatedList[generatedList.length - 1]?.url : undefined;
  const enhancedUrl = historyData?.chosen_improved_url
    || (lastGenerated && lastGenerated !== historyData?.image_url ? lastGenerated : undefined);

  // Both comparison cards use the BEFORE image's ratio (permanent Supabase URL).
  // afterSrc/enhancedUrl can be temporary provider URLs that expire — using them
  // caused null fallback → square crop → portrait mismatch.
  const afterRatio = useImageNaturalRatio(historyData?.image_url ?? undefined);

  const handleShare = async () => {
    vibrate('light');
    if (!enhancedUrl) {
      toast.error(t('beforeAfter.errors.noFinalImage'));
      return;
    }

    const shared = await share({
      title: t('beforeAfter.shareTitle'),
      text: t('beforeAfter.shareDescription'),
      imageUrl: enhancedUrl
    });

    if (!shared && !isShareSupported) {
      // Fallback: download image (desktop equivalent of share)
      await shareDownloadImage(enhancedUrl, `glowrate-enhanced-${Date.now()}.jpg`);
    }

    // Complete onboarding step only after actual share or desktop download fallback
    const actionCompleted = shared || !isShareSupported;
    if (actionCompleted) {
      const renderMode = historyData?.render_mode as string | undefined;
      if (renderMode === 'faithful') {
        completeOnboardingStep('saved_after_pro_retouch');
      } else if (renderMode === 'creative') {
        completeOnboardingStep('saved_after_magic_transform');
      }
    }
  };

  const handleDownload = async () => {
    vibrate('light');
    if (!enhancedUrl) {
      toast.error(t('beforeAfter.errors.noFinalImage'));
      return;
    }
    await shareDownloadImage(enhancedUrl, `glowrate-enhanced-${Date.now()}.jpg`);
  };

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!historyData) return null;

  const improvements = historyData.iteration_scores?.length || 1;
  const finalScore = historyData?.final_score ?? historyData?.finalScore ?? (Array.isArray(historyData?.iteration_scores) ? historyData.iteration_scores[historyData.iteration_scores.length - 1] : undefined);
  const displayedFinal = typeof finalScore === 'number' ? Number(finalScore.toFixed(1)) : 0;
  const displayedOriginal = Number((historyData?.score_original ?? 0).toFixed(1));
  const scoreImprovement = displayedFinal - displayedOriginal;

  return (
    <div className="min-h-dvh pb-20 lg:pb-8 animate-fade-in">
      <header className="sticky top-0 z-40 depth-top-bar lg:hidden">
        <div className="container py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 md:gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/history")}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Logo />
          </div>
          <CreditsCounter />
        </div>
      </header>

      <ProgressStepper currentStep={5} />

      <main className="container py-4 md:py-8">
        <div className="max-w-4xl xl:max-w-5xl 2xl:max-w-6xl mx-auto space-y-6 md:space-y-8">
          <div className="text-center">
            <h1 className="text-2xl md:text-3xl font-heading font-bold tracking-tight mb-2">{t('beforeAfter.title')}</h1>
          </div>

          <Card className="p-4 md:p-8" id="before-after-content">
            {/* Pro Retouch + upload → inline before/after slider */}
            {(historyData.render_mode as string | undefined) === 'faithful' && !isCharacterMode && enhancedUrl ? (
              <div className="max-w-2xl xl:max-w-3xl 2xl:max-w-4xl mx-auto space-y-4">
                <BeforeAfterSlider
                  inline
                  beforeSrc={historyData.image_url as string}
                  afterSrc={enhancedUrl}
                />
                <div className="flex justify-center gap-4 text-sm">
                  <span className="text-muted-foreground">
                    {t('beforeAfter.before')} — <span className="font-bold">{(historyData.score_original as number).toFixed(1)}/10</span>
                  </span>
                  {finalScore && (
                    <span className="text-primary font-medium">
                      {t('beforeAfter.after')} — <span className="font-bold">{finalScore.toFixed(1)}/10</span>
                      {scoreImprovement > 0 && <span className="ml-1 text-green-500 font-bold">+{scoreImprovement.toFixed(1)}</span>}
                    </span>
                  )}
                </div>
              </div>
            ) : (
            <div className={isCharacterMode ? "max-w-md mx-auto" : "grid md:grid-cols-2 gap-4 md:gap-6"}>
              {/* V32.10 — In Character mode, the "Before" side is the character's
                  reference photo (internal anchor only) and must NOT be displayed.
                  Layout collapses to single column showing only the generated result. */}
              {!isCharacterMode && (
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">{t('beforeAfter.before')}</p>
                    <div className="relative" style={{ aspectRatio: afterRatio ?? 1 }}>
                      <img
                        src={historyData.image_url as string}
                        alt="Original"
                        className="w-full h-full object-cover rounded-lg border-2 border-border"
                      />
                      <div className="absolute top-2 md:top-4 left-2 md:left-4 bg-background/95 backdrop-blur-sm px-3 md:px-4 py-1.5 md:py-2 rounded-full shadow-lg">
                        <span className="text-xl md:text-2xl font-bold">{(historyData.score_original as number).toFixed(1)}/10</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-primary font-medium mb-2">{isCharacterMode ? t('beforeAfter.result') || 'Result' : t('beforeAfter.after')}</p>
                  <div className="relative" style={{ aspectRatio: afterRatio ?? 1 }}>
                    {enhancedUrl ? (
                      <img
                        src={enhancedUrl}
                        alt="Enhanced"
                        className="w-full h-full object-cover rounded-lg border-2 border-primary shadow-coral"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted rounded-lg border-2 border-border">
                        <p className="text-muted-foreground text-sm">{t('beforeAfter.noImageFound')}</p>
                      </div>
                    )}
                    {finalScore && (
                      <div className="absolute top-2 md:top-4 left-2 md:left-4 bg-primary/95 backdrop-blur-sm px-3 md:px-4 py-1.5 md:py-2 rounded-full shadow-lg">
                        <span className="text-xl md:text-2xl font-bold text-white">{finalScore.toFixed(1)}/10</span>
                      </div>
                    )}
                    {scoreImprovement > 0 && (
                      <div className="absolute top-2 md:top-4 right-2 md:right-4 bg-green-500/95 backdrop-blur-sm px-2 md:px-3 py-1.5 md:py-2 rounded-full shadow-lg">
                        <span className="text-sm font-bold text-white">+{scoreImprovement.toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            )}

            <div className="mt-6 md:mt-8 p-3 md:p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold mb-3 text-sm md:text-base">{t('beforeAfter.improvementsSummary')}</h3>
              
              {(() => {
                const { points, explanation } = formatSummary(
                  historyData.improvements_summary || historyData.explanation
                );
                
                return points.length > 0 ? (
                  <div className="space-y-3">
                    <ul className="space-y-2 text-sm">
                      {points.map((item, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="font-semibold text-foreground">{idx + 1}.</span>
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                    {explanation && (
                      <p className="text-xs text-muted-foreground italic pt-2 border-t border-border/30">
                        {explanation}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground whitespace-pre-line">
                    {sanitizeAiText(historyData.explanation)}
                  </p>
                );
              })()}
              
              <div className="mt-4 flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">{t('beforeAfter.categoryLabel')}: </span>
                  <span className="font-medium">{historyData.category}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('beforeAfter.modelLabel')}: </span>
                  <span className="font-medium">
                    {historyData.selected_model === 'nano_banana' ? 'Nano Banana' : 'Qwen Edit'}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <div className="grid md:grid-cols-2 gap-3 md:gap-4">
            <Button
              onClick={handleShare}
              className="gradient-hero text-white"
              disabled={!enhancedUrl}
            >
              <Share2 className="w-4 h-4 mr-2" />
              {t('beforeAfter.shareButton')}
            </Button>
            <Button
              onClick={handleDownload}
              variant="outline"
              disabled={!enhancedUrl}
            >
              <Download className="w-4 h-4 mr-2" />
              {t('beforeAfter.downloadButton')}
            </Button>
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => navigate("/")}
          >
            {t('upload.result.analyzeAnother')}
          </Button>
        </div>
      </main>

      <MobileNav />
    </div>
  );
};

export default BeforeAfter;
