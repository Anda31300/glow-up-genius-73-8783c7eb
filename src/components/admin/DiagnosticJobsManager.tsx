import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, Play, XCircle } from "lucide-react";

interface JobInfo {
  status: string;
  category: string;
  progress: { current: number; total: number };
  quickMode: boolean;
  startedAt: number;
}

interface DiagnosticJobsManagerProps {
  activeJobs: Map<string, JobInfo>;
  onResumeJob: (jobId: string) => void;
  onCancelJob: (jobId: string) => void;
}

export const DiagnosticJobsManager: React.FC<DiagnosticJobsManagerProps> = ({
  activeJobs,
  onResumeJob,
  onCancelJob,
}) => {
  if (activeJobs.size === 0) return null;

  return (
    <Card className="border-primary/20">
      <CardContent className="pt-6">
        <h3 className="font-semibold mb-4">
          Active Diagnostics ({activeJobs.size}/4)
        </h3>
        <div className="space-y-3">
          {Array.from(activeJobs.entries()).map(([jobId, job]) => {
            const progressPercent = job.progress.total > 0 
              ? (job.progress.current / job.progress.total) * 100 
              : 0;
            const duration = Math.floor((Date.now() - job.startedAt) / 60000);
            
            return (
              <div
                key={jobId}
                className="p-4 border rounded-lg bg-card space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                      <span className="font-medium">{job.category}</span>
                      <Badge variant="outline" className="text-xs">
                        {job.quickMode ? "Quick" : "Full"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Job: {jobId.slice(0, 8)}... • {duration}min
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onResumeJob(jobId)}
                    >
                      <Play className="w-3 h-3 mr-1" />
                      Resume
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => onCancelJob(jobId)}
                    >
                      <XCircle className="w-3 h-3 mr-1" />
                      Cancel
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span>Progress</span>
                    <span className="text-muted-foreground">
                      {job.progress.current}/{job.progress.total}
                    </span>
                  </div>
                  <Progress value={progressPercent} className="h-2" />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
