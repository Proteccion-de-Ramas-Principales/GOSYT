# 04b — Mini-Dashboard de Órdenes (MVP) — Fase 6

## ¿Qué es esto?

Un panel simple de conteos **sin IA** que el owner ve al entrar al dashboard.
Objetivo: salir a producción con algo útil antes de llegar a la Fase 7 (analítica completa).

```
┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐
│ 📋  Total  │ │ ⏳Pending  │ │ 🔧 En prog │ │ ✅ Complet │
│     32     │ │     8      │ │     12     │ │     12     │
└────────────┘ └────────────┘ └────────────┘ └────────────┘
```

**Diferencia con Fase 7:** aquí solo son counts SQL directos. Sin predicciones, sin gráficos avanzados, sin IA.

---

## Dónde vive este feature

> **Opción recomendada: dentro de `WorkOrdersPage.tsx` (Fase 6) como sección superior.**
>
> El owner ya va a ir a `/dashboard/orders` — mostramos las stats ahí arriba,
> antes de la lista de órdenes. No necesita una página nueva.

```
/dashboard/orders
│
├── [SECCIÓN NUEVA] Panel de stats (conteos por estado)  ← Este archivo
└── [YA EXISTE]     Lista de órdenes (04-frontend-guia.md)
```

---

## Backend: Endpoint de Stats

### Ruta nueva

```
GET /gosyt/orders/stats
Headers: Authorization: Bearer <token>
Middlewares: AuthenticateToken + checkSubscription + VerifyRole(['owner', 'jefe'])
```

### Respuesta esperada

```json
{
  "data": {
    "total": 32,
    "pendiente": 8,
    "asignada": 5,
    "en_progreso": 12,
    "completada": 12,
    "cancelada": 1,
    "urgentes": 3
  }
}
```

---

## Repositorio: método nuevo en `workOrderRepository.pg.ts`

```typescript
// TODO: Agregar método getStatsByCompany(companyId: number): Promise<OrderStats>
// Usa Sequelize con fn('COUNT') agrupado por estado:

import { fn, col, literal } from 'sequelize';

async getStatsByCompany(companyId: number) {
    // TODO 1: Consulta SQL que cuente órdenes agrupadas por estado:
    //   WorkOrderPg.findAll({
    //       where: { companyId },
    //       attributes: ['estado', [fn('COUNT', col('id')), 'count']],
    //       group: ['estado'],
    //       raw: true
    //   })
    // Resultado: [{ estado: 'pendiente', count: '8' }, { estado: 'en_progreso', count: '12' }, ...]

    // TODO 2: Transformar el array a un objeto plano:
    //   const stats = { total: 0, pendiente: 0, asignada: 0, en_progreso: 0, completada: 0, cancelada: 0 };
    //   rows.forEach(r => {
    //       stats[r.estado] = parseInt(r.count);
    //       stats.total += parseInt(r.count);
    //   });

    // TODO 3: Contar órdenes urgentes por separado:
    //   stats.urgentes = await WorkOrderPg.count({ where: { companyId, prioridad: 'urgente' } });

    // TODO 4: Retornar el objeto stats
}
```

---

## Servicio: en `workOrder.service.ts`

```typescript
// TODO: Agregar método getStats(companyId: number)
// Solo llama al repositorio y retorna el resultado:
async getStats(companyId: number) {
    return await workOrderRepository.getStatsByCompany(companyId);
}
```

---

## Controller: en `workOrder.controller.ts`

```typescript
// TODO: Agregar método getStats(req, res, next):
// 1. Extrae companyId de req.user.companyId
// 2. Llama a workOrderService.getStats(companyId)
// 3. Retorna 200 con los datos
```

---

## Ruta: en `workOrder.routes.ts`

```typescript
// TODO: Agregar ANTES de las rutas con :id (para evitar que 'stats' sea interpretado como un ID):
// router.get('/stats', AuthenticateToken, checkSubscription, VerifyRole(['owner','jefe']), workOrderController.getStats);

// ⚠️ ORDEN IMPORTA en Express:
// router.get('/stats', ...)     ← primero esta
// router.get('/:id', ...)       ← luego esta (si va primero, 'stats' es tratado como id)
```

---

## Frontend: Hook `useOrderStats.ts`

### 📄 `frontend/src/hooks/useOrderStats.ts`

```typescript
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContexts';
// TODO: importar useAuthApi o useApiExecutor

interface OrderStats {
    total: number;
    pendiente: number;
    asignada: number;
    en_progreso: number;
    completada: number;
    cancelada: number;
    urgentes: number;
}

export const useOrderStats = () => {
    // TODO: Estado: stats (OrderStats | null), loading: boolean

    // TODO: useEffect que llama GET /gosyt/orders/stats al montar
    // Actualiza el estado stats con la respuesta

    // TODO: Escuchar Socket.io 'order:status-changed':
    // Cuando cambia el estado de una orden → volver a llamar fetchStats()
    // Así los conteos se actualizan en tiempo real sin recargar la página

    return { stats, loading };
};
```

---

## Frontend: Componente `OrderStatsPanel.tsx`

