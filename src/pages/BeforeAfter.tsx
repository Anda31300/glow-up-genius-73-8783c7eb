import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Share2 } from "lucide-react";

const BeforeAfter = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const historyId = searchParams.get("id");
  const [historyData, setHistoryData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!historyId) {
      navigate("/history");
      return;
    }

    loadHistoryData();

    // Realtime subscription to update the "Après" image as soon as it's saved
    const channel = supabase
      .channel(`history-row-${historyId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'history', filter: `id=eq.${historyId}` },
        (payload) => {
          // @ts-ignore - payload.new is present on UPDATE/INSERT
          const updated = payload?.new;
          if (updated) {
            setHistoryData((prev: any) => ({ ...prev, ...updated }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [historyId]);

  const loadHistoryData = async () => {
    try {
      const { data, error } = await supabase
        .from('history')
        .select('*')
        .eq('id', historyId)
        .maybeSingle();

      if (error) throw error;
      setHistoryData(data);
    } catch (error: any) {
      console.error('Error loading history:', error);
      toast.error("Erreur lors du chargement");
      navigate("/history");
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = async () => {
    const url = enhancedUrl;

    if (!url) {
      toast.error("Aucune image finale trouvée.");
      return;
    }

    try {
      // Convert base64 data URL to blob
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

      // Create download link
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `glowrate-enhanced-${Date.now()}.${extension}`;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      toast.success("Image téléchargée !");
    } catch (error) {
      console.error('Download error:', error);
      toast.error("Erreur lors du téléchargement");
    }
  };
  const shareToSocial = async () => {
    const description = `J'ai amélioré ma photo en un clic grâce à #GlowRate 🚀✨`;
    const shareUrl = window.location.href;
    
    if (!enhancedUrl) {
      toast.error("Aucune image à partager");
      return;
    }

    // Convert image to blob/file for sharing
    try {
      const response = await fetch(enhancedUrl);
      const blob = await response.blob();
      const file = new File([blob], 'glowrate-enhanced.jpg', { type: 'image/jpeg' });
      
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'GlowRate - Ma photo améliorée',
          text: description,
          files: [file]
        });
        toast.success("Partagé avec succès !");
        return;
      }
    } catch (error) {
      console.log('File sharing not supported or failed:', error);
    }
    
    // Fallback to URL sharing
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'GlowRate - Ma photo améliorée',
          text: description,
          url: shareUrl
        });
        toast.success("Partagé avec succès !");
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Share error:', error);
          navigator.clipboard.writeText(`${description} ${shareUrl}`);
          toast.success("Lien copié !");
        }
      }
    } else {
      navigator.clipboard.writeText(`${description} ${shareUrl}`);
      toast.success("Lien copié dans le presse-papiers !");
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
  const finalScore = historyData?.final_score ?? historyData?.finalScore ?? historyData?.iteration_scores?.[historyData.iteration_scores.length - 1];
  const scoreImprovement = (typeof finalScore === 'number' ? finalScore : 0) - (historyData?.score_original ?? 0);
  const enhancedUrl =
    historyData?.chosen_improved_url ||
    historyData?.final_image ||
    historyData?.finalImage ||
    historyData?.enhanced_image_url ||
    (historyData?.all_generated_images && historyData.all_generated_images.length > 0
      ? historyData.all_generated_images[historyData.all_generated_images.length - 1]?.url
      : undefined);

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/history")}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Logo />
        </div>
      </header>

      <main className="container py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-2">Avant & Après</h1>
            <p className="text-muted-foreground">
              Résultat de {improvements} amélioration{improvements > 1 ? 's' : ''}
            </p>
          </div>

          <Card className="p-8" id="before-after-content">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">Avant</p>
                  <div className="relative aspect-square">
                    <img
                      src={historyData.image_url}
                      alt="Original"
                      className="w-full h-full object-cover rounded-lg border-2 border-border"
                    />
                    <div className="absolute top-4 left-4 bg-background/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                      <span className="text-2xl font-bold">{historyData.score_original}/10</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-primary font-medium mb-2">Après</p>
                  <div className="relative aspect-square">
                    {enhancedUrl ? (
                      <img
                        src={enhancedUrl}
                        alt="Enhanced"
                        className="w-full h-full object-cover rounded-lg border-2 border-primary shadow-coral"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted rounded-lg border-2 border-border">
                        <p className="text-muted-foreground">Aucune image améliorée</p>
                      </div>
                    )}
                    {finalScore && (
                      <div className="absolute top-4 left-4 bg-primary/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                        <span className="text-2xl font-bold text-white">{finalScore}/10</span>
                      </div>
                    )}
                    {scoreImprovement > 0 && (
                      <div className="absolute top-4 right-4 bg-green-500/95 backdrop-blur-sm px-3 py-2 rounded-full shadow-lg">
                        <span className="text-sm font-bold text-white">+{scoreImprovement}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold mb-2">Résumé des améliorations</h3>
              <p className="text-sm text-muted-foreground">{historyData.advice}</p>
              <div className="mt-4 flex items-center gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Catégorie: </span>
                  <span className="font-medium">{historyData.category}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Modèle: </span>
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
              Partager sur les réseaux
            </Button>
            <Button
              onClick={downloadImage}
              variant="outline"
              disabled={!enhancedUrl}
            >
              Télécharger l'image
            </Button>
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => navigate("/")}
          >
            Analyser une nouvelle photo
          </Button>
        </div>
      </main>

      <MobileNav />
    </div>
  );
};

export default BeforeAfter;