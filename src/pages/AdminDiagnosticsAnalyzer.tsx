import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, ArrowLeft } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { DiagnosticImageAnalyzer } from "@/components/admin/DiagnosticImageAnalyzer";

const AdminDiagnosticsAnalyzer = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [jobData, setJobData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setIsLoading(false);
        navigate('/auth');
        return;
      }

      const { data, error } = await supabase.rpc('has_role', {
        _user_id: session.user.id,
        _role: 'admin'
      });

      if (error || !data) {
        setIsLoading(false);
        navigate('/admin');
        return;
      }

      setIsAdmin(true);
      setIsLoading(false);
    };

    checkAdmin();
  }, []);

  useEffect(() => {
    if (!jobId || !isAdmin) return;

    const loadJob = async () => {
      try {
        const { data, error } = await supabase
          .from('diagnostic_jobs')
          .select('*')
          .eq('id', jobId)
          .single();

        if (error) throw error;
        setJobData(data);
      } catch (error: unknown) {
        toast.error('Failed to load job: ' + (error instanceof Error ? error.message : String(error)));
        navigate('/admin/diagnostics');
      }
    };

    loadJob();
  }, [jobId, isAdmin]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!jobId) {
    navigate('/admin/diagnostics');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        <div>
          <Button
            variant="ghost"
            onClick={() => navigate('/admin/diagnostics')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Diagnostics
          </Button>
          <h1 className="text-3xl font-bold">
            📊 Diagnostic Analysis
          </h1>
          {jobData && (
            <p className="text-muted-foreground mt-2">
              Category: {jobData.category} • Status: {jobData.status} • Language: {jobData.language}
            </p>
          )}
        </div>

        {jobId && <DiagnosticImageAnalyzer jobId={jobId} />}
      </div>
    </div>
  );
};

export default AdminDiagnosticsAnalyzer;
