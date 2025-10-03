import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, Search, AlertCircle, CheckCircle2, AlertTriangle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import UploadZone from "@/components/UploadZone";

interface DiagnosticResult {
  subCategory: string;
  originalScore: number;
  variantScore: number | null;
  delta: number | null;
  status: string;
  error?: string;
}

interface DiagnosticData {
  categoryTested: string;
  language: string;
  originalScore: number;
  results: DiagnosticResult[];
  summary: {
    total: number;
    successful: number;
    improved: number;
    regression: number;
    stagnation: number;
    problematic: string[];
  };
}

const AdminDiagnostics = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [imageBase64, setImageBase64] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [diagnosticData, setDiagnosticData] = useState<DiagnosticData | null>(null);

  // Load user profile
  useEffect(() => {
    if (user) {
      supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
        .then(({ data }) => setProfile(data));
    }
  }, [user]);

  // Show loading while checking auth
  if (loading || (user && !profile)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  // Check if user is admin
  if (!user || profile?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Alert className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            You need admin privileges to access this page.
          </AlertDescription>
          <Button onClick={() => navigate('/admin')} className="mt-4">
            Back to Admin
          </Button>
        </Alert>
      </div>
    );
  }

  const categories = [
    'Selfie/Portrait',
    'Couple/Group',
    'Fashion/Outfit',
    'Food/Beverage',
    'Products',
    'Creative Art',
    'Nature/Landscape',
    'Architecture',
    'Events',
    'Sports/Fitness',
    'Pets/Animals',
    'Ads/Marketing'
  ];

  const handleImageUpload = (base64: string) => {
    setImageBase64(base64);
    setDiagnosticData(null);
  };

  const runDiagnostic = async () => {
    if (!imageBase64 || !selectedCategory) {
      toast.error("Please upload an image and select a category");
      return;
    }

    setIsLoading(true);
    setDiagnosticData(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast.error("Session expired. Please log in again.");
        return;
      }

      const { data, error } = await supabase.functions.invoke('diagnose-focus', {
        body: {
          imageBase64: imageBase64.split(',')[1],
          category: selectedCategory,
          language
        },
        headers: {
          authorization: `Bearer ${sessionData.session.access_token}`
        }
      });

      if (error) {
        console.error('Diagnostic error:', error);
        toast.error("Diagnostic failed: " + error.message);
        return;
      }

      setDiagnosticData(data);
      toast.success("Diagnostic complete!");

    } catch (error: any) {
      console.error('Diagnostic exception:', error);
      toast.error("Diagnostic failed: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getDeltaColor = (delta: number | null) => {
    if (delta === null) return "text-muted-foreground";
    if (delta > 0.2) return "text-green-600";
    if (delta >= -0.2) return "text-yellow-600";
    return "text-red-600";
  };

  const getStatusBadge = (status: string) => {
    if (status.includes('Improved')) {
      return <Badge variant="default" className="bg-green-600">✅ Improved</Badge>;
    }
    if (status.includes('Stagnation')) {
      return <Badge variant="secondary">⚠️ Stagnation</Badge>;
    }
    if (status.includes('Regression')) {
      return <Badge variant="destructive">❌ Regression</Badge>;
    }
    return <Badge variant="outline">{status}</Badge>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate('/admin')}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Admin
            </Button>
            <h1 className="text-3xl font-bold">🔍 Multi-Focus Diagnostics</h1>
            <p className="text-muted-foreground mt-2">
              Test all sub-categories to identify which ones cause score regressions
            </p>
          </div>
        </div>

        {/* Upload & Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>1. Upload & Configuration</CardTitle>
            <CardDescription>
              Upload an image and select the main category to test
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Upload Image</Label>
              <UploadZone onUpload={handleImageUpload} />
            </div>

            <div className="space-y-2">
              <Label>Select Category</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a category..." />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={runDiagnostic}
              disabled={!imageBase64 || !selectedCategory || isLoading}
              className="w-full gradient-hero text-white"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Running Diagnostic...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Launch Diagnostic
                </>
              )}
            </Button>

            {isLoading && (
              <Alert>
                <Loader2 className="h-4 w-4 animate-spin" />
                <AlertTitle>Diagnostic in Progress</AlertTitle>
                <AlertDescription>
                  Testing all sub-categories. This may take 30-60 seconds...
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {diagnosticData && (
          <>
            {/* Summary */}
            <Card>
              <CardHeader>
                <CardTitle>📊 Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Total Tested</p>
                    <p className="text-2xl font-bold">{diagnosticData.summary.total}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">✅ Improvements</p>
                    <p className="text-2xl font-bold text-green-600">
                      {diagnosticData.summary.improved} ({Math.round(diagnosticData.summary.improved / diagnosticData.summary.successful * 100)}%)
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">⚠️ Stagnations</p>
                    <p className="text-2xl font-bold text-yellow-600">
                      {diagnosticData.summary.stagnation} ({Math.round(diagnosticData.summary.stagnation / diagnosticData.summary.successful * 100)}%)
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">❌ Regressions</p>
                    <p className="text-2xl font-bold text-red-600">
                      {diagnosticData.summary.regression} ({Math.round(diagnosticData.summary.regression / diagnosticData.summary.successful * 100)}%)
                    </p>
                  </div>
                </div>

                {diagnosticData.summary.problematic.length > 0 && (
                  <Alert variant="destructive" className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>🔴 Problematic Sub-categories</AlertTitle>
                    <AlertDescription>
                      {diagnosticData.summary.problematic.join(', ')}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Detailed Results Table */}
            <Card>
              <CardHeader>
                <CardTitle>📋 Detailed Results</CardTitle>
                <CardDescription>
                  Category: {diagnosticData.categoryTested} | Original Score: {diagnosticData.originalScore.toFixed(2)}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sub-category</TableHead>
                      <TableHead className="text-center">Original Score</TableHead>
                      <TableHead className="text-center">Variant Score</TableHead>
                      <TableHead className="text-center">Delta</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {diagnosticData.results.map((result, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">{result.subCategory}</TableCell>
                        <TableCell className="text-center">
                          {result.originalScore?.toFixed(2) || 'N/A'}
                        </TableCell>
                        <TableCell className="text-center">
                          {result.variantScore?.toFixed(2) || 'N/A'}
                        </TableCell>
                        <TableCell className={`text-center font-semibold ${getDeltaColor(result.delta)}`}>
                          {result.delta !== null ? (result.delta > 0 ? '+' : '') + result.delta.toFixed(2) : 'N/A'}
                        </TableCell>
                        <TableCell className="text-center">
                          {getStatusBadge(result.status)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle>💡 Recommendations</AlertTitle>
              <AlertDescription>
                {diagnosticData.summary.regression > 0 ? (
                  <p>
                    The problem is not isolated to "Background". {diagnosticData.summary.regression} sub-categories show regressions.
                    Consider implementing a <strong>global improvement</strong> to generation prompts.
                  </p>
                ) : (
                  <p>
                    Excellent! All sub-categories show improvements. The current prompt strategy is working well.
                  </p>
                )}
              </AlertDescription>
            </Alert>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDiagnostics;