### 📄 `frontend/src/components/orders/OrderStatsPanel.tsx`

```tsx
import { useOrderStats } from '@/hooks/useOrderStats';

// Colores por estado (consistentes en toda la app):
const STATUS_COLORS: Record<string, string> = {
    pendiente:   '#f59e0b',   // amber
    asignada:    '#3b82f6',   // blue
    en_progreso: '#8b5cf6',   // purple
    completada:  '#10b981',   // green
    cancelada:   '#ef4444',   // red
};

export default function OrderStatsPanel() {
    const { stats, loading } = useOrderStats();

    if (loading || !stats) return <div>Cargando...</div>;

    // TODO: Renderizar 4-5 tarjetas con el conteo de cada estado
    // Cada tarjeta tiene:
    //   - Número grande (el conteo)
    //   - Label del estado
    //   - Barra de progreso (porcentaje del total)
    //   - Color según STATUS_COLORS

    // Ejemplo de una tarjeta:
    return (
        <div className="stats-grid">
            {/* TODO: map sobre las claves del objeto stats */}
            {/* excepto 'total' y 'urgentes' que van aparte */}
            
            {/* Urgentes: puede ser un banner de alerta si urgentes > 0 */}
            {stats.urgentes > 0 && (
                <div className="urgentes-alert">
                    ⚡ {stats.urgentes} orden(es) urgente(s) sin completar
                </div>
            )}
        </div>
    );
}
```

---

## Integrar en `WorkOrdersPage.tsx`

```tsx
import OrderStatsPanel from '@/components/orders/OrderStatsPanel';

const WorkOrdersPage = () => {
    // ... código existente

    return (
        <div>
            <h1>Órdenes de Trabajo</h1>

            {/* NUEVO: Panel de stats — solo visible para owner y jefe */}
            {!esTecnico && <OrderStatsPanel />}

            {/* Lista de órdenes existente */}
            {/* ... */}
        </div>
    );
};
```

---

## Tests de Esta Feature

```typescript
// Unit — workOrder.service.test.ts:
// TODO: Test — getStats retorna objeto con todos los estados
// TODO: Test — stats.total === suma de todos los estados
// TODO: Test — urgentes cuenta solo órdenes con prioridad 'urgente' SIN importar el estado

// Integration — workOrder.routes.test.ts:
// TODO: Test — GET /orders/stats sin token → 401
// TODO: Test — GET /orders/stats con rol técnico → 403
// TODO: Test — GET /orders/stats con owner → 200 con objeto de stats correcto
// TODO: Test — stats NO incluye órdenes de otra empresa (isolación multiempresa)

// E2E — Cypress:
// TODO: Test — El owner ve el panel de stats al entrar a /dashboard/orders
// TODO: Test — Al cambiar el estado de una orden, el conteo se actualiza en tiempo real
```

---

## Checklist de Implementación (MVP)

**Backend (1–2 horas):**
- [ ] Método `getStatsByCompany()` en `workOrderRepository.pg.ts`
- [ ] Método `getStats()` en `workOrder.service.ts`
- [ ] Método `getStats()` en `workOrder.controller.ts`
- [ ] Ruta `GET /orders/stats` registrada ANTES de `GET /:id`

**Frontend (1–2 horas):**
- [ ] Hook `useOrderStats.ts`
- [ ] Componente `OrderStatsPanel.tsx`
- [ ] Integrar en `WorkOrdersPage.tsx` (solo para owner/jefe)
- [ ] Verificar que los colores de estado son consistentes con las tarjetas de órdenes

> 💡 **MVP listo en ~4 horas de trabajo.** No necesitas Recharts ni IA para esto.
> Los gráficos avanzados se agregan en Fase 7 sobre esta misma API.

---

## 🖱️ Drill-Down: Clic en tarjeta → filtra la lista → clic en orden → detalle

### ¿Qué es un drill-down?

Es cuando el usuario hace clic en un resumen (la tarjeta de "Pendiente: 8")
y la lista debajo **se filtra automáticamente** para mostrar solo esas 8 órdenes.
Luego puede hacer clic en cualquiera para ver el detalle completo.

```
Panel de stats:
┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐
│  Pendiente │ │ En progreso│ │ Completada │ │  Cancelada │
│     8      │◄── usuario  │     12     │     12     │
│  [activo]  │   hace clic │            │            │
└────────────┘ └────────────┘ └────────────┘ └────────────┘
        ↓
Lista de órdenes filtradas (solo las 8 pendientes):
┌─────────────────────────────────────────────────┐
│ 🔶 Reparar aire      │ Técnico: Juan  │ [Ver →] │
│ 🔶 Instalar bomba    │ Sin asignar    │ [Ver →] │
│ ...                                              │
└─────────────────────────────────────────────────┘
        ↓ clic en [Ver →]
/dashboard/orders/47  (OrderDetailPage con chat + evidencias)
```

---

### Estado activo en `WorkOrdersPage.tsx`

