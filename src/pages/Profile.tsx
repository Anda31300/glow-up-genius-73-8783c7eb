import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Settings, CreditCard, LogIn } from "lucide-react";

const Profile = () => {
  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container py-4">
          <Logo />
        </div>
      </header>
      
      <main className="container py-8 space-y-6">
        <h1 className="text-3xl font-bold">Profile</h1>
        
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
          
          <Button className="gradient-hero text-white font-semibold">
            <LogIn className="w-4 h-4 mr-2" />
            Sign In / Sign Up
          </Button>
        </Card>
        
        <div className="space-y-3">
          <Button variant="outline" className="w-full justify-start" disabled>
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
          
          <Button variant="outline" className="w-full justify-start" disabled>
            <CreditCard className="w-4 h-4 mr-2" />
            Subscription Plans
          </Button>
        </div>
      </main>
      
      <MobileNav />
    </div>
  );
};

export default Profile;
