import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  ArrowLeft, Brain, Bug, Lightbulb, Eye, BarChart3, Wand2,
  Settings2, Play, Loader2, Check, X, AlertTriangle
} from "lucide-react";

// Types
interface FeedbackRow {
  id: string;
  feedback_type: string;
  bug_category: string | null;
  description: string | null;
  variant_scores: Record<string, number> | null;
  image_url: string | null;
  original_image_url: string | null;
  auto_flagged: boolean;
  status: string;
  admin_notes: string | null;
  oracle_response: Record<string, unknown> | null;
  applied_option: string | null;
  sse_request_body: Record<string, unknown>;
  created_at: string;
}

interface OverrideRow {
  id: string;
  override_key: string;
  override_value: unknown;
  scope_category: string | null;
  scope_subcategory: string | null;
  scope_derivative: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

interface OracleResponse {
  analysis?: string;
  optionA?: { label: string; description: string; overrides?: Array<{ key: string; value: number; scope: Record<string, string | null> }>; expectedImpact?: string };
  optionB?: { label: string; description: string; file?: string; diffSuggestion?: string; expectedImpact?: string };
  optionC?: { label: string; type?: string; description: string; expectedImpact?: string };
}

// Supabase untyped table helper
const untypedFrom = (table: string) =>
  (supabase as unknown as { from: (t: string) => ReturnType<typeof supabase.from> }).from(table);

const AdminOracle = () => {
  const { user, initialized } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Tab 1: Feedback
  const [feedbacks, setFeedbacks] = useState<FeedbackRow[]>([]);
  const [feedbackStats, setFeedbackStats] = useState({ pending: 0, bugs: 0, suggestions: 0, autoFlagged: 0 });

  // Tab 3: Oracle
  const [selectedFeedbackId, setSelectedFeedbackId] = useState<string>(searchParams.get('feedback') || '');
  const [oracleLoading, setOracleLoading] = useState(false);
  const [oracleResult, setOracleResult] = useState<OracleResponse | null>(null);

  // Tab 4: Overrides
  const [overrides, setOverrides] = useState<OverrideRow[]>([]);
  const [newOverrideKey, setNewOverrideKey] = useState('');
  const [newOverrideValue, setNewOverrideValue] = useState('');
  const [newOverrideCategory, setNewOverrideCategory] = useState('');
  const [newOverrideDesc, setNewOverrideDesc] = useState('');

  // Tab 5: Sandbox
  const [sandboxLoading, setSandboxLoading] = useState(false);
  const [sandboxBlurBoost, setSandboxBlurBoost] = useState(0.20);
  const [sandboxGroupMin, setSandboxGroupMin] = useState(0.65);
  const [sandboxPrompt, setSandboxPrompt] = useState('');
  const [sandboxResult, setSandboxResult] = useState<{ url: string; scores: Record<string, number> } | null>(null);

  // Admin check
  useEffect(() => {
    if (!initialized) return;
    if (!user) { navigate("/auth"); return; }

    const checkAdmin = async () => {
      try {
        const { data, error } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
        if (error) throw error;
        if (!data) { toast.error("Admin access required"); navigate("/"); return; }
        setIsAdmin(true);
        loadFeedbacks();
        loadOverrides();
      } catch (err) {
        console.error('[AdminOracle] Auth error:', err);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    checkAdmin();
  }, [user, initialized, navigate]);

  const loadFeedbacks = async () => {
    const { data, error } = await untypedFrom('user_feedback')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) { console.error('[AdminOracle] Load feedbacks error:', error); return; }
    const rows = (data || []) as FeedbackRow[];
    setFeedbacks(rows);
    setFeedbackStats({
      pending: rows.filter(f => f.status === 'pending').length,
      bugs: rows.filter(f => f.feedback_type === 'bug').length,
      suggestions: rows.filter(f => f.feedback_type === 'suggestion').length,
      autoFlagged: rows.filter(f => f.auto_flagged).length,
    });
  };

  const loadOverrides = async () => {
    const { data, error } = await untypedFrom('system_overrides')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) { console.error('[AdminOracle] Load overrides error:', error); return; }
    setOverrides((data || []) as OverrideRow[]);
  };

  const updateFeedbackStatus = async (id: string, status: string) => {
    const updateData: Record<string, unknown> = { status };
    if (status === 'resolved') updateData.resolved_at = new Date().toISOString();

    const { error } = await untypedFrom('user_feedback').update(updateData).eq('id', id);
    if (error) { toast.error('Failed to update status'); return; }
    toast.success(`Status updated to ${status}`);
    loadFeedbacks();
  };

  const consultOracle = async () => {
    const feedback = feedbacks.find(f => f.id === selectedFeedbackId);
    if (!feedback) { toast.error('Select a feedback first'); return; }

    setOracleLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('consult-oracle', {
        body: {
          feedbackId: feedback.id,
          sseRequestBody: feedback.sse_request_body,
          variantScores: feedback.variant_scores,
          description: feedback.description,
          bugCategory: feedback.bug_category,
        }
      });

      if (error) throw error;
      setOracleResult(data as OracleResponse);
      loadFeedbacks(); // Refresh to get saved oracle_response
    } catch (err) {
      console.error('[AdminOracle] Oracle error:', err);
      toast.error('Oracle consultation failed');
    } finally {
      setOracleLoading(false);
    }
  };

