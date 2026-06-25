import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { Shield, Users, Gift, Tag, BarChart3, Loader2, ArrowLeft, Brain, Palette, CreditCard, TrendingUp, FlaskConical, ImageIcon, SlidersHorizontal } from "lucide-react";
import UsersManagement from "@/components/admin/UsersManagement";
import GiftCardsManagement from "@/components/admin/GiftCardsManagement";
import PromoCodesManagement from "@/components/admin/PromoCodesManagement";
import ThemeEditor from "@/components/admin/ThemeEditor";
import CreditsManagement from "@/components/admin/CreditsManagement";
import DailyEconomics from "@/components/admin/DailyEconomics";
import SimulatePurchase from "@/components/admin/SimulatePurchase";
import ShowcaseManagement from "@/components/admin/ShowcaseManagement";
import WatermarkSettings from "@/components/admin/WatermarkSettings";

const Admin = () => {
  const navigate = useNavigate();
  const { user, initialized } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRatings: 0,
    totalEnhancements: 0,
    pendingModeration: 0
  });

  useEffect(() => {
    if (initialized) {
      checkAdmin();
    }
  }, [initialized, user]);

  const checkAdmin = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }

    try {
      // ✅ Use secure server-side role checking
      const { data, error } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });

      if (error) throw error;

      if (!data) {
        toast.error(t('admin.accessDenied'));
        navigate("/");
        return;
      }

      setIsAdmin(true);
      await loadStats();
    } catch (error) {
      console.error('Error checking admin:', error);
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const [usersResult, ratingsResult, enhancementsResult, moderationResult] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('history').select('id', { count: 'exact', head: true }),
        supabase.from('credit_transactions').select('id', { count: 'exact', head: true }).eq('operation_type', 'deduction'),
        supabase.from('moderation_queue').select('id', { count: 'exact', head: true }).eq('status', 'pending')
      ]);

      setStats({
        totalUsers: usersResult.count || 0,
        totalRatings: ratingsResult.count || 0,
        totalEnhancements: enhancementsResult.count || 0,
        pendingModeration: moderationResult.count || 0
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-dvh pb-20 lg:pr-14">
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Logo />
          <div className="flex items-center gap-2 ml-auto">
            <Shield className="w-5 h-5 text-primary" />
            <span className="font-bold text-primary">Admin Panel</span>
          </div>
        </div>
      </header>
      
      <main className="container py-8">
        <h1 className="text-3xl font-bold mb-6">{t('admin.title')}</h1>
        
        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.stats.users')}</p>
                <p className="text-2xl font-bold">{stats.totalUsers}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.stats.analyses')}</p>
                <p className="text-2xl font-bold">{stats.totalRatings}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center">
                <Gift className="w-6 h-6 text-purple-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.stats.enhancements')}</p>
                <p className="text-2xl font-bold">{stats.totalEnhancements}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-500/10 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('admin.stats.inModeration')}</p>
                <p className="text-2xl font-bold">{stats.pendingModeration}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Access Tools */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="p-6">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              {t('admin.scoring.title')}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {t('admin.scoring.description')}
            </p>
            <Button
              onClick={() => navigate('/admin/scoring')}
              variant="outline"
              className="w-full"
            >
              {t('admin.scoring.open')}
            </Button>
          </Card>
          
          <Card className="p-6">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Shield className="w-5 h-5 text-orange-500" />
              {t('admin.jobs.title')}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {t('admin.jobs.description')}
            </p>
            <Button
              onClick={() => navigate('/admin/diagnostics')}
              variant="outline"
              className="w-full"
            >
              {t('admin.jobs.open')}
            </Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-500" />
              {t('admin.oracle.title')}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {t('admin.oracle.description')}
            </p>
            <Button
              onClick={() => navigate('/admin/oracle')}
              variant="outline"
              className="w-full"
            >
              {t('admin.oracle.open')}
            </Button>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="economics" className="space-y-6">
          <TabsList className="grid w-full grid-cols-10">
            <TabsTrigger value="economics">
              <TrendingUp className="w-4 h-4 mr-2" />
              Economics
            </TabsTrigger>
            <TabsTrigger value="moderation">
              <Shield className="w-4 h-4 mr-2" />
              {t('admin.tabs.moderation')}
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users className="w-4 h-4 mr-2" />
              {t('admin.tabs.users')}
            </TabsTrigger>
            <TabsTrigger value="credits">
              <CreditCard className="w-4 h-4 mr-2" />
              Credits
            </TabsTrigger>
            <TabsTrigger value="gifts">
              <Gift className="w-4 h-4 mr-2" />
              Gift Cards
            </TabsTrigger>
            <TabsTrigger value="promos">
              <Tag className="w-4 h-4 mr-2" />
              Promo Codes
            </TabsTrigger>
            <TabsTrigger value="themes">
              <Palette className="w-4 h-4 mr-2" />
              Themes
            </TabsTrigger>
            <TabsTrigger value="simulate">
              <FlaskConical className="w-4 h-4 mr-2" />
              Simulate
            </TabsTrigger>
            <TabsTrigger value="showcase">
              <ImageIcon className="w-4 h-4 mr-2" />
              Showcase
            </TabsTrigger>
            <TabsTrigger value="settings">
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* P2-1: Daily Economics dashboard */}
          <TabsContent value="economics">
            <DailyEconomics />
          </TabsContent>

          <TabsContent value="moderation">
            <Card className="p-12 text-center">
              <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {t('admin.moderationQueue')}
              </p>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <UsersManagement />
          </TabsContent>

          {/* P1-12: Credits dashboard — consumption, balance, block/unblock */}
          <TabsContent value="credits">
            <CreditsManagement />
          </TabsContent>

          <TabsContent value="gifts">
            <GiftCardsManagement />
          </TabsContent>

          <TabsContent value="promos">
            <PromoCodesManagement />
          </TabsContent>

          <TabsContent value="themes">
            <ThemeEditor />
          </TabsContent>

          <TabsContent value="simulate">
            <SimulatePurchase />
          </TabsContent>

          <TabsContent value="showcase">
            <ShowcaseManagement />
          </TabsContent>

          <TabsContent value="settings">
            <WatermarkSettings />
          </TabsContent>
        </Tabs>
      </main>
      
      <MobileNav />
    </div>
  );
};

export default Admin;
