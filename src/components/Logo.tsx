import { Camera } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Logo = () => {
  const navigate = useNavigate();
  
  return (
    <button 
      onClick={() => navigate("/")}
      className="flex items-center gap-2 transition-smooth hover:scale-105"
      aria-label="GlowRate Home"
    >
      <div className="relative w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-coral">
        <Camera className="w-6 h-6 text-primary-foreground" strokeWidth={2.5} />
        <div className="absolute inset-0 bg-primary rounded-full animate-ping opacity-20" style={{ animationIterationCount: 3 }} />
      </div>
      <span className="text-xl font-bold text-foreground">
        Glow<span className="text-primary">Rate</span>
      </span>
    </button>
  );
};

export default Logo;
