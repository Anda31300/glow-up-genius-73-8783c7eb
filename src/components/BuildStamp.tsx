import { useEffect, useState } from "react";

export const BuildStamp = () => {
  const [buildId, setBuildId] = useState<string>("");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Get build ID from window
    const id = window.__BUILD_ID__ || "unknown";
    setBuildId(id);

    // Show in non-production or if debug flag is set
    const shouldShow = !import.meta.env.PROD || localStorage.getItem("debug_build") === "true";
    setIsVisible(shouldShow);
  }, []);

  if (!isVisible || !buildId) return null;

  return (
    <div className="fixed bottom-2 left-2 z-50 px-2 py-1 bg-muted/80 backdrop-blur-sm rounded text-xs font-mono text-muted-foreground border border-border">
      build: {buildId.slice(0, 8)}
    </div>
  );
};
