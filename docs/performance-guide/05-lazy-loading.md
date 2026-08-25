# Carga diferida (lazy loading) e importación dinámica

## 🧠 Conceptos y Explicación Profunda
Cuando construyes el frontend de GOSYT (con React/Vite, por ejemplo), el "Bundler" toma todos tus cientos de archivos TypeScript y CSS y los compila en un par de archivos estáticos (ej. `index-8a3b.js`). 
Si tu app crece y tiene 50 pantallas, ese archivo `.js` puede llegar a pesar 5MB o 10MB. 
Cuando un usuario visita tu web por primera vez, **su navegador se quedará en blanco hasta que descargue y lea los 10MB**, aunque el usuario solo quiera ver la pantalla de Login (que pesa 50KB).

La **Carga Diferida (Code Splitting / Lazy Loading)** le dice al Bundler: "Crea un archivo JS separado para cada pantalla. Y dile al navegador que solo lo descargue cuando el usuario haga clic en el botón para ir a esa pantalla". 

## 🚫 El problema (Lo que NO debes hacer)
```tsx
// ❌ Importaciones Síncronas Masivas (Anti-patrón de ruteo)
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ChartAnalyticsAdvanced from './pages/ChartAnalyticsAdvanced'; // Pesa 2MB!
import PDFReportGenerator from './pages/PDFReportGenerator'; // Pesa 3MB!

export const Router = () => (
  <Routes>
    {/* El usuario que entra al Login acaba de descargar 5MB de librerías PDF inútilmente */}
    <Route path="/login" element={<LoginPage />} /> 
    <Route path="/analytics" element={<ChartAnalyticsAdvanced />} />
  </Routes>
);
```

## ✅ La solución y Ejemplos Prácticos (GOSYT)

### Implementación con React Router y Suspense
Separaremos el código para que las pantallas pesadas solo viajen por la red cuando son solicitadas.

```tsx
import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';

// 1. Pantallas Iniciales: Importación normal. Queremos que el login aparezca INSTANTÁNEAMENTE.
import LoginPage from './pages/LoginPage';

// 2. Pantallas Diferidas: Se envuelven en lazy(). React creará un chunk separado (ej. chunk-analytics.js)
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ChartAnalyticsAdvanced = lazy(() => import('./pages/ChartAnalyticsAdvanced'));
const PDFReportGenerator = lazy(() => import('./pages/PDFReportGenerator'));

// 3. Fallback visual genérico
const PageLoader = () => <div className="animate-pulse">Cargando módulo...</div>;

export const Router = () => {
  return (
    // Suspense intercepta el momento en el que el usuario hace clic en una ruta nueva,
    // muestra el PageLoader mientras el archivo JS viaja por la red (toma milisegundos),
    // y luego renderiza la pantalla real.
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        {/* Estas rutas ahora son eficientes */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analytics" element={<ChartAnalyticsAdvanced />} />
        <Route path="/reports" element={<PDFReportGenerator />} />
      </Routes>
    </Suspense>
  );
};
```

## 🚀 Playbook: Cómo aplicarlo en futuras features
Dentro de unos meses te piden crear una nueva sección gigantesca llamada **"CRM Avanzado Multicanal"** con gráficos interactivos.
1. **Desarrolla normalmente:** Trabajas en tu carpeta `src/pages/CrmAvanzado/`.
2. **Conecta la ruta:** Cuando vayas al archivo principal del Router para conectar tu página, detente.
3. **No uses `import Crm from ...`**: En su lugar usa `const Crm = lazy(() => import('./pages/CrmAvanzado'))`.
4. **Módulos modales:** ¿Tienes un Modal gigante que permite editar un Excel que solo se abre a veces? No lo importes estáticamente dentro de tu página. Usa `lazy()` para que el Excel-Editor solo se descargue si el usuario hace clic en "Abrir Modal".

## ✅ Checklist de validación final
- [ ] La pantalla raíz (`/`) o el `Login` se cargan de forma estática (sin lazy) para evitar el parpadeo del Suspense en la carga inicial.
- [ ] Todas las demás rutas de alto nivel en el Router están usando `lazy()`.
- [ ] El componente envolvente `<Suspense>` tiene un `fallback` amigable con la UI (un skeleton o un spinner estilizado, no solo la palabra "Cargando").
