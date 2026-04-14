import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Settings, CreditCard, LogIn, LogOut, Crown, Shield, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Profile = () => {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const { t } = useLanguage();
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    
    // Load profile and roles
    const [profileResult, rolesResult] = await Promise.all([
      supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single(),
      supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
    ]);

    if (profileResult.error) {
      console.error('Error loading profile:', profileResult.error);
      return;
    }

    // Combine profile with roles
    const profileWithRoles = {
      ...profileResult.data,
      roles: rolesResult.data?.map(r => r.role) || [],
      role: rolesResult.data?.[0]?.role || 'user' // For compatibility
    };

    setProfile(profileWithRoles);
  };

  const handleSignOut = async () => {
    if (window.confirm(t('profile.logoutConfirm'))) {
      await signOut();
      toast.success(t('profile.logout'));
      navigate("/");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pb-20 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" aria-label="Go back" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Logo />
        </div>
      </header>
      
      <main className="container py-8 space-y-6">
        <h1 className="text-3xl font-heading font-bold tracking-tight">{t('profile.title')}</h1>
        
        {!user ? (
          <Card className="p-8 text-center space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <User className="w-10 h-10 text-primary" />
            </div>
            
            <div>
              <h2 className="text-xl font-semibold mb-2">Welcome to GlowRate!</h2>
              <p className="text-muted-foreground">
                Sign in to access all features
              </p>
            </div>
            
            <Button 
              className="gradient-hero text-white font-semibold"
              onClick={() => navigate("/auth")}
            >
              <LogIn className="w-4 h-4 mr-2" />
              Sign In / Sign Up
            </Button>
          </Card>
        ) : (
          <>
            <Card className="p-8 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="w-10 h-10 text-primary" />
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold">{profile?.username || t('nav.profile')}</h2>
                  <p className="text-muted-foreground">{user.email}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Crown className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium capitalize">
                      {profile?.role === 'admin' ? 'Premium' : (profile?.subscription_status || 'freemium')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-muted-foreground">{t('profile.credits')}</p>
                  <p className="text-2xl font-bold text-primary">{profile?.credits || 0}</p>
                  <p className="text-xs text-muted-foreground">{t('profile.creditsRemaining')}</p>
                </div>
                <div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate("/plans")}
                  >
                    {t('profile.buyCredits')}
                  </Button>
                </div>
              </div>
            </Card>

            <div className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate("/settings")}
              >
                <Settings className="w-4 h-4 mr-2" />
                {t('profile.settings')}
              </Button>

              {profile?.role === 'admin' && (
                <Button 
                  variant="outline" 
                  className="w-full justify-start border-primary text-primary hover:bg-primary/10"
                  onClick={() => navigate("/admin")}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Admin Panel
                </Button>
              )}

              <Button 
                variant="outline" 
                className="w-full justify-start text-destructive hover:text-destructive"
                onClick={handleSignOut}
              >
                <LogOut className="w-4 h-4 mr-2" />
                {t('profile.logout')}
              </Button>
            </div>
          </>
        )}
      </main>
      
      <MobileNav />
    </div>
  );
};

export default Profile;
