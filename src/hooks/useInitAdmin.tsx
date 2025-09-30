import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const useInitAdmin = () => {
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const initAdmin = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("init-admin");
        
        if (error) {
          console.error("Failed to initialize admin:", error);
        } else {
          console.log("Admin initialization:", data);
        }
      } catch (error) {
        console.error("Error calling init-admin function:", error);
      } finally {
        setInitialized(true);
      }
    };

    if (!initialized) {
      initAdmin();
    }
  }, [initialized]);

  return { initialized };
};
