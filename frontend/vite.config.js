import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";
import process from "node:process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxyTarget = env.VITE_PROXY_TARGET || "http://localhost:4001";

  return {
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
          target: proxyTarget,
          changeOrigin: true,
        },

        "/socket.io": {
          target: proxyTarget,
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
      testTimeout: 15000,
    },
  };
});