```tsx
// TODO: Agregar estado para el filtro activo:
const [filtroEstado, setFiltroEstado] = useState<string | null>(null);

// TODO: Filtrar las órdenes según el estado seleccionado:
const ordenesFiltradas = filtroEstado
    ? ordenes.filter(o => o.estado === filtroEstado)
    : ordenes;   // null → muestra todas
```

---

### Prop `onClick` en `OrderStatsPanel.tsx`

```tsx
// TODO: Cambiar la firma del componente para recibir el filtro activo:
interface Props {
    onFilterChange: (estado: string | null) => void;
    filtroActivo: string | null;
}

export default function OrderStatsPanel({ onFilterChange, filtroActivo }: Props) {
    // TODO: En cada tarjeta, agregar onClick:
    // onClick={() => onFilterChange(filtroActivo === estado ? null : estado)}
    // (si ya está activo → limpiar el filtro al hacer clic de nuevo)

    // TODO: Resaltar la tarjeta activa con un borde o shadow diferente:
    // className={filtroActivo === estado ? 'card card--active' : 'card'}
}
```

---

### Conectar en `WorkOrdersPage.tsx`

```tsx
<OrderStatsPanel
    onFilterChange={setFiltroEstado}
    filtroActivo={filtroEstado}
/>

{/* Mostrar qué filtro está activo con opción de limpiar */}
{filtroEstado && (
    <div className="filtro-activo">
        Mostrando: <strong>{filtroEstado}</strong>
        <button onClick={() => setFiltroEstado(null)}>✕ Ver todas</button>
    </div>
)}

{/* La lista recibe las órdenes ya filtradas */}
{ordenesFiltradas.map(orden => (
    <OrderCard
        key={orden.id}
        orden={orden}
        onClick={() => navigate(`/dashboard/orders/${orden.id}`)}  {/* ← entra al detalle */}
    />
))}
```

---

### Navegación al detalle: `OrderCard.tsx`

```tsx
// TODO: OrderCard recibe un prop onClick (o usa useNavigate directo):
import { useNavigate } from 'react-router-dom';

const navigate = useNavigate();

// Cada tarjeta tiene un botón o es clicable completa:
<div
    className="order-card"
    onClick={() => navigate(`/dashboard/orders/${orden.id}`)}
    role="button"
    tabIndex={0}     // accesibilidad: navegable con teclado
>
    <span className={`badge badge--${orden.estado}`}>{orden.estado}</span>
    <h3>{orden.titulo}</h3>
    <p>Técnico: {orden.tecnico?.nombre || 'Sin asignar'}</p>
    <span className="order-card__arrow">→</span>
</div>
```

---

### Ruta del detalle: `OrderDetailPage.tsx`

```tsx
// TODO: Crear frontend/src/pages/dashboard/OrderDetailPage.tsx
// Ruta: /dashboard/orders/:id

import { useParams } from 'react-router-dom';

const OrderDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    // TODO: Cargar la orden por id: GET /gosyt/orders/:id
    // TODO: Mostrar: título, estado, técnico asignado, descripción, fecha límite
    // TODO: Panel de chat (ChatPanel.tsx) — ver 00-aprendizaje.md
    // TODO: Lista de evidencias con botón de subir foto (EvidenceUpload.tsx)
    // TODO: Botones de acción según rol:
    //   owner/jefe: cambiar estado, asignar técnico, prorrogar, cancelar
    //   técnico:    cambiar a en_progreso, completar, subir evidencia
};

// En App.tsx:
// <Route path="/dashboard/orders/:id" element={<OrderDetailPage />} />
```

---

### Tests del Drill-Down

```typescript
// Unit — hook useOrders.test.ts:
// TODO: Test — filtroEstado=null retorna todas las órdenes
// TODO: Test — filtroEstado='pendiente' retorna solo las pendientes
// TODO: Test — clic de nuevo en la tarjeta activa → limpia el filtro (toggle)

// E2E — Cypress:
// TODO: cy.get('[data-testid="stat-card-pendiente"]').click()
//         → cy.get('[data-testid="order-card"]') deben ser solo de estado pendiente
// TODO: cy.get('[data-testid="order-card"]').first().click()
//         → URL debe cambiar a /dashboard/orders/:id
//         → cy.get('[data-testid="order-detail"]').should('be.visible')
```

---

## Checklist Completo (con drill-down)

**Backend (sin cambios nuevos):**
- [ ] `GET /orders/stats` — ya documentado arriba
- [ ] `GET /orders/:id` — ya en `workOrderRepository.findById()`

**Frontend (agregar al checklist anterior):**
- [ ] Estado `filtroEstado` en `WorkOrdersPage.tsx`
- [ ] Props `onFilterChange` y `filtroActivo` en `OrderStatsPanel.tsx`
- [ ] Toggle al hacer clic en tarjeta ya activa → limpia el filtro
- [ ] Banner "Mostrando: pendiente [✕ Ver todas]"
- [ ] `OrderCard.tsx` clicable que navega a `/dashboard/orders/:id`
- [ ] `OrderDetailPage.tsx` con chat + evidencias
- [ ] Ruta `/dashboard/orders/:id` en `App.tsx`
- [ ] `data-testid` en las tarjetas para tests E2E

