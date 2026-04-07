import { defineConfig, Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import fs from "fs";

// Build ID plugin for cache busting and sync verification
function buildIdPlugin(): Plugin {
  const BUILD_ID = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  const BUILD_TS = new Date().toISOString();
  
  return {
    name: 'build-id-injector',
    buildStart() {
      // Write build info to public directory
      const buildInfo = JSON.stringify({ buildId: BUILD_ID, ts: BUILD_TS });
      fs.writeFileSync(path.resolve(__dirname, 'public/__build.json'), buildInfo);
    },
    transformIndexHtml(html) {
      // Inject build ID into HTML
      return html.replace(
        '<head>',
        `<head>\n    <script>window.__BUILD_ID__="${BUILD_ID}";</script>`
      );
    },
    config() {
      return {
        define: {
          __BUILD_ID__: JSON.stringify(BUILD_ID),
        }
      };
    }
  };
}

// Force-sync: 2025-11-08T10:15:00Z - GitHub integration repair
// SW disabled: 2025-11-08T10:30:00Z - Killer SW deployed to purge caches
// Zero-cache: 2025-11-08T11:00:00Z - Build ID tracking + auto-refresh
// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    buildIdPlugin(),
    mode === "development" && componentTagger(),
  ].filter(Boolean),
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom/') || id.includes('node_modules/react/') || id.includes('node_modules/react-router-dom/')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/@radix-ui/') || id.includes('node_modules/lucide-react/')) {
            return 'ui-vendor';
          }
          if (id.includes('node_modules/@tanstack/react-query/')) {
            return 'query-vendor';
          }
          if (id.includes('node_modules/@supabase/supabase-js/')) {
            return 'supabase-vendor';
          }
          if (id.includes('src/lib/translations/')) {
            return 'translations';
          }
        }
      }
    },
    chunkSizeWarningLimit: 300
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      react: path.resolve(__dirname, "node_modules/react"),
      "react-dom": path.resolve(__dirname, "node_modules/react-dom"),
      "react/jsx-runtime": path.resolve(__dirname, "node_modules/react/jsx-runtime.js"),
      "react/jsx-dev-runtime": path.resolve(__dirname, "node_modules/react/jsx-dev-runtime.js"),
    },
    dedupe: ["react", "react-dom"],
  },
  optimizeDeps: {
    include: ["react", "react-dom"],
  },
}));
