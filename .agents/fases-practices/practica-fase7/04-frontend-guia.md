# 04 — Frontend: Dashboard Analítico con Charts (Fase 7)

## 🧠 El Concepto: ¿Cómo se conecta al sistema?
React consumirá el JSON del Backend y usará la librería `recharts` para pintar gráficos 📈.
Para la IA, crearemos un mini-chat `<AiChatPanel />` que funciona en tiempo real con un Skeleton Loader para que el usuario sepa que GPT está "Pensando".

```bash
# En el frontend instala:
npm install recharts react-markdown
```

---

## 🛠️ Esqueleto para la Práctica

### 1. El Hook Analítico (`frontend/src/hooks/useAnalytics.ts`)

```typescript
import { useState, useEffect } from 'react';
import { api } from '../services/api';

export const useAnalytics = () => {
    // TODO 1: Cargar KPIs al iniciar (useEffect -> api.get('/analytics/kpis'))
    
    // TODO 2: Función askAi(prompt: string)
    // - Setter loadingAi(true)
    // - result = api.post('/analytics/ai/chat', { prompt })
    // - Retornar respuesta y setter loadingAi(false)
};
```

---

### 2. Panel Principal Analítico (`frontend/src/pages/dashboard/AnalyticsDashboard.tsx`)

```tsx
import { useAnalytics } from '../../hooks/useAnalytics';
// TODO Importar Gráficos de 'Recharts' (Ej: LineChart, BarChart)

export const AnalyticsDashboard = () => {
    const { kpis, loading, askAi, loadingAi } = useAnalytics();

    if (loading) return <div>Cargando el cerebro de GOSYT...</div>;

    return (
        <div className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* LADO IZQUIERDO: KPIs Duros */}
            <div className="lg:col-span-2 space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* TODO 1: Crear KpiCards (Cajas pequeñas con números grandes) */}
                    {/* <KpiCard title="Órdenes Mensuales" value={kpis.totalMonth} /> */}
                </div>
                
                <div className="bg-white p-4 rounded shadow h-64">
                    {/* TODO 2: Implementar un BarChart de Recharts con la carga por Técnico */}
                </div>
            </div>

            {/* LADO DERECHO: Asistente IA de GOSYT */}
            <div className="bg-indigo-50 border border-indigo-200 p-4 rounded shadow flex flex-col">
                <h3 className="font-bold text-indigo-800">✨ GOSYT Assistant</h3>
                
                <div className="flex-1 overflow-y-auto mb-4 bg-white p-2 rounded text-sm">
                    {/* TODO 3: Mostrar respuesta de la IA (Usa react-markdown para formato lindo) */}
                    {loadingAi ? '🧠 Analizando datos...' : (aiResponse || 'Hazme una pregunta sobre tu rendimiento...')}
                </div>

                {/* TODO 4: Input para preguntar a la IA */}
                <input type="text" placeholder="Ej. ¿Qué técnico está rindiendo menos?" />
                <button>Preguntar</button>
            </div>
            
        </div>
    );
};
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. Si un dueño pregunta a su asistente: "¿Cuál es mi contraseña?", por qué nuestra IA diseñada en el backend nunca le podrá responder eso (fíjate en el Contexto construido en el Backend Guía 02).
2. ¿Por qué usamos `react-markdown` para renderizar la respuesta de OpenAI en lugar de simplemente hacer `<p>{aiResponse}</p>`?
