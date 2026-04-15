import React, { useState, useEffect } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Loader2, ArrowLeft, Search, AlertCircle, ChevronDown, ChevronUp, Download } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import UploadZone from "@/components/UploadZone";
import { DiagnosticJobsManager } from "@/components/admin/DiagnosticJobsManager";

// Typed accessor for diagnostic_jobs table (not in generated Supabase types)
const diagnosticJobsTable = () => (supabase as unknown as {
  from: (table: string) => ReturnType<typeof supabase.from>;
}).from('diagnostic_jobs');

interface IterationResult {
  iterationNumber: number;
  imageUrl: string;
  score: number;
  delta: number;
  advice?: string;
  analysis: {
    theme_relevance: number;
    technical_quality: number;
    aesthetic_appeal: number;
    identity_preservation: number;
  };
}

interface SubCategoryDerivativeResult {
  subCategory: string;
  derivative: string;
  mode?: 'intense' | 'balanced' | 'subtle';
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
  rawLogs: Record<string, unknown>[];
}

const AdminDiagnostics = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [imageBase64, setImageBase64] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [diagnosticData, setDiagnosticData] = useState<DiagnosticData | null>(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [quickMode, setQuickMode] = useState(false);
  const [activeJobIds, setActiveJobIds] = useState<Set<string>>(new Set());
  const [pollingIntervals, setPollingIntervals] = useState<Map<string, NodeJS.Timeout>>(new Map());
  const [activeJobs, setActiveJobs] = useState<Map<string, {
    status: string;
    category: string;
    progress: { current: number; total: number };
    quickMode: boolean;
    startedAt: number;
  }>>(new Map());
  const MAX_CONCURRENT_JOBS = 4;
  const [modeFilter, setModeFilter] = useState<'all' | 'intense' | 'balanced' | 'subtle'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'improving' | 'plateau' | 'regressing'>('all');
  const [subCategoryFilter, setSubCategoryFilter] = useState<string>('all');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [jobHistory, setJobHistory] = useState<Record<string, unknown>[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [partialResults, setPartialResults] = useState<SubCategoryDerivativeResult[]>([]);
  const [completedSubCategories, setCompletedSubCategories] = useState<string[]>([]);
  const [currentSubCategory, setCurrentSubCategory] = useState<string | null>(null);
  const [derivativesDone, setDerivativesDone] = useState(0);
  const [derivativesTotal, setDerivativesTotal] = useState(0);
  const relaunchAttemptsRef = React.useRef(0);
  const inFlightRef = React.useRef(false);
  const [lastUpdateTimeSec, setLastUpdateTimeSec] = React.useState(0);
  const [autoRelaunchEnabled, setAutoRelaunchEnabled] = useState(
    localStorage.getItem('autoRelaunchEnabled') !== 'false' // true by default
  );

  // Fetch active jobs data for DiagnosticJobsManager
  useEffect(() => {
    const fetchActiveJobsData = async () => {
      if (activeJobIds.size === 0) {
        setActiveJobs(new Map());
        return;
      }
      
      const { data: jobs } = await diagnosticJobsTable()
        .select('*')
        .in('id', Array.from(activeJobIds));
      
      const jobsMap = new Map();
      jobs?.forEach((job: Record<string, unknown>) => {
        const storedData = localStorage.getItem(`diagnostic_${job.id}`);
        const { quickMode, startedAt } = storedData ? JSON.parse(storedData) : { quickMode: false, startedAt: Date.now() };
        
        jobsMap.set(job.id, {
          status: job.status,
          category: job.category,
          progress: {
            current: job.progress_current || 0,
            total: job.progress_total || 0
          },
          quickMode: quickMode || false,
          startedAt: startedAt || Date.now()
        });
      });
      
      setActiveJobs(jobsMap);
    };
    
    if (activeJobIds.size > 0) {
      fetchActiveJobsData();
      const refreshInterval = setInterval(fetchActiveJobsData, 3000);
      return () => clearInterval(refreshInterval);
    }
  }, [activeJobIds]);

  const loadJobHistory = async () => {
    setLoadingHistory(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // 🔧 PHASE 4: Limit to 50 jobs for SQL optimization + exclude large state column
      const { data: jobs, error } = await diagnosticJobsTable()
        .select('id, user_id, status, category, language, progress_current, progress_total, error_message, created_at, updated_at')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) {
        console.error('[loadJobHistory] Error:', error);
        toast.error('Failed to load job history');
        return;
      }
      
      setJobHistory(jobs || []);
    } catch (error) {
      console.error('[loadJobHistory] Exception:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const checkForRunningJobs = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Check localStorage for active jobs
      const storedJobsStr = localStorage.getItem('activeJobIds');
      let storedJobIds: string[] = storedJobsStr ? JSON.parse(storedJobsStr) : [];

      const { data: jobs, error } = await diagnosticJobsTable()
        .select('*')
        .eq('user_id', session.user.id)
        .eq('status', 'running')
        .order('created_at', { ascending: false })
        .limit(5);
      
      if (error) {
        console.error('[checkForRunningJobs] Error:', error);
        return;
      }
      
      const newActiveJobs = new Map();
      const MAX_JOB_AGE = 25 * 60 * 1000;
      
      if (jobs && jobs.length > 0) {
        for (const job of jobs) {
          const jobAge = Date.now() - new Date(job.created_at).getTime();
          const lastUpdate = Date.now() - new Date(job.updated_at).getTime();
          
          // Clean up zombie jobs
          if (jobAge > MAX_JOB_AGE) {
            await diagnosticJobsTable()
              .update({
                status: 'failed',
                error_message: 'Job timeout - exceeded maximum duration'
              })
              .eq('id', job.id);
            
            localStorage.removeItem(`diagnostic_${job.id}`);
            continue;
          }
          
          // Restore job data
          const storedData = localStorage.getItem(`diagnostic_${job.id}`);
          if (storedData) {
            const { quickMode, startedAt } = JSON.parse(storedData);
            newActiveJobs.set(job.id, {
              status: 'running',
              category: job.category,
              progress: {
                current: job.progress_current || 0,
                total: job.progress_total || 0
              },
              quickMode,
              startedAt
            });
          }
          
          if (lastUpdate > 3 * 60 * 1000) {
            toast.warning(`⚠️ Diagnostic ${job.category} appears stalled`);
          }
        }
        
        if (newActiveJobs.size > 0) {
          setActiveJobs(newActiveJobs);
          setActiveJobIds(new Set(newActiveJobs.keys()));
          // Resume all jobs
          newActiveJobs.forEach((jobInfo, jobId) => {
            startPolling(jobId, jobInfo.quickMode);
          });
          toast.info(`🔄 Resuming ${newActiveJobs.size} diagnostic(s)`);
        }
      }
      
      // Clean up localStorage for jobs that no longer exist
      storedJobIds.forEach(jobId => {
        if (!jobs?.some(j => j.id === jobId)) {
          localStorage.removeItem(`diagnostic_${jobId}`);
        }
      });
      
      const validJobIds = Array.from(newActiveJobs.keys());
      localStorage.setItem('activeJobIds', JSON.stringify(validJobIds));
      
    } catch (error) {
      console.error('[checkForRunningJobs] Exception:', error);
    }
  };

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase.rpc('has_role', {
        _user_id: session.user.id,
        _role: 'admin'
      });

      if (error) {
        console.error('Error checking admin status:', error);
        setIsLoading(false);
        return;
      }

      setIsAdmin(data || false);
      setIsLoading(false);
    };

    checkAdmin();
    checkForRunningJobs();
    loadJobHistory();
  }, []);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      pollingIntervals.forEach(interval => clearInterval(interval));
    };
  }, [pollingIntervals]);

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

  // Frontend maps aligned with backend
  const subCategoriesMap: Record<string, string[]> = {
    'Selfie/Portrait': ['Full Image', 'Face', 'Upper Body', 'Full Body', 'Outfit', 'Make-up', 'Hairstyle'],
    'Couple/Group': ['Full Image', 'Faces Only', 'Upper Body', 'Group Composition'],
    'Fashion/Outfit': ['Full Outfit', 'Upper', 'Lower', 'Flat Lay', 'Accessories', 'Footwear'],
    'Food/Beverage': ['Full Dish', 'Close-up', 'Drink', 'Dessert', 'Ingredients', 'Table Setting'],
    'Products': ['Full Product', 'Close-up', 'Packaging', 'Lifestyle/In-use'],
    'Creative Art': ['Full Scene', 'Detail', 'Medium-specific', 'Texture'],
    'Nature/Landscape': ['Full View', 'Landmark', 'Scenic Detail', 'Golden Hour'],
    'Architecture': ['Exterior', 'Interior Room', 'Detail', 'Staging'],
    'Events': ['Group Shot', 'Couple Highlight', 'Speaker', 'Candids'],
    'Sports/Fitness': ['Action Shot', 'Pose/Form', 'Equipment', 'Progress'],
    'Pets/Animals': ['Pet Portrait', 'Owner+Pet', 'Action', 'Breed Detail'],
    'Ads/Marketing': ['Product Ad', 'Lifestyle', 'Banner', 'Story/Vertical'],
  };

  const derivativesMap: Record<string, string[]> = {
    'Selfie/Portrait': ['Social Media', 'Dating Apps', 'Portfolio', 'LinkedIn', 'Events'],
    'Couple/Group': ['Social Media', 'Events', 'Dating', 'Portfolio'],
    'Fashion/Outfit': ['Social Media', 'Lookbook', 'E-commerce', 'Ads'],
    'Food/Beverage': ['Social Media', 'Restaurant Menu', 'Blogging', 'Ads'],
    'Products': ['Marketplace', 'E-commerce', 'Ads', 'Catalog'],
    'Creative Art': ['Portfolio', 'Social Media', 'Merch', 'Book Cover'],
    'Nature/Landscape': ['Travel', 'Tourism', 'Social Media', 'Real Estate'],
    'Architecture': ['Real Estate', 'Portfolio', 'Airbnb', 'Hotels'],
    'Events': ['Social Media', 'Event Promo', 'Album'],
    'Sports/Fitness': ['Social Media', 'Coaching', 'Sports Ads'],
    'Pets/Animals': ['Social Media', 'Adoption', 'Pet Ads'],
    'Ads/Marketing': ['Facebook Ads', 'Instagram Ads', 'TikTok Ads', 'Branding'],
  };

  const handleImageUpload = (base64: string) => {
    setImageBase64(base64);
    setDiagnosticData(null);
  };

  const autoRelaunchJob = async (oldJobId: string, quickMode: boolean) => {
    try {
      const storedData = localStorage.getItem(`diagnostic_${oldJobId}`);
      if (!storedData) {
        toast.error('Cannot auto-relaunch: missing job data');
        return;
      }

      const { imageBase64: storedImage, category, language: storedLang, quickMode: storedQuickMode } = JSON.parse(storedData);
      
      const newAttempts = relaunchAttemptsRef.current + 1;
      relaunchAttemptsRef.current = newAttempts;

      toast.info(`🔄 Auto-relaunching from last progress... (attempt ${newAttempts}/2)`);

      // Cancel old job
      await diagnosticJobsTable()
        .update({
          status: 'failed',
          error_message: `Auto-relaunched due to stall (attempt ${newAttempts})`
        })
        .eq('id', oldJobId);

      const oldInterval = pollingIntervals.get(oldJobId);
      if (oldInterval) {
        clearInterval(oldInterval);
        setPollingIntervals(prev => {
          const newMap = new Map(prev);
          newMap.delete(oldJobId);
          return newMap;
        });
      }

      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast.error("Session expired. Please log in again.");
        return;
      }

      // CRITICAL: Pass jobId to backend for resume support
      const { data, error } = await supabase.functions.invoke('diagnose-focus', {
        body: {
          imageBase64: storedImage.includes(',') ? storedImage.split(',')[1] : storedImage,
          category,
          language: storedLang,
          maxIterations: storedQuickMode ? 3 : 5,
          jobId: oldJobId  // Backend will load partial results from this jobId
        },
        headers: {
          authorization: `Bearer ${sessionData.session.access_token}`
        }
      });

      if (error || !data?.jobId) {
        console.error('Auto-relaunch error:', error);
        toast.error("Auto-relaunch failed: " + error?.message);
        return;
      }

      // Update localStorage
      localStorage.setItem(`diagnostic_${data.jobId}`, JSON.stringify({
        imageBase64: storedImage,
        category,
        language: storedLang,
        quickMode: storedQuickMode,
        startedAt: Date.now(),
        relaunchAttempts: newAttempts
      }));
      
      localStorage.removeItem(`diagnostic_${oldJobId}`);
      
      setActiveJobIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(oldJobId);
        newSet.add(data.jobId);
        return newSet;
      });

      startPolling(data.jobId, quickMode);
      
      toast.success(`✅ Resuming from last checkpoint`);
      loadJobHistory();
    } catch (error: unknown) {
      console.error('[autoRelaunchJob] Exception:', error);
      toast.error('Auto-relaunch failed: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const startPolling = (jobId: string, quickMode: boolean = false) => {
    // ✅ Vérifier si ce job n'est pas déjà en cours de polling
    if (pollingIntervals.has(jobId)) {
      console.warn(`[startPolling] Job ${jobId} already polling`);
      return;
    }

    let previousUpdatedAt: string | null = null;
    let lastUpdateMs = Date.now();
    let hasObservedUpdate = false;

    const STALL_MS = quickMode ? 8 * 60 * 1000 : 15 * 60 * 1000;
    const MAX_AUTO_RELAUNCHES = 2;

    const interval = setInterval(async () => {
      const { data, error } = await diagnosticJobsTable()
        .select('id, status, progress_current, progress_total, error_message, updated_at, category, max_iterations, state, results')
        .eq('id', jobId)
        .single();
      
      if (error) {
        console.error('[polling] Error:', error);
        return;
      }
      
      if (data) {
        // Check if updated_at actually changed
        const currentUpdatedAt = (data as Record<string, unknown>).updated_at;
        if (currentUpdatedAt !== previousUpdatedAt) {
          lastUpdateMs = Date.now();
          previousUpdatedAt = currentUpdatedAt;
          hasObservedUpdate = true;
        }

        // Update "Last update: X sec/min ago" display
        const timeSinceUpdate = Date.now() - lastUpdateMs;
        setLastUpdateTimeSec(Math.floor(timeSinceUpdate / 1000));

        // Watchdog with stricter conditions
        if (hasObservedUpdate && !inFlightRef.current) {
          
          if (autoRelaunchEnabled && timeSinceUpdate > STALL_MS && relaunchAttemptsRef.current < MAX_AUTO_RELAUNCHES) {
            console.warn(`[watchdog] ⚠️ Stall detected (${(timeSinceUpdate/60000).toFixed(1)} min since last update), attempting resume...`);
            inFlightRef.current = true;
            clearInterval(interval);
            setPollingIntervals(prev => {
              const newMap = new Map(prev);
              newMap.delete(jobId);
              return newMap;
            });
            
            // Try to resume first, then fallback to relaunch
            try {
              await resumeJob(jobId);
            } catch (resumeError) {
              console.error('[watchdog] Resume failed, falling back to relaunch:', resumeError);
              await autoRelaunchJob(jobId, quickMode);
            } finally {
              inFlightRef.current = false;
            }
            return;
          } else if (!autoRelaunchEnabled && timeSinceUpdate > STALL_MS) {
            console.warn('[watchdog] Auto-relaunch disabled by user');
            toast.warning('⚠️ Diagnostic stalled. Use "Cancel & Relaunch" manually.');
          } else if (timeSinceUpdate > STALL_MS && relaunchAttemptsRef.current >= MAX_AUTO_RELAUNCHES) {
            console.error('[watchdog] Max relaunch attempts reached, stopping');
            clearInterval(interval);
            setPollingIntervals(prev => {
              const newMap = new Map(prev);
              newMap.delete(jobId);
              return newMap;
            });
            setActiveJobIds(prev => {
              const newSet = new Set(prev);
              newSet.delete(jobId);
              return newSet;
            });
            relaunchAttemptsRef.current = 0;
            inFlightRef.current = false;
            localStorage.removeItem('diagnosticJobId');
            localStorage.removeItem(`diagnostic_${jobId}`);
            toast.error('❌ Diagnostic stalled after 2 auto-relaunch attempts. Please try "Cancel & Relaunch".');
            return;
          }
        }

        setProgress({
          current: (data as Record<string, unknown>).progress_current || 0,
          total: (data as Record<string, unknown>).progress_total || 0
        });

        // Fetch iterations and build partial results
        const { data: iterations } = await supabase
          .from('diagnostic_iterations')
          .select('*')
          .eq('job_id', jobId)
          .order('sub_category', { ascending: true })
          .order('derivative', { ascending: true })
          .order('mode', { ascending: true })
          .order('iteration', { ascending: true });

        if (iterations && iterations.length > 0) {
          const jobData = data as Record<string, unknown>;
          const category = jobData.category as string;
          const maxIterations = (jobData.max_iterations as number) || 5;
          const state = jobData.state as Record<string, unknown> | undefined;

          // Group iterations by sub_category + derivative + mode
          const grouped = new Map<string, Record<string, unknown>[]>();
          iterations.forEach((iter: Record<string, unknown>) => {
            const key = `${iter.sub_category}|${iter.derivative}|${iter.mode}`;
            if (!grouped.has(key)) {
              grouped.set(key, []);
            }
            grouped.get(key)!.push(iter);
          });

          // Build partial results - show as soon as mode has >= 1 iteration
          const partialResultsArray: SubCategoryDerivativeResult[] = [];
          grouped.forEach((iters, key) => {
            const [subCategory, derivative, mode] = key.split('|');
            
            // Show mode as soon as it has at least 1 iteration
            if (iters.length >= 1) {
              const iterationResults: IterationResult[] = iters.map((iter: Record<string, unknown>) => ({
                iterationNumber: iter.iteration,
                imageUrl: iter.image_path,
                score: iter.score,
                delta: iter.delta,
                analysis: {
                  theme_relevance: iter.theme_relevance || 0,
                  technical_quality: iter.technical_quality || 0,
                  aesthetic_appeal: iter.aesthetic_appeal || 0,
                  identity_preservation: iter.identity_preservation || 0,
                }
              }));

              const scores = iters.map((i: Record<string, unknown>) => i.score as number);
              const bestScore = Math.max(...scores);
              const bestIteration = (iters.find((i: Record<string, unknown>) => i.score === bestScore)?.iteration as number) || 1;
              
              // Determine status
              let status: 'improving' | 'plateau' | 'regressing' = 'plateau';
              
              if (iters.length === 1) {
                // Only 1 iteration: not enough data to determine trend
                status = 'plateau';
              } else {
                // 2+ iterations: calculate trend
                const firstScore = scores[0];
                const scoreDelta = bestScore - firstScore;
                if (scoreDelta > 0.10) {
                  status = 'improving';
                } else if (scoreDelta < -0.10) {
                  status = 'regressing';
                }
              }

              partialResultsArray.push({
                subCategory,
                derivative,
                mode: mode as 'intense' | 'balanced' | 'subtle',
                iterations: iterationResults,
                status,
                bestScore,
                bestIteration
              });
            }
          });

          setPartialResults(partialResultsArray);

          // Calculate current subcategory and derivatives progress
          if (state && category && subCategoriesMap[category] && derivativesMap[category]) {
            const subCatIndex = state.subCategoryIndex || 0;
            const currentSubCat = subCategoriesMap[category][subCatIndex] || null;
            setCurrentSubCategory(currentSubCat);
            setDerivativesTotal(derivativesMap[category].length);

            // Count completed derivatives for current subcategory
            // A derivative is complete when all 3 modes have maxIterations
            const derivativesInCurrentSubCat = derivativesMap[category];
            let completedCount = 0;
            
            derivativesInCurrentSubCat.forEach((deriv) => {
              const modes = ['intense', 'balanced', 'subtle'];
              const allModesComplete = modes.every((mode) => {
                const key = `${currentSubCat}|${deriv}|${mode}`;
                const modeIters = grouped.get(key);
                return modeIters && modeIters.length === maxIterations;
              });
              
              if (allModesComplete) {
                completedCount++;
              }
            });
            
            setDerivativesDone(completedCount);

            // Track completed subcategories
            const completedSubCats: string[] = [];
            subCategoriesMap[category].forEach((subCat, idx) => {
              if (idx < subCatIndex) {
                // Previous subcategories are complete
                completedSubCats.push(subCat);
              } else if (idx === subCatIndex && completedCount === derivativesInCurrentSubCat.length) {
                // Current subcategory just completed
                completedSubCats.push(subCat);
              }
            });
            setCompletedSubCategories(completedSubCats);
          }
        }
        
        if ((data as Record<string, unknown>).status === 'completed') {
          // Load iterations from diagnostic_iterations table
          const { data: iterations } = await supabase
            .from('diagnostic_iterations')
            .select('*')
            .eq('job_id', jobId)
            .order('sub_category', { ascending: true })
            .order('derivative', { ascending: true })
            .order('mode', { ascending: true })
            .order('iteration', { ascending: true });
          
          setDiagnosticData({
            ...data,
            iterations: iterations || []
          });
          
          relaunchAttemptsRef.current = 0;
          inFlightRef.current = false;
          clearInterval(interval);
          setPollingIntervals(prev => {
            const newMap = new Map(prev);
            newMap.delete(jobId);
            return newMap;
          });
          setActiveJobIds(prev => {
            const newSet = new Set(prev);
            newSet.delete(jobId);
            return newSet;
          });
          localStorage.removeItem('diagnosticJobId');
          localStorage.removeItem(`diagnostic_${jobId}`);
          toast.success(`✅ Diagnostic ${(data as Record<string, unknown>).category} complete!`);
          loadJobHistory();
        } else if ((data as Record<string, unknown>).status === 'failed') {
          relaunchAttemptsRef.current = 0;
          inFlightRef.current = false;
          clearInterval(interval);
          setPollingIntervals(prev => {
            const newMap = new Map(prev);
            newMap.delete(jobId);
            return newMap;
          });
          setActiveJobIds(prev => {
            const newSet = new Set(prev);
            newSet.delete(jobId);
            return newSet;
          });
          localStorage.removeItem('diagnosticJobId');
          localStorage.removeItem(`diagnostic_${jobId}`);
          toast.error(`❌ Diagnostic ${(data as Record<string, unknown>).category} failed: ` + ((data as Record<string, unknown>).error_message || 'Unknown error'));
          loadJobHistory();
        }
      }
    }, 2000);
    
    // ✅ Stocker l'interval pour ce job spécifique
    setPollingIntervals(prev => new Map(prev).set(jobId, interval));
  };

  const cancelAndRelaunch = async (specificJobId?: string) => {
    const targetJobId = specificJobId || Array.from(activeJobIds)[0];
    if (!targetJobId) return;
    
    try {
      const storedData = localStorage.getItem(`diagnostic_${targetJobId}`);
      
      await diagnosticJobsTable()
        .update({
          status: 'failed',
          error_message: 'Cancelled by user for manual relaunch'
        })
        .eq('id', targetJobId);
      
      const interval = pollingIntervals.get(targetJobId);
      if (interval) {
        clearInterval(interval);
        setPollingIntervals(prev => {
          const newMap = new Map(prev);
          newMap.delete(targetJobId);
          return newMap;
        });
      }
      
      setActiveJobIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(targetJobId);
        return newSet;
      });
      
      relaunchAttemptsRef.current = 0; // Reset attempts for manual relaunch
      toast.success('Previous job cancelled, resuming...');
      
      // Relaunch with resume support
      if (storedData) {
        const { imageBase64: storedImage, category, language: storedLang, quickMode: storedQuickMode } = JSON.parse(storedData);
        
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData.session) {
          toast.error("Session expired. Please log in again.");
          return;
        }

        // Pass jobId for backend to load partial results
        const { data, error } = await supabase.functions.invoke('diagnose-focus', {
          body: {
            imageBase64: storedImage.includes(',') ? storedImage.split(',')[1] : storedImage,
            category,
            language: storedLang,
            maxIterations: storedQuickMode ? 3 : 5,
            jobId: targetJobId  // Resume from last checkpoint
          },
          headers: {
            authorization: `Bearer ${sessionData.session.access_token}`
          }
        });

        if (error || !data?.jobId) {
          console.error('Manual relaunch error:', error);
          toast.error("Relaunch failed: " + error?.message);
          return;
        }

        localStorage.setItem(`diagnostic_${data.jobId}`, JSON.stringify({
          imageBase64: storedImage,
          category,
          language: storedLang,
          quickMode: storedQuickMode,
          startedAt: Date.now(),
          relaunchAttempts: 0
        }));
        
        localStorage.removeItem(`diagnostic_${targetJobId}`);
        
        setActiveJobIds(prev => {
          const newSet = new Set(prev);
          newSet.add(data.jobId);
          return newSet;
        });

        startPolling(data.jobId, storedQuickMode);
        toast.success('✅ Resuming from last checkpoint');
        loadJobHistory();
      } else {
        // Fallback: start fresh
        setTimeout(() => runDiagnostic(), 500);
      }
    } catch (error: unknown) {
      console.error('[cancelAndRelaunch] Error:', error);
      toast.error('Failed to relaunch: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const resumeJob = async (existingJobId: string) => {
    try {
      // First, try to get job data from localStorage
      let storedData = localStorage.getItem(`diagnostic_${existingJobId}`);
      
      // If not in localStorage, fetch from database
      if (!storedData) {
        const { data: job, error: jobError } = await diagnosticJobsTable()
          .select('category, language, max_iterations, user_id')
          .eq('id', existingJobId)
          .single();
        
        if (jobError || !job) {
          toast.error('Cannot resume: job not found');
          return;
        }
        
        // We need the original image - try to fetch from bucket
        const { data: urlData } = supabase.storage
          .from('diagnostics')
          .getPublicUrl(`${existingJobId}/original/original/original/iter-0.jpg`);
        
        if (!urlData?.publicUrl) {
          toast.error('Cannot resume: original image not found');
          return;
        }
        
        // Download the image to convert to base64
        const response = await fetch(urlData.publicUrl);
        const blob = await response.blob();
        const base64Image = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
        
        // Create stored data from DB info
        storedData = JSON.stringify({
          imageBase64: base64Image,
          category: job.category,
          language: job.language,
          quickMode: job.max_iterations <= 3,
          startedAt: Date.now(),
          relaunchAttempts: 0
        });
        
        // Save to localStorage for future use
        localStorage.setItem(`diagnostic_${existingJobId}`, storedData);
      }

      const { imageBase64: storedImage, category, language: storedLang, quickMode: storedQuickMode } = JSON.parse(storedData);

      toast.info('🔄 Resuming diagnostic from last checkpoint...');

      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast.error("Session expired. Please log in again.");
        return;
      }

      // Call diagnose-focus with the existing jobId to resume
      const { data, error } = await supabase.functions.invoke('diagnose-focus', {
        body: {
          imageBase64: storedImage.includes(',') ? storedImage.split(',')[1] : storedImage,
          category,
          language: storedLang,
          maxIterations: storedQuickMode ? 3 : 5,
          jobId: existingJobId  // Resume from this exact job
        },
        headers: {
          authorization: `Bearer ${sessionData.session.access_token}`
        }
      });

      if (error) {
        console.error('Resume error:', error);
        toast.error("Resume failed: " + error.message);
        return;
      }

      // Should return the same jobId
      if (data?.jobId && data.jobId === existingJobId) {
        setActiveJobIds(prev => new Set(prev).add(existingJobId));
        toast.success('✅ Diagnostic resumed successfully');
        startPolling(existingJobId, storedQuickMode);
        loadJobHistory();
      } else {
        toast.error('Unexpected response from resume');
      }
    } catch (error: unknown) {
      console.error('[resumeJob] Error:', error);
      toast.error('Failed to resume: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const cancelJob = async (specificJobId: string) => {
    if (!confirm(`⚠️ Annuler le diagnostic ${specificJobId.slice(0, 8)}... ?`)) {
      return;
    }
    
    try {
      // Update job status to failed
      await diagnosticJobsTable()
        .update({
          status: 'failed',
          error_message: 'Cancelled by user'
        })
        .eq('id', specificJobId);
      
      // Stop polling for this job
      const interval = pollingIntervals.get(specificJobId);
      if (interval) {
        clearInterval(interval);
        setPollingIntervals(prev => {
          const newMap = new Map(prev);
          newMap.delete(specificJobId);
          return newMap;
        });
      }
      
      // Remove from active jobs
      setActiveJobIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(specificJobId);
        return newSet;
      });
      
      // Clean localStorage
      localStorage.removeItem(`diagnostic_${specificJobId}`);
      
      toast.success('✅ Diagnostic annulé');
      loadJobHistory();
    } catch (error: unknown) {
      console.error('[cancelCompletely] Error:', error);
      toast.error('Failed to cancel: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const deleteJob = async (jobId: string) => {
    if (!confirm('⚠️ Delete this diagnostic job? This cannot be undone.')) {
      return;
    }
    
    try {
      const { error } = await diagnosticJobsTable()
        .delete()
        .eq('id', jobId);
      
      if (error) throw error;
      
      toast.success('✅ Job deleted');
      loadJobHistory();
    } catch (error: unknown) {
      console.error('[deleteJob] Error:', error);
      toast.error('Failed to delete: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const forceStopAllJobs = async () => {
    if (!confirm('⚠️ FORCE STOP ALL RUNNING DIAGNOSTICS? This is irreversible.')) {
      return;
    }
    
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) return;
      
      // Stop all running/pending jobs for current user
      const { error } = await diagnosticJobsTable()
        .update({
          status: 'failed',
          error_message: 'Force stopped by admin'
        })
        .eq('user_id', sessionData.session.user.id)
        .in('status', ['running', 'pending']);
      
      if (error) throw error;
      
      // Clean local state
      pollingIntervals.forEach(interval => clearInterval(interval));
      setPollingIntervals(new Map());
      
      setActiveJobIds(new Set());
      setProgress({ current: 0, total: 0 });
      setPartialResults([]);
      relaunchAttemptsRef.current = 0;
      
      // Clean all diagnostic localStorage entries
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('diagnostic_')) {
          localStorage.removeItem(key);
        }
      });
      
      toast.success('✅ All running diagnostics stopped');
      loadJobHistory();
    } catch (error: unknown) {
      console.error('[forceStopAll] Error:', error);
      toast.error('Failed to stop jobs: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const runDiagnostic = async () => {
    if (!imageBase64 || !selectedCategory) {
      toast.error("Please upload an image and select a category");
      return;
    }

    // ✅ Vérifier la limite de jobs simultanés
    if (activeJobIds.size >= MAX_CONCURRENT_JOBS) {
      toast.error(`❌ Maximum ${MAX_CONCURRENT_JOBS} diagnostics simultanés atteint. Annulez-en un pour continuer.`);
      return;
    }

    setIsLoading(true);
    setDiagnosticData(null);
    setProgress({ current: 0, total: 0 });
    setPartialResults([]);
    setCompletedSubCategories([]);
    setCurrentSubCategory(null);
    setDerivativesDone(0);
    setDerivativesTotal(0);
    relaunchAttemptsRef.current = 0;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        toast.error("Session expired. Please log in again.");
        return;
      }

      // Asynchronous call - get jobId immediately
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

      if (data?.jobId) {
        // Save to localStorage for auto-relaunch capability
        localStorage.setItem(`diagnostic_${data.jobId}`, JSON.stringify({
          imageBase64,
          category: selectedCategory,
          language,
          quickMode,
          startedAt: Date.now(),
          relaunchAttempts: 0
        }));
        
        if (import.meta.env.DEV) console.log('[runDiagnostic] ✅ Job started:', data.jobId);
        
        // ✅ Ajouter le job à la liste active
        setActiveJobIds(prev => new Set(prev).add(data.jobId));
        
        // ✅ Démarrer le polling pour CE job uniquement
        startPolling(data.jobId, quickMode);
        
        toast.success(`✅ Diagnostic ${activeJobIds.size + 1}/${MAX_CONCURRENT_JOBS} lancé`);
        loadJobHistory();
      }

    } catch (error: unknown) {
      console.error('Diagnostic exception:', error);
      toast.error("Diagnostic failed: " + (error instanceof Error ? error.message : String(error)));
    } finally {
      setIsLoading(false);
    }
  };

  const exportToCSV = () => {
    if (!diagnosticData || !Array.isArray(diagnosticData.results)) return;

    const headers = ['Category', 'SubCategory', 'Derivative', 'Mode', 'Iter', 'Score', 'Delta', 'Theme', 'Technical', 'Aesthetic', 'Preservation', 'Status'];
    const rows = diagnosticData.results.flatMap(result =>
      result.iterations.map(iter => [
        diagnosticData.categoryTested,
        result.subCategory,
        result.derivative,
        result.mode?.toUpperCase() || 'N/A',
        iter.iterationNumber,
        iter.score.toFixed(2),
        iter.delta.toFixed(2),
        iter.analysis.theme_relevance?.toFixed(2) || 'N/A',
        iter.analysis.technical_quality?.toFixed(2) || 'N/A',
        iter.analysis.aesthetic_appeal?.toFixed(2) || 'N/A',
        iter.analysis.identity_preservation?.toFixed(2) || 'N/A',
        result.status
      ])
    );

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diagnostic-${diagnosticData.categoryTested}-${new Date().toISOString()}.csv`;
    a.click();
    toast.success('CSV exported successfully!');
  };

  const exportRawLogs = () => {
    if (!diagnosticData) return;

    const logs = JSON.stringify(diagnosticData.rawLogs, null, 2);
    const blob = new Blob([logs], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diagnostic-logs-${diagnosticData.categoryTested}-${new Date().toISOString()}.json`;
    a.click();
    toast.success('Raw logs exported!');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'improving':
        return <Badge className="bg-green-600">🟢 Improving</Badge>;
      case 'plateau':
        return <Badge className="bg-yellow-600">🟡 Plateau</Badge>;
      case 'regressing':
        return <Badge className="bg-red-600">🔴 Regressing</Badge>;
      default:
        return <Badge variant="outline">⚠️ Error</Badge>;
    }
  };

  const getDeltaColor = (delta: number) => {
    if (delta > 0.1) return "text-green-600";
    if (delta >= -0.1) return "text-yellow-600";
    return "text-red-600";
  };

  const getFilteredResults = () => {
    if (!diagnosticData || !Array.isArray(diagnosticData.results)) return [];
    
    let filtered = diagnosticData.results;
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.status === statusFilter);
    }
    
    if (subCategoryFilter !== 'all') {
      filtered = filtered.filter(r => r.subCategory === subCategoryFilter);
    }
    
    if (modeFilter !== 'all') {
      filtered = filtered.filter(r => r.mode === modeFilter);
    }
    
    return filtered;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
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
              🔍 Multi-Focus Diagnostics
            </h1>
            <p className="text-muted-foreground mt-2">
              Test all sub-categories × derivatives × intensity modes to detect score plateaus
            </p>
          </div>
          <Button
            onClick={forceStopAllJobs}
            variant="destructive"
            size="sm"
          >
            🚨 Force Stop All
          </Button>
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
              <Label>Test Mode</Label>
              <Select
                value={quickMode ? "quick" : "full"}
                onValueChange={(v) => setQuickMode(v === "quick")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="quick">⚡ Quick Mode (3 iterations × 3 modes, ~15-25 min)</SelectItem>
                  <SelectItem value="full">🔬 Full Mode (5 iterations × 3 modes, ~45-75 min)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30">
              <Switch
                checked={autoRelaunchEnabled}
                onCheckedChange={(checked) => {
                  setAutoRelaunchEnabled(checked);
                  localStorage.setItem('autoRelaunchEnabled', String(checked));
                  toast.success(checked ? '✅ Auto-relaunch enabled' : '⚠️ Auto-relaunch disabled');
                }}
              />
              <div className="flex-1">
                <Label className="font-medium">Auto-Relaunch on Stall</Label>
                <p className="text-xs text-muted-foreground">
                  Automatically restart if diagnostic stalls (max 2 attempts)
                </p>
              </div>
            </div>

            <Button
              onClick={runDiagnostic}
              disabled={!imageBase64 || !selectedCategory || isLoading || activeJobIds.size >= MAX_CONCURRENT_JOBS}
              className="w-full gradient-hero text-white"
            >
              {isLoading || activeJobIds.size > 0 ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Launch Diagnostic
                </>
              )}
            </Button>

            {activeJobIds.size > 0 && (
              <div className="space-y-4">
                <DiagnosticJobsManager
                  activeJobs={activeJobs}
                  onResumeJob={(jobId) => resumeJob(jobId)}
                  onCancelJob={(jobId) => cancelJob(jobId)}
                />
              </div>
            )}

            {(isLoading || activeJobIds.size > 0) && progress.total > 0 && (
              <Alert>
                <Loader2 className="h-4 w-4 animate-spin" />
                <AlertTitle>
                  🔄 Diagnostics en cours ({activeJobIds.size}/{MAX_CONCURRENT_JOBS})
                  {relaunchAttemptsRef.current > 0 && (
                    <Badge variant="outline" className="ml-2 text-xs">
                      🔄 Auto-relaunched {relaunchAttemptsRef.current}x
                    </Badge>
                  )}
                </AlertTitle>
                <AlertDescription>
                  <div className="space-y-2">
                    {progress.total > 0 && (
                      <>
                        <p>
                          Testing {progress.current} / {progress.total} combinations
                          {lastUpdateTimeSec > 0 && (
                            <span className="ml-2 text-muted-foreground text-xs">
                              • Last update: {lastUpdateTimeSec < 60 ? `${lastUpdateTimeSec}s` : `${Math.floor(lastUpdateTimeSec / 60)}m ${lastUpdateTimeSec % 60}s`} ago
                            </span>
                          )}
                        </p>
                        <Progress value={(progress.current / progress.total) * 100} />
                      </>
                    )}
                    <p className="text-xs text-muted-foreground">
                      ⏱️ This may take {quickMode ? '15-25' : '45-75'} minutes (with 3 intensity modes).
                      <br />
                      💡 <strong>You can close this page</strong> and come back later - the diagnostic will continue in the background.
                      <br />
                      📊 First results expected around ~9 tests in Quick mode (then every ~9 iterations)
                      <br />
                      🤖 <strong>Auto-watchdog enabled</strong> - Will auto-relaunch if stalled (max 3 attempts)
                    </p>
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Progressive Results Display */}
        {activeJobIds.size > 0 && partialResults.length > 0 && (
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                🔄 Partial Results
              </CardTitle>
              <CardDescription>
                Results are displayed as each derivative completes (~9 tests in Quick mode)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Group results by sub-category */}
              {Array.from(new Set(partialResults.map(r => r.subCategory))).map(subCat => {
                const subCatResults = partialResults.filter(r => r.subCategory === subCat);
                const modes = ['subtle', 'balanced', 'intense'] as const;
                const isCompleted = completedSubCategories.includes(subCat);
                const isInProgress = currentSubCategory === subCat;
                
                return (
                  <div 
                    key={subCat} 
                    className={`p-4 border-2 rounded-lg ${
                      isCompleted 
                        ? 'border-green-500/30 bg-green-50/10' 
                        : isInProgress 
                        ? 'border-yellow-500/30 bg-yellow-50/10' 
                        : 'border-gray-300/30 bg-gray-50/10'
                    }`}
                  >
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                      {isCompleted ? (
                        <span className="text-green-600">✅</span>
                      ) : isInProgress ? (
                        <Loader2 className="w-4 h-4 animate-spin text-yellow-600" />
                      ) : (
                        <span className="text-gray-400">⏳</span>
                      )}
                      {subCat}
                      {isInProgress && (
                        <Badge variant="outline" className="ml-2 text-xs">
                          {derivativesDone}/{derivativesTotal} derivatives
                        </Badge>
                      )}
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {modes.map(mode => {
                        const modeResults = subCatResults.filter(r => r.mode === mode);
                        const modeLabel = mode === 'subtle' ? '🔹 Subtil' : 
                                         mode === 'balanced' ? '🔸 Modéré' : 
                                         '🔶 Intensif';
                        
                        return (
                          <div key={mode} className="border rounded-lg p-3 bg-card">
                            <h4 className="font-semibold mb-3 text-center border-b pb-2">
                              {modeLabel}
                            </h4>
                            <div className="space-y-2">
                              {modeResults.map(r => {
                                const statusIcon = r.status === 'improving' ? '🟢' : 
                                                  r.status === 'plateau' ? '🟡' : 
                                                  r.status === 'regressing' ? '🔴' : '⚠️';
                                const statusColor = r.status === 'improving' ? 'text-green-600' : 
                                                   r.status === 'plateau' ? 'text-yellow-600' : 
                                                   r.status === 'regressing' ? 'text-red-600' : 'text-gray-600';
                                
                                return (
                                  <div key={r.derivative} className="text-sm p-2 rounded bg-background/50">
                                    <div className="font-medium text-xs text-muted-foreground mb-1">
                                      {r.derivative}
                                    </div>
                                    <div className={`flex items-center justify-between ${statusColor}`}>
                                      <span className="flex items-center gap-1">
                                        {statusIcon}
                                        <span className="text-xs">{r.status}</span>
                                      </span>
                                      <span className="font-bold">
                                        {r.bestScore?.toFixed(2) || 'N/A'}
                                      </span>
                                    </div>
                                    {r.plateauAt && (
                                      <div className="text-xs text-muted-foreground mt-1">
                                        Plateau @ iter {r.plateauAt}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Job History */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>📜 Diagnostic History</CardTitle>
                <CardDescription>
                  View your previous diagnostic jobs
                </CardDescription>
              </div>
              <Button 
                onClick={loadJobHistory} 
                variant="outline" 
                size="sm"
                disabled={loadingHistory}
              >
                {loadingHistory ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Refresh"
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {jobHistory.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No diagnostic history yet</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobHistory.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell className="font-mono text-xs">
                        {new Date(job.created_at).toLocaleString()}
                      </TableCell>
                      <TableCell>{job.category}</TableCell>
                      <TableCell>
                        {job.status === 'completed' && (
                          <Badge className="bg-green-600">✓ Completed</Badge>
                        )}
                        {job.status === 'running' && (
                          <Badge className="bg-blue-600">⏳ Running</Badge>
                        )}
                        {job.status === 'failed' && (
                          <Badge className="bg-red-600">✗ Failed</Badge>
                        )}
                        {job.status === 'pending' && (
                          <Badge variant="outline">⏸ Pending</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {job.progress_total > 0 ? (
                          <span className="text-sm">
                            {job.progress_current}/{job.progress_total}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {job.status === 'completed' && job.results && (
                            <Button 
                              onClick={() => {
                                setDiagnosticData(job.results);
                                toast.success('Results loaded');
                              }}
                              size="sm"
                              variant="outline"
                            >
                              View Results
                            </Button>
                          )}
                          {(job.status === 'failed' || job.status === 'processing') && (
                            <Button
                              onClick={() => resumeJob(job.id)}
                              size="sm"
                              variant="outline"
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            >
                              ▶️ Recovery
                            </Button>
                          )}
                          {job.status === 'failed' && job.error_message && (
                            <span className="text-xs text-red-600 max-w-[200px] truncate" title={job.error_message}>
                              {job.error_message}
                            </span>
                          )}
                          <Button
                            onClick={() => deleteJob(job.id)}
                            size="sm"
                            variant="ghost"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            🗑️ Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
                <CardDescription>
                  Category: {diagnosticData.categoryTested} | Tests: {diagnosticData.totalTests} | Time: {diagnosticData.executionTime}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Total Combinations</p>
                    <p className="text-2xl font-bold">{diagnosticData.summary?.totalCombinations || 0}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">🟢 Improving</p>
                    <p className="text-2xl font-bold text-green-600">
                      {diagnosticData.summary?.improving || 0} ({diagnosticData.summary?.totalCombinations ? Math.round((diagnosticData.summary.improving / diagnosticData.summary.totalCombinations) * 100) : 0}%)
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">🟡 Plateau</p>
                    <p className="text-2xl font-bold text-yellow-600">
                      {diagnosticData.summary?.plateau || 0} ({diagnosticData.summary?.totalCombinations ? Math.round((diagnosticData.summary.plateau / diagnosticData.summary.totalCombinations) * 100) : 0}%)
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">🔴 Regressing</p>
                    <p className="text-2xl font-bold text-red-600">
                      {diagnosticData.summary?.regressing || 0} ({diagnosticData.summary?.totalCombinations ? Math.round((diagnosticData.summary.regressing / diagnosticData.summary.totalCombinations) * 100) : 0}%)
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
                    Export Logs
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Detailed Results */}
            <Card>
              <CardHeader>
                <CardTitle>📋 Detailed Results</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 mb-4">
                  <div className="space-y-2">
                    <Label>Filter by Status</Label>
                    <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as 'all' | 'improving' | 'plateau' | 'regressing')}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="improving">🟢 Improving</SelectItem>
                        <SelectItem value="plateau">🟡 Plateau</SelectItem>
                        <SelectItem value="regressing">🔴 Regressing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Filter by Sub-Category</Label>
                    <Select value={subCategoryFilter} onValueChange={setSubCategoryFilter}>
                      <SelectTrigger className="w-[200px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Sub-Categories</SelectItem>
                        {Array.isArray(diagnosticData.results) && Array.from(new Set(diagnosticData.results.map(r => r.subCategory))).map(sub => (
                          <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Filter by Intensity Mode</Label>
                    <Select value={modeFilter} onValueChange={(v) => setModeFilter(v as 'all' | 'intense' | 'balanced' | 'subtle')}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Modes</SelectItem>
                        <SelectItem value="intense">🔥 INTENSE</SelectItem>
                        <SelectItem value="balanced">⚖️ BALANCED</SelectItem>
                        <SelectItem value="subtle">🌿 SUBTLE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Table>
                  <TableHeader>
                  <TableRow>
                    <TableHead>Sub-Category / Derivative / Mode</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Best Score</TableHead>
                    <TableHead>Iterations</TableHead>
                    <TableHead>Expand</TableHead>
                  </TableRow>
                  </TableHeader>
                  <TableBody>
                    {getFilteredResults().map((result) => (
                      <React.Fragment key={`${result.subCategory}-${result.derivative}-${result.mode}`}>
                        <TableRow className="cursor-pointer hover:bg-muted/50" onClick={() => {
                          setExpandedRow(expandedRow === `${result.subCategory}-${result.derivative}-${result.mode}` 
                            ? null 
                            : `${result.subCategory}-${result.derivative}-${result.mode}`
                          );
                        }}>
                          <TableCell className="font-medium">
                            {result.subCategory}
                            <br />
                            <span className="text-xs text-muted-foreground">
                              {result.derivative} • {result.mode?.toUpperCase() || 'N/A'}
                            </span>
                          </TableCell>
                          <TableCell>{getStatusBadge(result.status)}</TableCell>
                          <TableCell>{result.bestScore?.toFixed(2)}</TableCell>
                          <TableCell>{result.iterations.length}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">
                              {expandedRow === `${result.subCategory}-${result.derivative}-${result.mode}` ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                        
                        {expandedRow === `${result.subCategory}-${result.derivative}-${result.mode}` && (
                          <TableRow>
                            <TableCell colSpan={5} className="bg-muted/30">
                              <div className="p-4 space-y-4">
                                <h4 className="font-semibold mb-2">Iteration Details:</h4>
                                {result.iterations.map((iter) => (
                                  <div key={iter.iterationNumber} className="border-l-2 border-primary/30 pl-3 py-2 space-y-2">
                                    <div className="flex items-center gap-4 text-sm">
                                      <span className="font-mono font-semibold">Iter {iter.iterationNumber}:</span>
                                      <span>Score: {iter.score.toFixed(2)}</span>
                                      <span className={getDeltaColor(iter.delta)}>
                                        Delta: {iter.delta >= 0 ? '+' : ''}{iter.delta.toFixed(2)}
                                      </span>
                                      {(iter as IterationResult & { fallback?: boolean }).fallback && (
                                        <Badge variant="outline" className="ml-2 text-yellow-600 border-yellow-600">
                                          ⚠️ Fallback
                                        </Badge>
                                      )}
                                    </div>
                                    {iter.advice && iter.advice !== 'No advice available' && (
                                      <div className="text-sm pl-2">
                                        <span className="font-medium text-primary">💡 Conseils:</span>
                                        <div className="mt-1 text-muted-foreground whitespace-pre-wrap">
                                          {iter.advice.split(/\d+\.\s+/).filter(Boolean).map((tip, idx) => (
                                            <div key={idx} className="ml-4">
                                              {idx + 1}. {tip.trim()}
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDiagnostics;
