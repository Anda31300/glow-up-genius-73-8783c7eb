import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import UploadZone from "@/components/UploadZone";
import CategorySelector from "@/components/CategorySelector";
import MobileNav from "@/components/MobileNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Sparkles, Loader2 } from "lucide-react";

const Upload = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [step, setStep] = useState<'upload' | 'category' | 'analyzing' | 'result'>('upload');
  const [imageData, setImageData] = useState<string>("");
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [derivatives, setDerivatives] = useState<string[]>([]);
  const [result, setResult] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Please sign in to use this feature");
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const handleImageUpload = (base64: string) => {
    setImageData(base64);
    setStep('category');
  };

  const handleCategorySelect = async (cat: string, subCat: string, derivs: string[]) => {
    setCategory(cat);
    setSubCategory(subCat);
    setDerivatives(derivs);
    setStep('analyzing');
    
    // Call analyze API
    await analyzeImage(cat, subCat, derivs);
  };

  const analyzeImage = async (cat: string, subCat: string, derivs: string[]) => {
    setAnalyzing(true);
    
    try {
      // Ensure we have a valid auth session and pass the JWT explicitly
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) {
        toast.error("Session expirée. Veuillez vous reconnecter.");
        setStep('upload');
        return;
      }

      const { data, error } = await supabase.functions.invoke('analyze-image', {
        body: {
          imageBase64: imageData.split(',')[1], // Remove data:image/...;base64, prefix
          category: cat,
          subCategory: subCat,
          derivatives: derivs,
          language: navigator.language.split('-')[0] || 'en'
        },
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (error) throw error;


      if (error) throw error;

      // Store history ID for later updates
      const historyInsert: any = {
        user_id: user!.id,
        image_url: imageData,
        category: cat,
        sub_category: subCat,
        derivatives: derivs,
        score_original: data.score,
        explanation: data.explanation,
        advice: data.advice
      };

      const { data: historyData, error: historyError } = await supabase
        .from('history')
        .insert(historyInsert)
        .select()
        .single();

      if (historyError) throw historyError;

      setResult({ ...data, historyId: historyData.id });
      setStep('result');
      toast.success("Analysis complete!");

    } catch (error: any) {
      console.error('Analysis error:', error);
      toast.error(error.message || "Failed to analyze image");
      setStep('category');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setStep('upload');
    setImageData("");
    setCategory("");
    setSubCategory("");
    setDerivatives([]);
    setResult(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container py-4 flex items-center gap-4">
          {step !== 'upload' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setStep(step === 'category' ? 'upload' : 'category')}
              disabled={analyzing}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          )}
          <Logo />
        </div>
      </header>
      
      <main className="container py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {step === 'upload' && "Upload Your Image"}
            {step === 'category' && "Select Category"}
            {step === 'analyzing' && "Analyzing..."}
            {step === 'result' && "Your Results"}
          </h1>
          <p className="text-muted-foreground">
            {step === 'upload' && "Get instant AI-powered analysis"}
            {step === 'category' && "Help us understand your image"}
            {step === 'analyzing' && "AI is reviewing your image"}
            {step === 'result' && `Score: ${result?.score}/10`}
          </p>
        </div>

        {step === 'upload' && (
          <UploadZone onUpload={handleImageUpload} />
        )}

        {step === 'category' && imageData && (
          <div className="space-y-6">
            <div className="max-w-md mx-auto">
              <img 
                src={imageData} 
                alt="Preview" 
                className="w-full rounded-2xl shadow-elegant"
              />
            </div>
            <CategorySelector onSelect={handleCategorySelect} />
          </div>
        )}

        {step === 'analyzing' && (
          <Card className="max-w-2xl mx-auto p-12 text-center space-y-6">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto animate-pulse">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">AI Analysis in Progress</h3>
              <p className="text-muted-foreground">
                Our AI is carefully analyzing your {category} image...
              </p>
            </div>
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          </Card>
        )}

        {step === 'result' && result && (
          <div className="max-w-2xl mx-auto space-y-6">
            <Card className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">Score</h3>
                  <p className="text-muted-foreground">{category} • {subCategory}</p>
                </div>
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-3xl font-bold text-primary">{result.score}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Explanation</h4>
                  <p className="text-muted-foreground">{result.explanation}</p>
                </div>

                {result.advice && (
                  <div>
                    <h4 className="font-semibold mb-2">Improvement Tips</h4>
                    <p className="text-muted-foreground">{result.advice}</p>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleReset}
                >
                  Analyze Another
                </Button>
                <Button
                  className="flex-1 gradient-hero text-white"
                  onClick={async () => {
                    setAnalyzing(true);
                    try {
                      const { data: enhanceData, error: enhanceError } = await supabase.functions.invoke('enhance-image', {
                        body: {
                          imageBase64: imageData.split(',')[1],
                          category,
                          subCategory,
                          advice: result.advice
                        }
                      });

                      if (enhanceError) throw enhanceError;
                      
                      toast.success("3 versions générées avec succès !");
                      setResult({ ...result, enhancedImages: enhanceData.enhancedImages });
                    } catch (error: any) {
                      console.error('Enhancement error:', error);
                      toast.error(error.message || "Failed to enhance image");
                    } finally {
                      setAnalyzing(false);
                    }
                  }}
                  disabled={analyzing || result.enhancedImages}
                >
                  {analyzing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {result.enhancedImages ? "✓ Enhanced" : "Générer 3 versions (10 crédits)"}
                </Button>
              </div>

              {result.enhancedImages && (
                <div className="space-y-6">
                  <div className="border-t border-border pt-6">
                    <h4 className="font-semibold mb-4 text-center">Choisissez votre version préférée</h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      {result.enhancedImages.map((enhanced: any, idx: number) => (
                        <div 
                          key={idx}
                          className="space-y-2 cursor-pointer group"
                          onClick={async () => {
                            const newScore = Math.min(10, result.score + 2);
                            await supabase
                              .from('history')
                              .update({ 
                                chosen_improved_url: enhanced.url,
                                final_score: newScore,
                                improved_images: result.enhancedImages
                              })
                              .eq('id', result.historyId);
                            
                            setResult({ ...result, selectedEnhanced: enhanced, finalScore: newScore });
                            toast.success(`Version ${enhanced.name} sélectionnée !`);
                          }}
                        >
                          <div className="relative">
                            <p className="text-sm font-medium text-center mb-2">{enhanced.name}</p>
                            <img 
                              src={enhanced.url} 
                              alt={enhanced.name}
                              className={`w-full rounded-lg border-2 transition-smooth ${
                                result.selectedEnhanced?.name === enhanced.name 
                                  ? 'border-primary shadow-coral scale-105' 
                                  : 'border-border group-hover:border-primary'
                              }`}
                            />
                            {result.selectedEnhanced?.name === enhanced.name && (
                              <div className="absolute top-2 right-2 bg-primary text-white px-2 py-1 rounded-full text-xs font-bold">
                                ✓ Choisi
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {result.selectedEnhanced && (
                    <div className="space-y-4">
                      <div className="border-t border-border pt-6">
                        <h4 className="font-semibold mb-4">Avant & Après</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">Original (Score: {result.score}/10)</p>
                            <img 
                              src={imageData} 
                              alt="Original" 
                              className="w-full rounded-lg border-2 border-border"
                            />
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm text-primary font-medium">{result.selectedEnhanced.name} (Score: {result.finalScore}/10)</p>
                            <img 
                              src={result.selectedEnhanced.url} 
                              alt="Enhanced" 
                              className="w-full rounded-lg border-2 border-primary shadow-coral"
                            />
                          </div>
                        </div>
                      </div>
                      
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => navigate("/history")}
                      >
                        Voir l'historique
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>
        )}
      </main>
      
      <MobileNav />
    </div>
  );
};

export default Upload;
