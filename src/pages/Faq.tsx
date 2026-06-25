import { Link } from "react-router-dom";

const FAQS = [
  {
    question: "How does GlowRate work?",
    answer: "Upload a portrait — GlowRate's AI scores 16 photo quality criteria (identity, aesthetics, sharpness, and theme), then generates enhanced variants tailored to your weakest areas. You pick the version you prefer and download it.",
  },
  {
    question: "What happens to my uploaded photos?",
    answer: "Your photos are processed by AI providers (Google Gemini for analysis, Replicate for generation) to produce your results. Original uploads may be stored for up to 90 days after last use; enhanced results for up to 365 days. You can clear your history at any time from the app. Your data is never sold.",
  },
  {
    question: "Are my photos used to train AI models?",
    answer: "GlowRate does not use your photos to train its own models. AI processing partners operate under strict data processing agreements and do not use your data for third-party model training.",
  },
  {
    question: "How are credits charged?",
    answer: "Analyzing a photo costs 1 credit. Generating an enhanced result costs 5 credits (Nano Banana) or 10 credits (Nano Banana 2). You are never charged without explicit on-screen confirmation.",
  },
  {
    question: "Can I use GlowRate for free?",
    answer: "Yes. Every new account starts with 12 free credits — no credit card required. You can run a full analysis and generate enhancements before deciding whether to purchase more.",
  },
  {
    question: "Can I delete my account and data?",
    answer: "Yes. You can clear your history at any time from the app. To request permanent account and data deletion, go to Profile → Privacy. Once deletion is completed, it cannot be undone.",
  },
  {
    question: "Which photo formats are supported?",
    answer: "JPG, PNG, and WebP. Maximum file size is 10 MB. For best results, use a well-lit portrait with a clear subject.",
  },
];

export default function Faq() {
  return (
    <div className="min-h-dvh pb-20 lg:pb-8">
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
