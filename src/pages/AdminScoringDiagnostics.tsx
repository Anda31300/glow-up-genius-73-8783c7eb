/**
 * PHASE 2.2: Admin Scoring Diagnostics Page
 * 
 * Allows admins to analyze scoring inconsistencies and enhancement series
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Search, AlertCircle, CheckCircle, TrendingUp } from "lucide-react";
import Logo from "@/components/Logo";

export default function AdminScoringDiagnostics() {
  const navigate = useNavigate();
  const [historyId, setHistoryId] = useState("");
  const [seriesId, setSeriesId] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<Record<string, unknown> | null>(null);

  const runDiagnostic = async (type: 'history' | 'series') => {
    const id = type === 'history' ? historyId : seriesId;
    
    if (!id.trim()) {
      toast.error('Veuillez entrer un ID');
      return;
    }
    
    setLoading(true);
    setReport(null);
    
    try {
      const { data, error } = await supabase.functions.invoke('diagnose-scoring', {
        body: type === 'history' ? { historyId: id } : { seriesId: id }
      });
      
      if (error) throw error;
      
      if (data) {
        setReport(data);
        
        if (data.inconsistencies && data.inconsistencies.length > 0) {
          toast.warning(`${data.inconsistencies.length} inconsistance(s) détectée(s)`);
        } else {
          toast.success('Aucune inconsistance détectée');
        }
      }
    } catch (error: unknown) {
      console.error('Diagnostic error:', error);
      toast.error(error instanceof Error ? error.message : 'Erreur lors du diagnostic');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/admin')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Logo />
            <div>
              <h1 className="text-3xl font-bold">Diagnostic du Scoring</h1>
              <p className="text-muted-foreground">Analyse des inconsistances de score</p>
            </div>
          </div>
        </div>

        {/* Input Section */}
        <Card className="p-6 mb-6">
          <Tabs defaultValue="history" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="history">Par History ID</TabsTrigger>
              <TabsTrigger value="series">Par Series ID</TabsTrigger>
            </TabsList>
            
            <TabsContent value="history" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="historyId">History ID</Label>
                <div className="flex gap-2">
                  <Input
                    id="historyId"
                    placeholder="Entrez un History ID (UUID)"
                    value={historyId}
                    onChange={(e) => setHistoryId(e.target.value)}
                  />
                  <Button 
                    onClick={() => runDiagnostic('history')}
                    disabled={loading || !historyId.trim()}
                  >
                    <Search className="h-4 w-4 mr-2" />
                    Analyser
                  </Button>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="series" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="seriesId">Series ID</Label>
                <div className="flex gap-2">
                  <Input
                    id="seriesId"
                    placeholder="Entrez un Series ID (UUID)"
                    value={seriesId}
                    onChange={(e) => setSeriesId(e.target.value)}
                  />
                  <Button 
                    onClick={() => runDiagnostic('series')}
                    disabled={loading || !seriesId.trim()}
                  >
                    <Search className="h-4 w-4 mr-2" />
                    Analyser
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        {/* Results Section */}
        {loading && (
          <Card className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4" />
            <p className="text-muted-foreground">Analyse en cours...</p>
          </Card>
        )}

        {report && !loading && (
          <div className="space-y-6">
            {/* Summary Card */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                {report.summary.inconsistentIterations > 0 ? (
                  <AlertCircle className="h-5 w-5 text-warning" />
                ) : (
                  <CheckCircle className="h-5 w-5 text-success" />
                )}
                Résumé du Diagnostic
              </h2>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Itérations</p>
                  <p className="text-2xl font-bold">{report.summary.totalIterations}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Inconsistances</p>
                  <p className="text-2xl font-bold text-warning">{report.summary.inconsistentIterations}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Delta Max</p>
                  <p className="text-2xl font-bold">{report.summary.maxDelta.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Delta Moyen</p>
                  <p className="text-2xl font-bold">{report.summary.avgDelta.toFixed(2)}</p>
                </div>
              </div>
            </Card>

            {/* Locked Weights Card */}
            {report.lockedWeights && (
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  🔒 Poids Contextuels Verrouillés
                </h2>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Preservation</p>
                    <p className="text-lg font-semibold">
                      {(report.lockedWeights.preservation * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Aesthetic</p>
                    <p className="text-lg font-semibold">
                      {(report.lockedWeights.aesthetic * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Technical</p>
                    <p className="text-lg font-semibold">
                      {(report.lockedWeights.technical * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Theme</p>
                    <p className="text-lg font-semibold">
                      {(report.lockedWeights.theme * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>
                
                {report.lockedModes && (
                  <div className="mt-4 flex gap-4">
                    <Badge variant="outline">
                      Mode Rendu: {report.lockedModes.render}
                    </Badge>
                    <Badge variant="outline">
                      Mode Intensité: {report.lockedModes.intensity}
                    </Badge>
                  </div>
                )}
              </Card>
            )}

            {/* Inconsistencies List */}
            {report.inconsistencies && report.inconsistencies.length > 0 && (
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-warning" />
                  Inconsistances Détectées ({report.inconsistencies.length})
                </h2>
                
                <ScrollArea className="h-96">
                  <div className="space-y-4">
                    {(report.inconsistencies as Record<string, unknown>[]).map((inc: Record<string, unknown>, idx: number) => (
                      <Card key={idx} className="p-4 border-l-4 border-warning">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <Badge variant="outline">Itération {inc.iteration}</Badge>
                            {inc.perceptualHashMatch && (
                              <Badge variant="outline" className="ml-2 bg-success/10">
                                ✅ Hash Similaire
                              </Badge>
                            )}
                          </div>
                          <Badge variant="destructive">
                            Δ {inc.delta.toFixed(2)}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Score Précédent</p>
                            <p className="font-semibold text-lg">{inc.prevScore.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Score Actuel</p>
                            <p className="font-semibold text-lg">{inc.currScore.toFixed(2)}</p>
                          </div>
                        </div>
                        
                        {inc.perceptualDistance !== null && (
                          <p className="text-xs text-muted-foreground mt-2">
                            Distance perceptuelle: {inc.perceptualDistance} bits
                          </p>
                        )}
                        
                        {inc.timestamp && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(inc.timestamp).toLocaleString()}
                          </p>
                        )}
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </Card>
            )}

            {/* Series Info */}
            {report.series && (
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Informations de la Série
                </h2>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Série ID:</span>
                    <span className="font-mono text-xs">{report.series.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Catégorie:</span>
                    <span className="font-semibold">{report.series.category} / {report.series.sub_category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Score Original:</span>
                    <span className="font-semibold">{report.series.original_score?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Créée le:</span>
                    <span>{new Date(report.series.created_at).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Dernière MAJ:</span>
                    <span>{new Date(report.series.updated_at).toLocaleString()}</span>
                  </div>
                </div>
              </Card>
            )}

            {/* History Info */}
            {report.history && (
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4">Informations de l'Historique</h2>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">History ID:</span>
                    <span className="font-mono text-xs">{report.history.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Score Original:</span>
                    <span className="font-semibold">{report.history.originalScore?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Score Final:</span>
                    <span className="font-semibold">{report.history.finalScore?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Itérations:</span>
                    <span>{report.history.iterations}</span>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}