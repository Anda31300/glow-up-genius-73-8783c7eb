import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, Upload, SearchX } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import Logo from "@/components/Logo";

const NotFound = () => {
  const location = useLocation();
  const { language } = useLanguage();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  const copy = language === 'fr'
    ? {
        title: "Page introuvable",
        subtitle: "On dirait que cette photo s'est perdue. Elle a dû partir chez le coiffeur.",
        path: `Route demandée : ${location.pathname}`,
        home: "Retour à l'accueil",
        upload: "Lancer un glow-up",
      }
    : {
        title: "Page not found",
        subtitle: "Looks like this photo wandered off. Maybe it's at the salon.",
        path: `Requested route: ${location.pathname}`,
        home: "Back home",
        upload: "Start a glow-up",
      };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6 bg-background">
      <div className="w-full max-w-md space-y-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-center">
          <Logo />
        </div>

        {/* Hero icon + 404 gradient */}
        <div className="relative inline-flex items-center justify-center">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse" aria-hidden="true" />
          <div className="relative flex flex-col items-center gap-2">
            <SearchX className="w-16 h-16 text-primary" strokeWidth={1.5} />
            <span
              className="text-6xl font-heading font-bold tracking-tight bg-gradient-to-br from-primary to-accent bg-clip-text text-transparent"
              aria-label="404"
            >
              404
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-heading font-semibold text-foreground">{copy.title}</h1>
          <p className="text-muted-foreground">{copy.subtitle}</p>
          <code className="text-xs text-muted-foreground/70 bg-muted px-2 py-1 rounded-md inline-block break-all">
            {copy.path}
          </code>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button asChild variant="outline" className="flex-1">
            <Link to="/">
              <Home className="w-4 h-4 mr-2" />
              {copy.home}
            </Link>
          </Button>
          <Button asChild className="flex-1 gradient-hero text-white btn-glow">
            <Link to="/upload">
              <Upload className="w-4 h-4 mr-2" />
              {copy.upload}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
