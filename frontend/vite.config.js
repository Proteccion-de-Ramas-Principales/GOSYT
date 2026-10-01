import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react(), tailwindcss()],

  // Alias para importaciones más limpias
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  // Configuración para desarrollo (Docker)
  server: {
    host: "0.0.0.0", // 1. Esto es lo más IMPORTANTE (con comillas)
    port: 5173,
    
    proxy: {
    "/gosyt/": {
      target: "http://192.168.40.150:4001",
      changeOrigin: true,
    },

    "/socket.io": {
      target: "http://192.168.40.150:4001",
      changeOrigin: true,
      ws: true,
    },
  },

    watch: {
      usePolling: true,
      ignored: ["**/node_modules/**", "**/.pnpm-store/**"],
    },
  },

  // Configuración para producción
  build: {
    outDir: "dist",
    sourcemap: false, // Cambia a true si necesitas debuggear en producción
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
  ///<reference types="vitest"/>
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
  },
});
