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

const BeforeAfter = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const historyId = searchParams.get("id");
  const fallbackDataFromNav = (location.state as any)?.fallbackData;
  const fallbackDataFromSession = (() => {
    try {
      const byId = historyId ? sessionStorage.getItem(`beforeAfterFallback:${historyId}`) : null;
      const last = sessionStorage.getItem('beforeAfterFallback:last');
      return byId ? JSON.parse(byId) : last ? JSON.parse(last) : null;
    } catch {
      return null;
    }
  })();
  const [historyData, setHistoryData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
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
          // @ts-ignore - payload.new is present on UPDATE/INSERT
          const updated = (payload as any)?.new;
          if (updated) {
            setHistoryData((prev: any) => ({ ...prev, ...updated }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
}, [historyId, fallbackDataFromNav, fallbackDataFromSession]);

  const loadHistoryData = async (fallback?: any) => {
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
    } catch (error: any) {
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
  const downloadImage = async () => {
    if (!enhancedUrl) {
      toast.error(t('beforeAfter.errors.noFinalImage'));
      return;
    }

    try {
      const url = enhancedUrl;
      let blob: Blob;
      let extension = 'jpg';
      
      if (url.startsWith('data:')) {
        const mimeMatch = url.match(/^data:(image\/[a-zA-Z+]+);base64,/);
        const mime = mimeMatch?.[1] || 'image/jpeg';
        extension = mime.split('/')[1].replace('+xml', '');
        const response = await fetch(url);
        blob = await response.blob();
      } else {
        const response = await fetch(url);
        const contentType = response.headers.get('content-type') || 'image/jpeg';
        extension = contentType.split('/')[1] || 'jpg';
        blob = await response.blob();
      }

      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `glowrate-enhanced-${Date.now()}.${extension}`;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      toast.success(t('beforeAfter.downloadButton'));
    } catch (error) {
      console.error('Download error:', error);
      toast.error(t('beforeAfter.errors.downloadFailed'));
    }
  };
  const shareToSocial = async () => {
    const shareUrl = window.location.href;
    
    if (!enhancedUrl) {
      toast.error(t('beforeAfter.errors.noFinalImage'));
      return;
    }

    try {
      const response = await fetch(enhancedUrl);
      const blob = await response.blob();
      const file = new File([blob], 'glowrate-enhanced.jpg', { type: 'image/jpeg' });
      
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: t('beforeAfter.shareTitle'),
          text: t('beforeAfter.shareDescription'),
          files: [file]
        });
        toast.success(t('beforeAfter.shareButton'));
        return;
      }
    } catch (error) {
      console.log('File sharing not supported or failed:', error);
    }
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: t('beforeAfter.shareTitle'),
          text: t('beforeAfter.shareDescription'),
          url: shareUrl
        });
        toast.success(t('beforeAfter.shareButton'));
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Share error:', error);
          toast.error(t('beforeAfter.errors.shareFailed'));
        }
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast.success(t('beforeAfter.shareButton'));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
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

  // Pick the exact chosen image if present, otherwise a safe fallback
  const generatedList = Array.isArray(historyData?.all_generated_images) ? historyData.all_generated_images : [];
  const lastGenerated = generatedList.length > 0 ? generatedList[generatedList.length - 1]?.url : undefined;
  const enhancedUrl = historyData?.chosen_improved_url
    || (lastGenerated && lastGenerated !== historyData?.image_url ? lastGenerated : undefined);

  return (
    <div className="min-h-screen bg-background pb-20 animate-fade-in">
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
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

      <main className="container py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-2">{t('beforeAfter.title')}</h1>
          </div>

          <Card className="p-8" id="before-after-content">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">{t('beforeAfter.before')}</p>
                  <div className="relative aspect-square">
                    <img
                      src={historyData.image_url}
                      alt="Original"
                      className="w-full h-full object-cover rounded-lg border-2 border-border"
                    />
                    <div className="absolute top-4 left-4 bg-background/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                      <span className="text-2xl font-bold">{historyData.score_original.toFixed(1)}/10</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-primary font-medium mb-2">{t('beforeAfter.after')}</p>
                  <div className="relative aspect-square">
                    {enhancedUrl ? (
                      <img
                        src={enhancedUrl}
                        alt="Enhanced"
                        className="w-full h-full object-cover rounded-lg border-2 border-primary shadow-coral"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted rounded-lg border-2 border-border">
                        <p className="text-muted-foreground">{t('beforeAfter.noImageFound')}</p>
                      </div>
                    )}
                    {finalScore && (
                      <div className="absolute top-4 left-4 bg-primary/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                        <span className="text-2xl font-bold text-white">{finalScore.toFixed(1)}/10</span>
                      </div>
                    )}
                    {scoreImprovement > 0 && (
                      <div className="absolute top-4 right-4 bg-green-500/95 backdrop-blur-sm px-3 py-2 rounded-full shadow-lg">
                        <span className="text-sm font-bold text-white">+{scoreImprovement.toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold mb-3">{t('beforeAfter.improvementsSummary')}</h3>
              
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
              
              <div className="mt-4 flex items-center gap-4 text-sm">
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

          <div className="grid md:grid-cols-2 gap-4">
            <Button
              onClick={shareToSocial}
              className="gradient-hero text-white"
              disabled={!enhancedUrl}
            >
              <Share2 className="w-4 h-4 mr-2" />
              {t('beforeAfter.shareButton')}
            </Button>
            <Button
              onClick={downloadImage}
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