import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],

  // Alias para importaciones más limpias
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // Configuración para desarrollo (Docker)
  server: {
    host: true,
    port: 5173,
    watch: {
      usePolling: true
    }
  },

  // Configuración para producción
  build: {
    outDir: 'dist',
    sourcemap: false, // Cambia a true si necesitas debuggear en producción
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        }
      }
    }
  },
  ///<reference types="vitest"/>
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
  }
})
