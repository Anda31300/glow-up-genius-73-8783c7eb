import { ArrowRight, Sparkles, Zap, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import ExamplesSection from "./ExamplesSection";

const HeroSection = () => {
  const navigate = useNavigate();
  const [showExamples, setShowExamples] = useState(false);
  
  return (
    <section className="relative min-h-[70vh] flex flex-col items-center justify-center px-4 py-16 overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 gradient-hero opacity-10" />
      
      {/* Animated circles */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-secondary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />
      
      <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">Powered by AI</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold leading-tight">
          Your <span className="text-primary">AI Image Coach</span>
          <br />
          & One-Tap Enhancer
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Get instant AI-powered ratings, personalized tips, and magical one-tap enhancements for any image
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
          <Button 
            size="lg"
            className="gradient-hero text-white font-semibold px-8 py-6 text-lg shadow-elegant hover:shadow-coral transition-smooth group"
            onClick={() => navigate("/upload")}
          >
            Start Rating Now
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-smooth" />
          </Button>
          
          <Button 
            size="lg"
            variant="outline"
            className="border-2 font-semibold px-8 py-6 text-lg"
            onClick={() => setShowExamples(true)}
          >
            View Examples
          </Button>
        </div>
        
        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
          {[
            {
              icon: Sparkles,
              title: "AI Analysis",
              description: "Get detailed insights on any image"
            },
            {
              icon: Zap,
              title: "One-Tap Magic",
              description: "Enhance images instantly with AI"
            },
            {
              icon: TrendingUp,
              title: "Track Progress",
              description: "See your improvements over time"
            }
          ].map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index}
                className="p-6 rounded-2xl gradient-card shadow-elegant transition-smooth hover:shadow-coral hover:scale-105"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4 mx-auto">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      <ExamplesSection open={showExamples} onOpenChange={setShowExamples} />
    </section>
  );
};

export default HeroSection;
