import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Eye } from "lucide-react";
import { ImageViewer } from "@/components/ImageViewer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AnalysisResult {
  iteration: number;
  score: number;
  delta: number;
  imageUrl: string;
  subCategory: string;
  derivative: string;
  mode: string;
  explanation: string;
  advice?: string;
}

interface DiagnosticImageAnalyzerProps {
  jobId: string;
}

export const DiagnosticImageAnalyzer: React.FC<DiagnosticImageAnalyzerProps> = ({ jobId }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [iterations, setIterations] = useState<AnalysisResult[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    loadIterations();
  }, [jobId]);

  const loadIterations = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('diagnostic_iterations')
        .select('*')
        .eq('job_id', jobId)
        .order('created_at', { ascending: true })
        .limit(20);

      if (error) throw error;

      if (data) {
        setIterations(data.map(iter => ({
          iteration: iter.iteration,
          score: iter.score,
          delta: iter.delta,
          imageUrl: iter.image_path,
          subCategory: iter.sub_category,
          derivative: iter.derivative,
          mode: iter.mode,
          explanation: iter.explanation || '',
          advice: iter.advice || undefined
        })));
      }
    } catch (error: unknown) {
      toast.error('Failed to load iterations: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (iterations.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground text-center">No iterations found for this job</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Visual Analysis</CardTitle>
        <CardDescription>
          Review images and their scores from diagnostic job {jobId.slice(0, 8)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {iterations.map((iter, idx) => (
            <div
              key={idx}
              className="relative group border rounded-lg overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => setSelectedImage(iter.imageUrl)}
            >
              <img
                src={iter.imageUrl}
                alt={`Diagnostic iteration ${iter.iteration} result`}
                loading="lazy"
                decoding="async"
                className="w-full h-40 object-cover"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Eye className="w-8 h-8 text-white" />
              </div>
              <div className="p-2 bg-card">
                <p className="text-xs font-medium">
                  {iter.subCategory} - {iter.derivative}
                </p>
                <p className="text-xs text-muted-foreground">
                  {iter.mode} • Iter {iter.iteration}
                </p>
                <p className="text-sm font-bold mt-1">
                  Score: {iter.score.toFixed(2)}
                  {iter.delta !== 0 && (
                    <span className={iter.delta > 0 ? "text-green-600" : "text-red-600"}>
                      {" "}({iter.delta > 0 ? "+" : ""}{iter.delta.toFixed(2)})
                    </span>
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>

        {selectedImage && (
          <ImageViewer
            src={selectedImage}
            alt="Diagnostic iteration"
          />
        )}
      </CardContent>
    </Card>
  );
};
