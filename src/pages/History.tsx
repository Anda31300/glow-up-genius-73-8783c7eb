import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Card } from "@/components/ui/card";
import { Clock } from "lucide-react";

const History = () => {
  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container py-4">
          <Logo />
        </div>
      </header>
      
      <main className="container py-8">
        <h1 className="text-3xl font-bold mb-6">History</h1>
        
        <Card className="p-12 text-center">
          <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            Your rating history will appear here
          </p>
        </Card>
      </main>
      
      <MobileNav />
    </div>
  );
};

export default History;
