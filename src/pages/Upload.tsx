import Logo from "@/components/Logo";
import UploadZone from "@/components/UploadZone";
import MobileNav from "@/components/MobileNav";

const Upload = () => {
  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container py-4">
          <Logo />
        </div>
      </header>
      
      <main className="container py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Upload Your Image</h1>
          <p className="text-muted-foreground">
            Get instant AI-powered analysis and enhancement suggestions
          </p>
        </div>
        
        <UploadZone />
      </main>
      
      <MobileNav />
    </div>
  );
};

export default Upload;
