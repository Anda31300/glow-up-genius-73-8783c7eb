import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Loader2, ArrowLeft, Search, AlertCircle, CheckCircle2, ChevronDown, Download } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import UploadZone from "@/components/UploadZone";

interface IterationResult {
  iterationNumber: number;
  score: number;
  delta: number;
  theme_relevance: number;
  technical_quality: number;
  aesthetic_appeal: number;
  identity_preservation: number;
  timestamp: string;
}

interface SubCategoryDerivativeResult {
  subCategory: string;
  derivative: string;
  iterations: IterationResult[];
  status: 'improving' | 'plateau' | 'regressing' | 'error';
  plateauAt?: number;
  bestIteration?: number;
  bestScore?: number;
}

interface DiagnosticData {
  categoryTested: string;
  language: string;
  totalTests: number;
  executionTime: string;
  results: SubCategoryDerivativeResult[];
  summary: {
    totalCombinations: number;
    improving: number;
    plateau: number;
    regressing: number;
    avgPlateauIteration: number;
  };
  rawLogs: string[];
}

const AdminDiagnostics = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user, loading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [imageBase64, setImageBase64] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [diagnosticData, setDiagnosticData] = useState<DiagnosticData | null>(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [quickMode, setQuickMode] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'improving' | 'plateau' | 'regressing'>('all');
  const [subCategoryFilter, setSubCategoryFilter] = useState<string>('all');

  // Check admin role with secure RPC
  useEffect(() => {
    if (user) {
      supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      }).then(({ data, error }) => {
        if (error) {
          console.error('Admin check error:', error);
          setIsAdmin(false);
        } else {
          setIsAdmin(!!data);
          if (!data) {
            toast.error("Admin access required");
            navigate('/admin');
          }
        }
      });
    }
  }, [user, navigate]);

  // Show loading while checking auth
  if (loading || (user && isAdmin === null)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  // Access denied
  if (!user || !isAdmin) {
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
    setProgress({ current: 0, total: 0 });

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
          language,
          maxIterations: quickMode ? 3 : 5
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

  const exportToCSV = () => {
    if (!diagnosticData) return;

    const headers = ['Category', 'SubCategory', 'Derivative', 'Iter', 'Score', 'Delta', 'Status', 'Preservation', 'Aesthetic', 'Technical', 'Theme'];
    const rows = diagnosticData.results.flatMap(result =>
      result.iterations.map(iter => [
        diagnosticData.categoryTested,
        result.subCategory,
        result.derivative,
        iter.iterationNumber,
        iter.score.toFixed(2),
        iter.delta.toFixed(2),
        result.status,
        iter.identity_preservation.toFixed(2),
        iter.aesthetic_appeal.toFixed(2),
        iter.technical_quality.toFixed(2),
        iter.theme_relevance.toFixed(2),
      ])
    );

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diagnostic_${diagnosticData.categoryTested}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportRawLogs = () => {
    if (!diagnosticData) return;

    const logs = diagnosticData.rawLogs.join('\n');
    const blob = new Blob([logs], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diagnostic_logs_${diagnosticData.categoryTested}_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (status: string) => {
    if (status === 'improving') {
      return <Badge className="bg-green-600">🟢 Improving</Badge>;
    }
    if (status === 'plateau') {
      return <Badge className="bg-yellow-600">🟡 Plateau</Badge>;
    }
    if (status === 'regressing') {
      return <Badge className="bg-red-600">🔴 Regressing</Badge>;
    }
    return <Badge variant="outline">⚠️ Error</Badge>;
  };

  const getDeltaColor = (delta: number) => {
    if (delta > 0.1) return "text-green-600";
    if (delta >= -0.1) return "text-yellow-600";
    return "text-red-600";
  };

  const getFilteredResults = () => {
    if (!diagnosticData) return [];
    
    let filtered = diagnosticData.results;
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.status === statusFilter);
    }
    
    if (subCategoryFilter !== 'all') {
      filtered = filtered.filter(r => r.subCategory === subCategoryFilter);
    }
    
    return filtered;
  };

  const filteredResults = getFilteredResults();
  const uniqueSubCategories = [...new Set(diagnosticData?.results.map(r => r.subCategory) || [])];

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
            <h1 className="text-3xl font-bold">
              🔍 Multi-Focus Diagnostics {quickMode ? '(⚡ Quick Mode - 3 Iterations)' : '(5 Iterations)'}
            </h1>
            <p className="text-muted-foreground mt-2">
              Test all sub-categories × derivatives to detect score plateaus and regressions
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

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Test Mode</Label>
                <Badge variant="outline" className="text-xs">
                  {quickMode ? '~5-8 min' : '~15-25 min'}
                </Badge>
              </div>
              <Select value={quickMode ? 'quick' : 'full'} onValueChange={(v) => setQuickMode(v === 'quick')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full">
                    🔍 Full Test (5 iterations) - Best accuracy
                  </SelectItem>
                  <SelectItem value="quick">
                    ⚡ Quick Test (3 iterations) - Faster validation
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {quickMode 
                  ? 'Quick mode runs 3 iterations per combination for faster results' 
                  : 'Full mode runs 5 iterations to better detect plateaus'}
              </p>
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
                  Testing all combinations with {quickMode ? 3 : 5} iterations each. 
                  This may take {quickMode ? '5-10' : '15-25'} minutes...
                  {progress.total > 0 && (
                    <div className="mt-2 space-y-1">
                      <Progress value={(progress.current / progress.total) * 100} />
                      <p className="text-sm">
                        {progress.current}/{progress.total} tests ({Math.round((progress.current / progress.total) * 100)}%)
                      </p>
                    </div>
                  )}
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
                <CardTitle className="flex items-center gap-2">
                  📊 Summary
                  {(statusFilter !== 'all' || subCategoryFilter !== 'all') && (
                    <Badge className="bg-primary/20">
                      {filteredResults.length} filtered
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  Category: {diagnosticData.categoryTested} | Total Tests: {diagnosticData.totalTests} | Execution Time: {diagnosticData.executionTime}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Total Combinations</p>
                    <p className="text-2xl font-bold">{diagnosticData.summary.totalCombinations}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">🟢 Improving</p>
                    <p className="text-2xl font-bold text-green-600">
                      {diagnosticData.summary.improving} ({Math.round(diagnosticData.summary.improving / diagnosticData.summary.totalCombinations * 100)}%)
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">🟡 Plateau</p>
                    <p className="text-2xl font-bold text-yellow-600">
                      {diagnosticData.summary.plateau} ({Math.round(diagnosticData.summary.plateau / diagnosticData.summary.totalCombinations * 100)}%)
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">🔴 Regressing</p>
                    <p className="text-2xl font-bold text-red-600">
                      {diagnosticData.summary.regressing} ({Math.round(diagnosticData.summary.regressing / diagnosticData.summary.totalCombinations * 100)}%)
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={exportToCSV} variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                  <Button onClick={exportRawLogs} variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export Raw Logs
                  </Button>
                </div>

                {diagnosticData.summary.avgPlateauIteration > 0 && (
                  <Alert className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>📈 Avg Plateau Iteration</AlertTitle>
                    <AlertDescription>
                      On average, scores plateau at iteration {diagnosticData.summary.avgPlateauIteration.toFixed(1)}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Detailed Results */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  📋 Detailed Results
                  {(statusFilter !== 'all' || subCategoryFilter !== 'all') && (
                    <Badge className="bg-primary/20">
                      {filteredResults.length} filtered
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 mb-4 items-center">
                  <div className="space-y-2">
                    <Label>Filter by Status</Label>
                    <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All ({diagnosticData.results.length})</SelectItem>
                        <SelectItem value="improving">🟢 Improving ({diagnosticData.summary.improving})</SelectItem>
                        <SelectItem value="plateau">🟡 Plateau ({diagnosticData.summary.plateau})</SelectItem>
                        <SelectItem value="regressing">🔴 Regressing ({diagnosticData.summary.regressing})</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Filter by Sub-category</Label>
                    <Select value={subCategoryFilter} onValueChange={setSubCategoryFilter}>
                      <SelectTrigger className="w-[200px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Sub-categories</SelectItem>
                        {uniqueSubCategories.map(sub => (
                          <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {(statusFilter !== 'all' || subCategoryFilter !== 'all') && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setStatusFilter('all');
                        setSubCategoryFilter('all');
                      }}
                      className="mt-6"
                    >
                      Clear Filters
                    </Button>
                  )}
                  
                  <div className="ml-auto mt-6">
                    <Badge variant="outline" className="text-sm">
                      Showing {filteredResults.length} of {diagnosticData.results.length} results
                    </Badge>
                  </div>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sub-category × Derivative</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-center">Best Score (Iter)</TableHead>
                      <TableHead className="text-center">Plateau At</TableHead>
                      <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                     <TableBody>
                      {filteredResults.length > 0 ? (
                        filteredResults.map((result, idx) => (
                          <Collapsible key={idx} asChild>
                        <>
                          <TableRow>
                            <TableCell className="font-medium">
                              <strong>{result.subCategory}</strong> × {result.derivative}
                            </TableCell>
                            <TableCell className="text-center">
                              {getStatusBadge(result.status)}
                            </TableCell>
                            <TableCell className="text-center">
                              {result.bestScore?.toFixed(2)} (Iter {result.bestIteration})
                            </TableCell>
                            <TableCell className="text-center">
                              {result.plateauAt ? `Iter ${result.plateauAt}` : 'N/A'}
                            </TableCell>
                            <TableCell className="text-center">
                              <CollapsibleTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <ChevronDown className="w-4 h-4" />
                                </Button>
                              </CollapsibleTrigger>
                            </TableCell>
                          </TableRow>
                          <CollapsibleContent asChild>
                            <TableRow>
                              <TableCell colSpan={5}>
                                <div className="p-4 bg-muted/50 rounded-lg">
                                  <h4 className="font-semibold mb-2">Iteration Details:</h4>
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Iter</TableHead>
                                        <TableHead>Score</TableHead>
                                        <TableHead>Delta</TableHead>
                                        <TableHead>Preservation</TableHead>
                                        <TableHead>Aesthetic</TableHead>
                                        <TableHead>Technical</TableHead>
                                        <TableHead>Theme</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {result.iterations.map((iter) => (
                                        <TableRow key={iter.iterationNumber}>
                                          <TableCell>{iter.iterationNumber}</TableCell>
                                          <TableCell className="font-semibold">{iter.score.toFixed(2)}</TableCell>
                                          <TableCell className={`font-semibold ${getDeltaColor(iter.delta)}`}>
                                            {iter.delta > 0 ? '+' : ''}{iter.delta.toFixed(2)}
                                          </TableCell>
                                          <TableCell>{iter.identity_preservation.toFixed(1)}</TableCell>
                                          <TableCell>{iter.aesthetic_appeal.toFixed(1)}</TableCell>
                                          <TableCell>{iter.technical_quality.toFixed(1)}</TableCell>
                                          <TableCell>{iter.theme_relevance.toFixed(1)}</TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </div>
                              </TableCell>
                            </TableRow>
                          </CollapsibleContent>
                        </>
                          </Collapsible>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                            No results match the current filters
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle>💡 Recommendations</AlertTitle>
              <AlertDescription>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  {diagnosticData.summary.regressing > 0 && (
                    <li className="text-red-600">
                      ⚠️ {diagnosticData.summary.regressing} combinations show regressions → Review intensityMatrix
                    </li>
                  )}
                  {diagnosticData.summary.plateau > 0 && (
                    <li className="text-yellow-600">
                      ⚠️ {diagnosticData.summary.plateau} combinations plateau early → Consider increasing modifications for later iterations
                    </li>
                  )}
                  {diagnosticData.summary.improving > diagnosticData.summary.totalCombinations * 0.6 && (
                    <li className="text-green-600">
                      ✅ Good calibration: {Math.round(diagnosticData.summary.improving / diagnosticData.summary.totalCombinations * 100)}% combinations still improving at iteration 5
                    </li>
                  )}
                </ul>
              </AlertDescription>
            </Alert>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDiagnostics;
