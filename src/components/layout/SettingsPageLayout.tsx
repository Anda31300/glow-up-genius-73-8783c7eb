import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface SettingsPageLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function SettingsPageLayout({ title, subtitle, children }: SettingsPageLayoutProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col lg:pr-14">
      <header
        className="sticky top-0 z-40 flex items-center gap-3 px-4 border-b border-border bg-background/95 backdrop-blur-sm"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: '0.75rem', paddingLeft: 'max(1rem, env(safe-area-inset-left))' }}
      >
        <button
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="flex items-center justify-center w-9 h-9 rounded-xl hover:bg-muted transition-colors shrink-0"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-heading font-semibold truncate">{title}</h1>
          {subtitle && <p className="text-xs text-muted-foreground truncate">{subtitle}</p>}
        </div>
      </header>
      <main
        className="flex-1 px-4 py-4 lg:max-w-2xl lg:mx-auto"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 5rem)' }}
      >
        {children}
      </main>
    </div>
  );
}
