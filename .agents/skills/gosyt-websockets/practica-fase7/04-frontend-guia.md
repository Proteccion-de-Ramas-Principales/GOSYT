# 04 — Frontend: IA y Analítica (Fase 7)

## Arquitectura del Frontend

```
Dashboard del Owner
    ├── /dashboard/analytics     ← Página principal con KPIs y gráficos
    └── /dashboard/ai-chat       ← Chat con el asistente IA
```

---

## Hook: `useAnalytics.ts`

### 📄 `frontend/src/hooks/useAnalytics.ts`

```typescript
import { useState, useEffect } from 'react';
// TODO: Importar useAuthApi (ya existe)
// TODO: Importar useAuth (para obtener company)

export const useAnalytics = () => {

    // TODO: Estado para los KPIs
    // const [kpis, setKpis] = useState(null);
    // const [alerts, setAlerts] = useState([]);
    // const [period, setPeriod] = useState<'week'|'month'|'year'>('week');
    // const [loading, setLoading] = useState(true);

    // TODO: Función fetchKpis(period)
    // Llama a GET /analytics/kpis?period={period}
    // Actualiza el estado de kpis

    // TODO: Función fetchAlerts()
    // Llama a GET /analytics/alerts
    // Actualiza el estado de alerts

    // TODO: Función markAsRead(alertId)
    // Llama a PATCH /analytics/alerts/{alertId}/read
    // Filtra la alerta del estado local para que desaparezca del panel

    // TODO: useEffect que llama fetchKpis(period) y fetchAlerts() al montar
    // Cada vez que period cambie → re-fetch de KPIs

    // TODO: Escuchar el evento WebSocket 'alert:new'
    // Cuando llegue → agregar la nueva alerta al estado (sin recargar)

    return { kpis, alerts, period, setPeriod, loading, markAsRead };
};
```

---

## Hook: `useAiChat.ts`

### 📄 `frontend/src/hooks/useAiChat.ts`

```typescript
// TODO: Estado messages: Array<{ role: 'user'|'assistant', content: string }>
// TODO: Estado isLoading: boolean (mientras la IA responde)

// TODO: Función sendMessage(text: string)
// 1. Agregar { role: 'user', content: text } al array de messages
// 2. setIsLoading(true)
// 3. Llamar a POST /ai/query con { message: text }
// 4. Agregar { role: 'assistant', content: response } al array
// 5. setIsLoading(false)

// TODO: Función clearHistory()
// Limpiar el array de messages localmente (sin borrar de BD)

export const useAiChat = () => {
    // TODO: implementar
    return { messages, isLoading, sendMessage, clearHistory };
};
```

---

## Componentes de la Página de Analytics

### 📄 `frontend/src/components/dashboard/KpiCard.tsx`

```tsx
// TODO: Props: { label: string, value: string|number, icon: string, trend?: number }
// Mostrar una tarjeta con:
// - Icono
// - Valor principal (bold, grande)
// - Label descriptivo
// - trend: si es positivo → flecha verde ↑, si negativo → flecha roja ↓

// Ejemplo visual:
// ┌─────────────────────┐
// │ 📋  24             │
// │ Órdenes esta semana │
// │ ↑ +12% vs anterior │
// └─────────────────────┘
```

### 📄 `frontend/src/components/dashboard/OrdersChart.tsx`

```tsx
// TODO: Props: { data: Array<{ date: string, count: number }> }
// Usar Recharts: <AreaChart> o <BarChart>
// Eje X: fechas (últimos 7 días)
// Eje Y: número de órdenes
// Color del área: el color primario del tema de GOSYT
```

### 📄 `frontend/src/components/dashboard/TechnicianLoadBar.tsx`

```tsx
// TODO: Props: { technicians: Array<{ name: string, activeOrders: number, maxOrders: number }> }
// Mostrar barras de progreso por técnico
// Si activeOrders > 5 → barra en color rojo (sobrecargado)
// Si 3-5 → amarillo (cargado)
// Si < 3 → verde (disponible)
```

### 📄 `frontend/src/components/dashboard/AlertBanner.tsx`

```tsx
// TODO: Props: { alerts: Alert[], onMarkRead: (id: number) => void }
// Mostrar panel de alertas activas
// Cada alerta tiene botón "Marcar como leída" → llama onMarkRead
// Si no hay alertas → mostrar estado vacío con mensaje positivo
```

---

## Página Principal: `AnalyticsDashboard.tsx`

### 📄 `frontend/src/pages/dashboard/AnalyticsDashboard.tsx`

```tsx
// TODO: Usar el hook useAnalytics

// Estructura de la página:
// 1. Fila superior: Selector de período (Semana / Mes / Año)
// 2. Grid de KpiCards (4 tarjetas: total, pendientes, completadas, tiempo promedio)
// 3. Gráfico de órdenes por día (OrdersChart)
// 4. Dos columnas: TechnicianLoadBar | AlertBanner
```

## Página: `ChatAI.tsx`

### 📄 `frontend/src/pages/dashboard/ChatAI.tsx`

```tsx
// TODO: Usar el hook useAiChat

// Estructura:
// - Lista de mensajes (user → derecha, assistant → izquierda)
// - Cada mensaje de assistant usa <ReactMarkdown> para renderizar
// - Input de texto + botón Enviar
// - Mientras isLoading → mostrar indicador de "escribiendo..."
// - Botón "Limpiar historial" en la esquina superior
```

---

## Tests del Frontend

### 📄 `frontend/src/__tests__/hooks/useAiChat.test.ts`

```typescript
// TODO: Mock de useAuthApi
// Test 1: sendMessage agrega mensaje del usuario inmediatamente al array
// Test 2: sendMessage agrega respuesta de la IA después del await
// Test 3: isLoading es true mientras espera respuesta
// Test 4: clearHistory vacía el array de messages
```

### 📄 `cypress/e2e/analytics.cy.ts` (E2E)

```typescript
// TODO:
// Test 1: Owner puede ver la página /dashboard/analytics después de login
// Test 2: Al cambiar el período a 'month', los KPIs cambian
// Test 3: El chat de IA recibe respuesta al enviar pregunta
// Test 4: Una alerta desaparece del panel al hacer clic en "Marcar como leída"
```

---

## Checklist de Implementación

- [ ] Instalar `recharts` y `react-markdown` en frontend: `npm install recharts react-markdown`
- [ ] Crear `useAnalytics.ts`
- [ ] Crear `useAiChat.ts`
- [ ] Crear componentes: `KpiCard`, `OrdersChart`, `TechnicianLoadBar`, `AlertBanner`
- [ ] Crear página `AnalyticsDashboard.tsx`
- [ ] Crear página `ChatAI.tsx`
- [ ] Agregar rutas en el router de React (`/dashboard/analytics`, `/dashboard/ai-chat`)
- [ ] Agregar links en el menú lateral del dashboard
- [ ] Escuchar `alert:new` por Socket.io en `useAnalytics`
- [ ] Escribir tests de hooks y E2E con Cypress