  const applyOptionA = async (option: OracleResponse['optionA']) => {
    if (!option?.overrides) return;

    for (const override of option.overrides) {
      const { error } = await untypedFrom('system_overrides').insert({
        override_key: override.key,
        override_value: override.value,
        scope_category: override.scope?.category || null,
        scope_subcategory: override.scope?.subcategory || null,
        scope_derivative: override.scope?.derivative || null,
        description: option.description,
        source_feedback_id: selectedFeedbackId,
        created_by: user?.id,
      });
      if (error) { toast.error(`Failed to create override: ${override.key}`); return; }
    }

    await untypedFrom('user_feedback')
      .update({ applied_option: 'A', status: 'resolved', resolved_at: new Date().toISOString() })
      .eq('id', selectedFeedbackId);

    toast.success('Option A applied — overrides created');
    loadOverrides();
    loadFeedbacks();
  };

  const createOverride = async () => {
    if (!newOverrideKey || !newOverrideValue) { toast.error('Key and value required'); return; }

    const parsedValue = Number(newOverrideValue);
    const value = isNaN(parsedValue) ? newOverrideValue : parsedValue;

    const { error } = await untypedFrom('system_overrides').insert({
      override_key: newOverrideKey,
      override_value: value,
      scope_category: newOverrideCategory || null,
      scope_subcategory: null,
      scope_derivative: null,
      description: newOverrideDesc || null,
      created_by: user?.id,
    });

    if (error) { toast.error('Failed to create override'); return; }
    toast.success('Override created');
    setNewOverrideKey('');
    setNewOverrideValue('');
    setNewOverrideCategory('');
    setNewOverrideDesc('');
    loadOverrides();
  };

  // 3.2: Sandbox replay — pre-fill prompt when feedback changes
  useEffect(() => {
    if (selectedFeedbackId) {
      const fb = feedbacks.find(f => f.id === selectedFeedbackId);
      if (fb?.sse_request_body) {
        setSandboxPrompt((fb.sse_request_body.dynamicPrompt as string) || '');
        setSandboxResult(null);
      }
    }
  }, [selectedFeedbackId, feedbacks]);

