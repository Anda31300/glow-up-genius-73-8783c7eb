import { Upload, Zap, Star } from "lucide-react";
import { Link } from "react-router-dom";

const STEPS = [
  {
    icon: Upload,
    number: "01",
    title: "Upload your photo",
    description: "Drop any portrait, selfie, or professional shot — JPG, PNG, or WebP up to 10 MB.",
  },
  {
    icon: Zap,
    number: "02",
    title: "AI scores 16 quality criteria",
    description: "Our engine evaluates identity, aesthetics, technical sharpness, and theme coherence in seconds.",
  },
  {
    icon: Star,
    number: "03",
    title: "Choose your best version",
    description: "Get 4 AI-enhanced variants. Compare, refine, and download — your photo, elevated.",
  },
];

export default function HowItWorks() {
  return (
    <div className="min-h-dvh pb-20 lg:pb-8">
      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-14 sm:py-20">
        <div className="mb-12">
          <h1 className="text-3xl sm:text-4xl font-heading font-bold text-foreground mb-3">
            How It Works
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-xl">
            Three steps from any photo to its best version.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, number, title, description }) => (
            <div
              key={number}
              className="flex flex-col gap-4 p-6 rounded-2xl bg-card border border-border/40 shadow-sm"
            >
              <span className="text-5xl font-heading font-bold text-primary/15 leading-none">
                {number}
              </span>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <h2 className="font-heading font-semibold text-foreground">{title}</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity shadow-[0_2px_12px_hsl(var(--primary)/0.25)]"
          >
            Try it free
          </Link>
          <Link to="/faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Read the FAQ →
          </Link>
        </div>
      </main>
    </div>
  );
}
