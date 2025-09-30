import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Share2 } from "lucide-react";
import html2canvas from "html2canvas";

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
  }, [historyId]);

  const loadHistoryData = async () => {
    try {
      const { data, error } = await supabase
        .from('history')
        .select('*')
        .eq('id', historyId)
        .single();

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

  const shareToSocial = async (platform: 'tiktok' | 'instagram') => {
    try {
      // Capture the before/after section as screenshot
      const element = document.getElementById('before-after-content');
      if (!element) return;

      const canvas = await html2canvas(element, {
        backgroundColor: '#000000',
        scale: 2
      });
      
      canvas.toBlob(async (blob) => {
        if (!blob) return;

        const description = `J'ai amélioré ma photo en un clic grâce à #GlowRate 🚀✨`;
        
        if (navigator.share) {
          try {
            const file = new File([blob], 'glowrate-before-after.png', { type: 'image/png' });
            await navigator.share({
              title: 'GlowRate Before/After',
              text: description,
              files: [file]
            });
            toast.success("Partagé avec succès !");
          } catch (error: any) {
            if (error.name !== 'AbortError') {
              console.error('Share error:', error);
              toast.error("Erreur lors du partage");
            }
          }
        } else {
          // Fallback: download image
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'glowrate-before-after.png';
          a.click();
          URL.revokeObjectURL(url);
          toast.success("Image téléchargée !");
        }
      }, 'image/png');
    } catch (error) {
      console.error('Screenshot error:', error);
      toast.error("Erreur lors de la capture");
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
  const scoreImprovement = historyData.final_score - historyData.score_original;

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
                  <div className="relative">
                    <img
                      src={historyData.image_url}
                      alt="Original"
                      className="w-full rounded-lg border-2 border-border"
                    />
                    <div className="absolute top-4 left-4 bg-background/80 backdrop-blur-sm px-3 py-1 rounded-full">
                      <span className="text-2xl font-bold">{historyData.score_original}/10</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-primary font-medium mb-2">Après</p>
                  <div className="relative">
                    <img
                      src={historyData.chosen_improved_url}
                      alt="Enhanced"
                      className="w-full rounded-lg border-2 border-primary shadow-coral"
                    />
                    <div className="absolute top-4 left-4 bg-primary/90 backdrop-blur-sm px-3 py-1 rounded-full text-white">
                      <span className="text-2xl font-bold">{historyData.final_score}/10</span>
                    </div>
                    {scoreImprovement > 0 && (
                      <div className="absolute top-4 right-4 bg-green-500/90 backdrop-blur-sm px-2 py-1 rounded-full text-white text-sm font-bold">
                        +{scoreImprovement}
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
              onClick={() => shareToSocial('tiktok')}
              className="gradient-hero text-white"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Partager sur TikTok
            </Button>
            <Button
              onClick={() => shareToSocial('instagram')}
              className="gradient-hero text-white"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Partager sur Instagram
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