  const handleSandboxReplay = async () => {
    if (!selectedFeedback) return;

    // SANDBOX DATA safety: verify sse_request_body has base image data
    const reqBody = selectedFeedback.sse_request_body;
    if (!reqBody?.imageData && !reqBody?.imageUrl) {
      toast.error('No image data in SSE request body — cannot replay');
      return;
    }

    setSandboxLoading(true);
    setSandboxResult(null);
    try {
      const replayBody: Record<string, unknown> = {
        ...reqBody,
        sandboxMode: true,
        sandboxOverrides: {
          BLUR_BOOST_AMOUNT: sandboxBlurBoost,
          GROUP_MIN_STRENGTH: sandboxGroupMin,
        },
      };
      if (sandboxPrompt) {
        replayBody.dynamicPrompt = sandboxPrompt;
      }

      const session = await supabase.auth.getSession();
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/enhance-image`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.data.session?.access_token}`,
          },
          body: JSON.stringify(replayBody),
        }
      );

      // Parse SSE stream for results
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let resultUrl = '';
      let resultScores: Record<string, number> = {};

      if (reader) {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          const text = decoder.decode(value, { stream: true });
          for (const line of text.split('\n')) {
            if (!line.startsWith('data: ')) continue;
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'variant' && data.url) {
                resultUrl = data.url;
                resultScores = (data.scores as Record<string, number>) || {};
              }
            } catch { /* skip non-JSON lines */ }
          }
        }
      }

      if (resultUrl) {
        setSandboxResult({ url: resultUrl, scores: resultScores });
        toast.success('Sandbox replay complete');
      } else {
        toast.error('No variant generated in sandbox');
      }
    } catch (err) {
      console.error('[Sandbox] Replay error:', err);
      toast.error('Sandbox replay failed');
    } finally {
      setSandboxLoading(false);
    }
  };

  // 3.3: Option B — GitHub commit via edge function
  const applyOptionB = async (option: OracleResponse['optionB']) => {
    if (!option?.file || !option?.diffSuggestion) {
      toast.error('Option B missing file or diff suggestion');
      return;
    }
    try {
      const { data, error } = await supabase.functions.invoke('github-commit', {
        body: {
          filePath: option.file,
          content: option.diffSuggestion,
          commitMessage: `[ORACLE-FIX] ${option.description || 'Oracle suggestion'}`,
          feedbackId: selectedFeedbackId,
        }
      });
      if (error) throw error;
      const commitSha = (data as Record<string, string>)?.commitSha;
      toast.success(`Commit pushed: ${commitSha?.slice(0, 7) || 'OK'}`);

      // Mark feedback as resolved with Option B
      await untypedFrom('user_feedback')
        .update({ applied_option: 'B', status: 'resolved', resolved_at: new Date().toISOString() })
        .eq('id', selectedFeedbackId);

      loadFeedbacks();
    } catch (err) {
      console.error('[AdminOracle] GitHub commit error:', err);
      toast.error('GitHub commit failed');
    }
  };

  const toggleOverride = async (id: string, currentActive: boolean) => {
    const { error } = await untypedFrom('system_overrides')
      .update({ is_active: !currentActive, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) { toast.error('Failed to toggle override'); return; }
    loadOverrides();
  };

  const deleteOverride = async (id: string) => {
    const { error } = await untypedFrom('system_overrides').delete().eq('id', id);
    if (error) { toast.error('Failed to delete override'); return; }
    toast.success('Override deleted');
    loadOverrides();
  };

  if (loading || !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const selectedFeedback = feedbacks.find(f => f.id === selectedFeedbackId);

  const KNOWN_OVERRIDE_KEYS = [
    'BLUR_BOOST_AMOUNT', 'BLUR_BOOST_MAX_CAP', 'GROUP_MIN_STRENGTH',
    'OUTPAINTING_MIN_STRENGTH', 'MASTER_CANVAS_MAX_STRENGTH',
    'WATERMARK_OPACITY', 'WATERMARK_ROTATION',
  ];

  return (
    <div className="min-h-screen p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <Brain className="w-6 h-6 text-purple-500" />
        <h1 className="text-xl font-bold">Nexus Oracle Dashboard</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        <Card className="p-3 text-center">
          <p className="text-xs text-muted-foreground">Pending</p>
          <p className="text-lg font-bold text-amber-500">{feedbackStats.pending}</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-xs text-muted-foreground">Bugs</p>
          <p className="text-lg font-bold text-red-500">{feedbackStats.bugs}</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-xs text-muted-foreground">Ideas</p>
          <p className="text-lg font-bold text-blue-500">{feedbackStats.suggestions}</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-xs text-muted-foreground">Auto</p>
          <p className="text-lg font-bold text-purple-500">{feedbackStats.autoFlagged}</p>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="feedback" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="feedback" className="text-xs">Feedback</TabsTrigger>
          <TabsTrigger value="visual" className="text-xs">Visual</TabsTrigger>
          <TabsTrigger value="oracle" className="text-xs">Oracle</TabsTrigger>
          <TabsTrigger value="overrides" className="text-xs">Overrides</TabsTrigger>
          <TabsTrigger value="sandbox" className="text-xs">Sandbox</TabsTrigger>
        </TabsList>

        {/* TAB 1: Feedback Hub */}
        <TabsContent value="feedback" className="space-y-4">
          {feedbacks.length === 0 ? (
            <Card className="p-8 text-center text-muted-foreground">No feedback yet</Card>
          ) : (
            <div className="space-y-3">
              {feedbacks.map(fb => (
                <Card key={fb.id} className={`p-4 space-y-2 ${fb.auto_flagged ? 'border-purple-500/50' : ''}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {fb.feedback_type === 'bug' ? <Bug className="w-4 h-4 text-red-500" /> : <Lightbulb className="w-4 h-4 text-amber-500" />}
                      <Badge variant={fb.feedback_type === 'bug' ? 'destructive' : 'secondary'}>
                        {fb.feedback_type}
                      </Badge>
                      {fb.bug_category && <Badge variant="outline">{fb.bug_category}</Badge>}
                      {fb.auto_flagged && <Badge className="bg-purple-500/20 text-purple-500">auto</Badge>}
                    </div>
                    <Select value={fb.status} onValueChange={(v) => updateFeedbackStatus(fb.id, v)}>
                      <SelectTrigger className="w-32 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="investigating">Investigating</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="dismissed">Dismissed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {fb.description && <p className="text-sm text-muted-foreground">{fb.description}</p>}
                  <Textarea
                    placeholder="Admin notes..."
                    defaultValue={fb.admin_notes || ''}
                    rows={1}
                    className="text-xs mt-1"
                    onBlur={async (e) => {
                      const val = e.target.value.trim();
                      if (val !== (fb.admin_notes || '')) {
                        await untypedFrom('user_feedback')
                          .update({ admin_notes: val || null })
                          .eq('id', fb.id);
                        toast.success('Notes saved');
                      }
                    }}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{new Date(fb.created_at).toLocaleString()}</span>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm"><Eye className="w-3 h-3 mr-1" />Replay</Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg max-h-[80vh] overflow-auto">
                          <DialogHeader><DialogTitle>SSE Request Body</DialogTitle></DialogHeader>
                          <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-96">
                            {JSON.stringify(fb.sse_request_body, null, 2)}
                          </pre>
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => { setSelectedFeedbackId(fb.id); }}
                      >
                        <Brain className="w-3 h-3 mr-1" />Oracle
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TAB 2: Visual Comparison */}
        <TabsContent value="visual" className="space-y-4">
          <Select value={selectedFeedbackId} onValueChange={setSelectedFeedbackId}>
            <SelectTrigger><SelectValue placeholder="Select feedback..." /></SelectTrigger>
            <SelectContent>
              {feedbacks.map(fb => (
                <SelectItem key={fb.id} value={fb.id}>
                  [{fb.feedback_type}] {fb.bug_category || 'suggestion'} — {new Date(fb.created_at).toLocaleDateString()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedFeedback && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-medium mb-1 text-center">Original</p>
                  {selectedFeedback.original_image_url ? (
                    <img src={selectedFeedback.original_image_url} alt="Original" className="w-full rounded-lg border" />
                  ) : (
                    <div className="w-full aspect-square bg-muted rounded-lg flex items-center justify-center text-xs text-muted-foreground">No image</div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium mb-1 text-center">Variant</p>
                  {selectedFeedback.image_url ? (
                    <img src={selectedFeedback.image_url} alt="Variant" className="w-full rounded-lg border" />
                  ) : (
                    <div className="w-full aspect-square bg-muted rounded-lg flex items-center justify-center text-xs text-muted-foreground">No image</div>
                  )}
                </div>
              </div>

              {selectedFeedback.variant_scores && (
                <Card className="p-4">
                  <h4 className="text-sm font-semibold mb-2">Quantum Scores</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {Object.entries(selectedFeedback.variant_scores).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-muted-foreground">{key.replace(/_/g, ' ')}</span>
                        <span className="font-mono">{typeof value === 'number' ? value.toFixed(1) : String(value)}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        {/* TAB 3: Consult Oracle */}
        <TabsContent value="oracle" className="space-y-4">
          <div className="flex gap-2">
            <Select value={selectedFeedbackId} onValueChange={setSelectedFeedbackId}>
              <SelectTrigger className="flex-1"><SelectValue placeholder="Select feedback..." /></SelectTrigger>
              <SelectContent>
                {feedbacks.map(fb => (
                  <SelectItem key={fb.id} value={fb.id}>
                    [{fb.feedback_type}] {fb.bug_category || 'suggestion'} — {new Date(fb.created_at).toLocaleDateString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={consultOracle} disabled={!selectedFeedbackId || oracleLoading}>
              {oracleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
              <span className="ml-2">Consult</span>
            </Button>
          </div>

          {/* Show cached oracle response from selected feedback */}
          {(oracleResult || selectedFeedback?.oracle_response) && (
            <div className="space-y-3">
              {(() => {
                const result = (oracleResult || selectedFeedback?.oracle_response) as OracleResponse;
                return (
                  <>
                    {result.analysis && (
                      <Card className="p-4 bg-muted/50">
                        <p className="text-sm font-medium mb-1">Analysis</p>
                        <p className="text-sm text-muted-foreground">{result.analysis}</p>
                      </Card>
                    )}

                    {/* Option A: Hotfix DB */}
                    {result.optionA && (
                      <Card className="p-4 border-green-500/30">
                        <div className="flex items-center justify-between mb-2">
                          <Badge className="bg-green-500/20 text-green-600">A: {result.optionA.label}</Badge>
                          <Button size="sm" variant="outline" onClick={() => applyOptionA(result.optionA)}>
                            <Check className="w-3 h-3 mr-1" />Apply
                          </Button>
                        </div>
                        <p className="text-sm">{result.optionA.description}</p>
                        {result.optionA.overrides && (
                          <pre className="text-xs mt-2 bg-muted p-2 rounded">
                            {JSON.stringify(result.optionA.overrides, null, 2)}
                          </pre>
                        )}
                        {result.optionA.expectedImpact && (
                          <p className="text-xs text-muted-foreground mt-1">Impact: {result.optionA.expectedImpact}</p>
                        )}
                      </Card>
                    )}

                    {/* Option B: GitHub Commit */}
                    {result.optionB && (
                      <Card className="p-4 border-blue-500/30">
                        <div className="flex items-center justify-between mb-2">
                          <Badge className="bg-blue-500/20 text-blue-600">B: {result.optionB.label}</Badge>
                          <Button size="sm" variant="outline" onClick={() => applyOptionB(result.optionB)}>
                            <Check className="w-3 h-3 mr-1" />Apply
                          </Button>
                        </div>
                        <p className="text-sm">{result.optionB.description}</p>
                        {result.optionB.file && (
                          <p className="text-xs font-mono mt-1 text-muted-foreground">File: {result.optionB.file}</p>
                        )}
                        {result.optionB.diffSuggestion && (
                          <pre className="text-xs mt-2 bg-muted p-2 rounded">{result.optionB.diffSuggestion}</pre>
                        )}
                      </Card>
                    )}

                    {/* Option C: Test/Guardrail */}
                    {result.optionC && (
                      <Card className="p-4 border-amber-500/30">
                        <div className="flex items-center justify-between mb-2">
                          <Badge className="bg-amber-500/20 text-amber-600">C: {result.optionC.label}</Badge>
                          <Badge variant="outline">{result.optionC.type || 'guardrail'}</Badge>
                        </div>
                        <p className="text-sm">{result.optionC.description}</p>
                      </Card>
                    )}
                  </>
                );
              })()}
            </div>
          )}
        </TabsContent>

        {/* TAB 4: Overrides Manager */}
        <TabsContent value="overrides" className="space-y-4">
          {/* Create override form */}
          <Card className="p-4 space-y-3">
            <h4 className="text-sm font-semibold">New Override</h4>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Key</Label>
                <Select value={newOverrideKey} onValueChange={setNewOverrideKey}>
                  <SelectTrigger><SelectValue placeholder="Select key..." /></SelectTrigger>
                  <SelectContent>
                    {KNOWN_OVERRIDE_KEYS.map(k => (
                      <SelectItem key={k} value={k}>{k}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Value</Label>
                <Input value={newOverrideValue} onChange={e => setNewOverrideValue(e.target.value)} placeholder="0.18" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Category scope (optional)</Label>
                <Input value={newOverrideCategory} onChange={e => setNewOverrideCategory(e.target.value)} placeholder="Night Photography" />
              </div>
              <div>
                <Label className="text-xs">Description</Label>
                <Input value={newOverrideDesc} onChange={e => setNewOverrideDesc(e.target.value)} placeholder="Fix blur on night photos" />
              </div>
            </div>
            <Button onClick={createOverride} size="sm" className="w-full">Create Override</Button>
          </Card>

          {/* Override list */}
          {overrides.length === 0 ? (
            <Card className="p-6 text-center text-muted-foreground">No overrides yet</Card>
          ) : (
            <div className="space-y-2">
              {overrides.map(ov => (
                <Card key={ov.id} className={`p-3 ${!ov.is_active ? 'opacity-50' : ''}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-sm font-medium">{ov.override_key}</span>
                      <span className="ml-2 font-mono text-sm text-primary">= {JSON.stringify(ov.override_value)}</span>
                      {ov.scope_category && <Badge variant="outline" className="ml-2 text-xs">{ov.scope_category}</Badge>}
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={ov.is_active} onCheckedChange={() => toggleOverride(ov.id, ov.is_active)} />
                      <Button variant="ghost" size="icon" onClick={() => deleteOverride(ov.id)}>
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  {ov.description && <p className="text-xs text-muted-foreground mt-1">{ov.description}</p>}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TAB 5: Sandbox */}
        <TabsContent value="sandbox" className="space-y-4">
          <Card className="p-4 space-y-4">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <Wand2 className="w-4 h-4" /> Repair Sandbox
            </h4>

            <Select value={selectedFeedbackId} onValueChange={setSelectedFeedbackId}>
              <SelectTrigger><SelectValue placeholder="Select feedback to replay..." /></SelectTrigger>
              <SelectContent>
                {feedbacks.filter(f => f.feedback_type === 'bug').map(fb => (
                  <SelectItem key={fb.id} value={fb.id}>
                    [{fb.bug_category}] {fb.description?.slice(0, 40) || 'No description'} — {new Date(fb.created_at).toLocaleDateString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedFeedback && (
              <>
                <div className="space-y-2">
                  <Label className="text-xs">Dynamic Prompt (editable)</Label>
                  <Textarea
                    value={sandboxPrompt}
                    onChange={(e) => setSandboxPrompt(e.target.value)}
                    rows={3}
                    className="text-xs font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Override Values</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-xs text-muted-foreground">BLUR_BOOST: {sandboxBlurBoost.toFixed(2)}</span>
                      <Slider value={[sandboxBlurBoost]} onValueChange={([v]) => setSandboxBlurBoost(v)} min={0} max={0.7} step={0.01} className="mt-1" />
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground">GROUP_MIN: {sandboxGroupMin.toFixed(2)}</span>
                      <Slider value={[sandboxGroupMin]} onValueChange={([v]) => setSandboxGroupMin(v)} min={0.3} max={1.0} step={0.01} className="mt-1" />
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1" disabled={sandboxLoading} onClick={handleSandboxReplay}>
                    {sandboxLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                    Test en Sandbox
                  </Button>
                </div>

                {/* Sandbox result: side-by-side comparison */}
                {sandboxResult && (
                  <div className="space-y-3 mt-4">
                    <h4 className="text-sm font-semibold">Sandbox Result</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs font-medium mb-1 text-center">Original</p>
                        {selectedFeedback.original_image_url ? (
                          <img src={selectedFeedback.original_image_url} alt="Original" className="w-full rounded-lg border" />
                        ) : (
                          <div className="w-full aspect-square bg-muted rounded-lg flex items-center justify-center text-xs text-muted-foreground">No image</div>
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-medium mb-1 text-center">Sandbox</p>
                        <img src={sandboxResult.url} alt="Sandbox result" className="w-full rounded-lg border" />
                      </div>
                    </div>
                    {Object.keys(sandboxResult.scores).length > 0 && (
                      <Card className="p-3">
                        <p className="text-xs font-semibold mb-1">Scores</p>
                        <div className="grid grid-cols-2 gap-1 text-xs">
                          {Object.entries(sandboxResult.scores).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="text-muted-foreground">{key.replace(/_/g, ' ')}</span>
                              <span className="font-mono">{typeof value === 'number' ? value.toFixed(1) : String(value)}</span>
                            </div>
                          ))}
                        </div>
                      </Card>
                    )}
                  </div>
                )}
              </>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminOracle;
