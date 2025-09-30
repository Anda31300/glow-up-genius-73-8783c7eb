import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface EnhancementFlowProps {
  historyId: string;
  originalImageUrl: string;
  category: string;
  subCategory: string;
  advice: string;
  originalScore: number;
  onComplete: (finalData: any) => void;
}

export const EnhancementFlow = ({
  historyId,
  originalImageUrl,
  category,
  subCategory,
  advice,
  originalScore,
  onComplete
}: EnhancementFlowProps) => {
  const navigate = useNavigate();
  const [enhancing, setEnhancing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [enhancedImages, setEnhancedImages] = useState<any[]>([]);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [iterationCount, setIterationCount] = useState(0);
  const [currentScore, setCurrentScore] = useState(originalScore);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [iterationScores, setIterationScores] = useState<number[]>([originalScore]);
  const [allGeneratedImages, setAllGeneratedImages] = useState<any[]>([]);
  const [currentAdvice, setCurrentAdvice] = useState(advice);
  const [currentExplanation, setCurrentExplanation] = useState("");

  const MAX_ITERATIONS = 5;

  const generateEnhancements = async () => {
    setEnhancing(true);
    try {
      const isFirstIteration = iterationCount === 0;
      const imageBase64 = selectedImage 
        ? selectedImage.split(',')[1] 
        : originalImageUrl.split(',')[1];

      const { data, error } = await supabase.functions.invoke('enhance-image', {
        body: {
          imageBase64,
          category,
          subCategory,
          advice: currentAdvice,
          isFirstIteration,
          selectedModel,
          historyId
        }
      });

      if (error) throw error;

      setEnhancedImages(data.enhancedImages);
      setAllGeneratedImages(prev => [...prev, ...data.enhancedImages]);
      toast.success(`${data.enhancedImages.length} versions générées !`);
    } catch (error: any) {
      console.error('Enhancement error:', error);
      toast.error(error.message || "Failed to enhance image");
    } finally {
      setEnhancing(false);
    }
  };

  const selectImage = async (image: any) => {
    setAnalyzing(true);
    try {
      // Re-analyze with Gemini
      const { data: analysisData, error: analysisError } = await supabase.functions.invoke('analyze-image', {
        body: {
          imageBase64: image.url.split(',')[1],
          category,
          subCategory,
          derivatives: [],
          language: navigator.language.split('-')[0] || 'fr'
        }
      });

      if (analysisError) throw analysisError;

      const newScore = analysisData.score;
      const newAdvice = analysisData.advice || currentAdvice;
      const newExplanation = analysisData.explanation || "";
      const newIteration = iterationCount + 1;

      setCurrentScore(newScore);
      setCurrentAdvice(newAdvice);
      setCurrentExplanation(newExplanation);
      setSelectedImage(image.url);
      setSelectedModel(image.model);
      setIterationCount(newIteration);
      setIterationScores(prev => [...prev, newScore]);
      setEnhancedImages([]);

      // Update history
      await supabase
        .from('history')
        .update({
          chosen_improved_url: image.url,
          final_score: newScore,
          advice: newAdvice,
          explanation: newExplanation,
          selected_model: image.model,
          enhancement_iterations: newIteration,
          iteration_scores: [...iterationScores, newScore],
          all_generated_images: allGeneratedImages
        })
        .eq('id', historyId);

      toast.success(`Score: ${newScore}/10`);

      // Check if done
      if (newScore === 10 || newIteration >= MAX_ITERATIONS) {
        onComplete({
          finalImage: image.url,
          finalScore: newScore,
          originalScore,
          iterations: newIteration,
          scores: [...iterationScores, newScore]
        });
      }
    } catch (error: any) {
      console.error('Analysis error:', error);
      toast.error(error.message || "Failed to analyze image");
    } finally {
      setAnalyzing(false);
    }
  };

  const validateImage = () => {
    onComplete({
      finalImage: selectedImage || originalImageUrl,
      finalScore: currentScore,
      originalScore,
      iterations: iterationCount,
      scores: iterationScores
    });
  };

  const canContinue = currentScore < 10 && iterationCount < MAX_ITERATIONS;

  return (
    <div className="space-y-6">
      {enhancedImages.length === 0 && iterationCount < MAX_ITERATIONS && (
        <Card className="p-6 text-center">
          <Button
            onClick={generateEnhancements}
            disabled={enhancing}
            className="gradient-hero text-white"
          >
            {enhancing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Génération en cours...
              </>
            ) : (
              <>
                {iterationCount === 0 
                  ? "Générer 4 versions (10 crédits)" 
                  : `Générer 2 versions (5 crédits) - ${iterationCount}/5`}
              </>
            )}
          </Button>
          {iterationCount > 0 && selectedImage && (
            <Button
              onClick={validateImage}
              variant="outline"
              className="mt-4 ml-4"
            >
              Valider cette photo
            </Button>
          )}
        </Card>
      )}

      {enhancedImages.length > 0 && (
        <Card className="p-6">
          <h4 className="font-semibold mb-4 text-center">
            Choisissez votre version préférée
          </h4>
          <div className={`grid ${enhancedImages.length === 4 ? 'md:grid-cols-3' : 'md:grid-cols-3'} gap-4`}>
            <div className="space-y-2">
              <p className="text-sm font-medium text-center text-muted-foreground">Original</p>
              <div className="relative">
                <img
                  src={selectedImage || originalImageUrl}
                  alt="Original"
                  className="w-full rounded-lg border-2 border-border"
                />
                <div className="absolute top-2 right-2 bg-background/95 backdrop-blur-sm px-3 py-1 rounded-full">
                  <span className="text-sm font-bold">{iterationCount === 0 ? originalScore : currentScore}/10</span>
                </div>
              </div>
            </div>
            {enhancedImages.map((image: any, idx: number) => (
              <div
                key={idx}
                className="space-y-2 cursor-pointer group"
                onClick={() => !analyzing && selectImage(image)}
              >
                <p className="text-sm font-medium text-center">{image.name}</p>
                <img
                  src={image.url}
                  alt={image.name}
                  className="w-full rounded-lg border-2 border-border group-hover:border-primary transition-smooth"
                />
                {analyzing && (
                  <div className="flex items-center justify-center">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {selectedImage && enhancedImages.length === 0 && (
        <Card className="p-6">
          <h4 className="font-semibold mb-4">Image sélectionnée</h4>
          <div className="space-y-4">
            <img
              src={selectedImage}
              alt="Selected"
              className="w-full rounded-lg border-2 border-primary"
            />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Score actuel</p>
                <p className="text-2xl font-bold text-primary">{currentScore}/10</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Améliorations</p>
                <p className="text-2xl font-bold">{iterationCount}/5</p>
              </div>
            </div>

            {currentExplanation && (
              <div className="bg-muted/50 rounded-lg p-4">
                <h5 className="font-semibold mb-2 text-sm">Analyse</h5>
                <p className="text-sm text-muted-foreground">{currentExplanation}</p>
              </div>
            )}

            {currentAdvice && (
              <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
                <h5 className="font-semibold mb-2 text-sm text-primary">Conseils pour améliorer</h5>
                <p className="text-sm text-muted-foreground">{currentAdvice}</p>
              </div>
            )}

            {canContinue && (
              <Button
                onClick={generateEnhancements}
                disabled={enhancing}
                className="w-full gradient-hero text-white"
              >
                {enhancing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Génération en cours...
                  </>
                ) : (
                  `Continuer l'amélioration (${iterationCount}/5)`
                )}
              </Button>
            )}
            <Button
              onClick={validateImage}
              variant="outline"
              className="w-full"
            >
              Valider et voir le résultat final
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};