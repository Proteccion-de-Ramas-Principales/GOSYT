import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/

// Configuración de Vite para Docker
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server:{
    host:true,            // Permite acceso desde fuera del contenedor
    port:5173,            // Puerto de desarrollo
    watch:{
      usePolling: true    // Necesario para ver cambios en Windows + Docker
    }
  }
})
