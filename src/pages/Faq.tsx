import { Link } from "react-router-dom";

const FAQS = [
  {
    question: "Is my photo stored permanently?",
    answer: "No. Photos are deleted from our servers immediately after processing. We keep no copies and share nothing with third parties.",
  },
  {
    question: "Which formats are supported?",
    answer: "JPG, PNG, and WebP. Maximum file size is 10 MB. For best results, use a clear portrait with good lighting.",
  },
  {
    question: "How are credits charged?",
    answer: "One analysis costs 1 credit. One enhancement costs 1 credit. You are never charged without explicit confirmation on screen.",
  },
  {
    question: "Can I use GlowRate for free?",
    answer: "Yes. Every new account includes free credits so you can try the full experience before purchasing more.",
  },
  {
    question: "How does the AI scoring work?",
    answer: "GlowRate evaluates 16 photo quality sub-scores across four categories: identity fidelity, aesthetic composition, technical sharpness, and theme coherence. The combined score guides which enhancements will have the most impact.",
  },
];

export default function Faq() {
  return (
    <div className="min-h-dvh">
      <main className="max-w-3xl mx-auto px-4 sm:px-8 py-14 sm:py-20">
        <div className="mb-12">
          <h1 className="text-3xl sm:text-4xl font-heading font-bold text-foreground mb-3">
            Frequently Asked Questions
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg">
            Everything you need to know about GlowRate.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {FAQS.map(({ question, answer }) => (
            <div
              key={question}
              className="p-6 rounded-2xl bg-card border border-border/40 shadow-sm"
            >
              <h2 className="font-heading font-semibold text-foreground mb-2">{question}</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">{answer}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity shadow-[0_2px_12px_hsl(var(--primary)/0.25)]"
          >
            Get started free
          </Link>
          <Link to="/how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            See how it works →
          </Link>
        </div>
      </main>
    </div>
  );
}
