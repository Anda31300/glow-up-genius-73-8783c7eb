import { useEffect, useState } from "react";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Star, Loader2, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useBackendStatus } from "@/hooks/useBackendStatus";
import { getPendingHistory, clearPendingByIds } from "@/lib/pendingQueue";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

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
}

const History = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { backendUp } = useBackendStatus();
  const { t } = useLanguage();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [pendingHistory, setPendingHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      toast.error(t('upload.errors.signInRequired'));
      navigate("/auth");
      return;
    }

    if (user) {
      loadHistory();
    }
  }, [user, authLoading, navigate, t]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      // Load pending from localStorage
      const pending = getPendingHistory();
      setPendingHistory(pending);

      // Load from DB if backend is up
      if (backendUp && user) {
        const { data, error } = await supabase
          .from("history")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;
        setHistory(data || []);
      } else {
        setHistory([]);
      }
    } catch (error: any) {
      console.error("Error loading history:", error);
      toast.error(t('history.title'));
    } finally {
      setLoading(false);
    }
  };

  const syncPending = async () => {
    if (!backendUp || !user || pendingHistory.length === 0) {
      toast.error("Impossible de synchroniser maintenant");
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
      toast.success("Synchronisation réussie !");
      loadHistory();
    } catch (error) {
      console.error("Sync error:", error);
      toast.error("Échec de la synchronisation");
    } finally {
      setSyncing(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container py-4">
          <Logo />
        </div>
      </header>
      
      <main className="container py-8">
        <h1 className="text-3xl font-bold mb-6">{t('history.title')}</h1>
        
        {pendingHistory.length > 0 && (
          <Card className="mb-6 p-4 border-orange-500/50 bg-orange-50/50 dark:bg-orange-950/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">
                  {pendingHistory.length} élément(s) en attente de synchronisation
                </p>
                <p className="text-xs text-muted-foreground">
                  Ces données seront sauvegardées dès le retour du backend
                </p>
              </div>
              <Button
                onClick={syncPending}
                disabled={!backendUp || syncing}
                size="sm"
                variant="outline"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
                Synchroniser
              </Button>
            </div>
          </Card>
        )}
        
        {history.length === 0 && pendingHistory.length === 0 ? (
          <Card className="p-12 text-center">
            <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t('history.empty')}</h3>
            <p className="text-muted-foreground">
              {t('history.emptyDescription')}
            </p>
          </Card>
        ) : (
          <div className="grid gap-6">
            {pendingHistory.map((item) => (
              <Card key={item.id} className="p-6 border-orange-500/50">
                <Badge variant="outline" className="mb-4 bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200">
                  À synchroniser
                </Badge>
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="md:w-1/3">
                    <p className="text-sm text-muted-foreground mb-2">{t('beforeAfter.before')}</p>
                    <img 
                      src={item.imageUrl} 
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
                        <p className="text-sm text-muted-foreground">{item.explanation}</p>
                      </div>
                      {item.advice && (
                        <div>
                          <h4 className="font-semibold mb-1">{t('upload.result.tips')}</h4>
                          <p className="text-sm text-muted-foreground">{item.advice}</p>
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
            
            {history.map((item) => (
              <Card key={item.id} className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="md:w-1/3 space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">{t('beforeAfter.before')}</p>
                      <img 
                        src={item.image_url} 
                        alt="Original" 
                        className="w-full rounded-lg border-2 border-border"
                      />
                    </div>
                    
                    {item.chosen_improved_url && (
                      <div className="space-y-2">
                        <p className="text-sm text-primary font-medium">{t('beforeAfter.after')}</p>
                        <img 
                          src={item.chosen_improved_url} 
                          alt="Enhanced" 
                          className="w-full rounded-lg border-2 border-primary shadow-coral"
                        />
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
                        <p className="text-sm text-muted-foreground">{item.explanation}</p>
                      </div>

                      {item.advice && (
                        <div>
                          <h4 className="font-semibold mb-1">{t('upload.result.tips')}</h4>
                          <p className="text-sm text-muted-foreground">{item.advice}</p>
                        </div>
                      )}
                    </div>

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
            ))}
          </div>
        )}
      </main>
      
      <MobileNav />
    </div>
  );
};

export default History;
