# 02 — Arquitectura Frontend por Features

El frontend (`frontend/src/`) está construido con **React 18 + Vite 7 + TypeScript + Tailwind CSS v4 + DaisyUI 5 + TanStack Query v5**.

---

## 1. Estructura de carpetas (`frontend/src/`)

```text
frontend/src/
├── assets/
├── components/           Componentes compartidos (ej. Sidebar, Header, botones)
├── config/
│   ├── features.ts       Feature flags (VITE_FEATURE_*)
│   ├── countries.ts
│   └── inputs.ts
├── contexts/
│   ├── AuthContexts.tsx  Sesión en memoria, refresh silencioso, logout
│   └── SocketContext.tsx Conexión única de Socket.io
├── features/             Módulos de negocio autocontenidos
│   ├── auth/
│   ├── dashboard/
│   ├── dashboard-superAdmin/
│   ├── employees/
│   ├── lead/
│   ├── notifications/
│   ├── profile/
│   ├── subscriptions/
│   └── work-orders/
├── hooks/
│   ├── api/useApiExecutor.ts   Wrapper común sobre request() con manejo de loading y toasts
│   └── useGlobalSocketListeners.ts  Escucha global de eventos Socket.io → invalida TanStack Query
├── layouts/              DashboardLayout (con <Outlet />), layouts públicos
├── lib/
│   └── queryKeys.ts      Claves centralizadas de TanStack Query
├── routes/               Rutas públicas y protegidas (PrivateRoute)
├── services/
│   ├── http/request.ts   Cliente fetch con inyección de Bearer token y auto-refresh en 401
│   ├── alert.ts          Toasts (SweetAlert2)
│   └── swal.ts           Modales de confirmación
└── utils/
```

---

## 2. Anatomía interna de un `feature`

Tomando `frontend/src/features/work-orders/` como modelo estándar:

```text
features/work-orders/
├── api/                  Funciones HTTP puras (usando request() o useApiExecutor)
├── components/           Componentes visuales de dominio + detail/tabs/
├── hooks/
│   ├── TanStack-Query/   useXxxQuery.ts y useXxxMutation.ts
│   ├── WebSockets/       useSocketOrders.ts, useSocketChat.ts
│   └── useWorkOrders.ts  Hooks de estado de vista / filtros
├── pages/                Páginas montadas en el router (WorkOrdersPage.tsx)
├── types/                Interfaces TypeScript (WorkOrder, ChatMessage, etc.)
├── utils/                Formateadores, cálculo SLA en cliente, sonidos
└── __tests__/            Pruebas Vitest + Testing Library
```

---

## 3. Dos patrones válidos para la capa `api/`

En el código actual verás dos formas de escribir llamadas HTTP:

1. **Con `useApiExecutor` (patrón de `work-orders`):** ver `frontend/src/features/work-orders/api/useWorkOrdersApi.ts`. Centraliza `loading` y los mensajes de error vía `showErrorToast` mediante un callback `executeApiCall(...)`.
2. **Funciones puras asíncronas con `request()` (patrón de `dashboard-superAdmin`):** ver `frontend/src/features/dashboard-superAdmin/api/superAdmin.api.ts`. No guardan estado ni disparan toasts; solo hacen `request(...)`, validan `res?.success` y lanzan `Error` para que TanStack Query (`useQuery` / `useMutation`) maneje `isPending`, `isError` y los toasts en `onSuccess`/`onError`.

> [!TIP]
> Para módulos nuevos que usen **TanStack Query**, el patrón de funciones puras (`superAdmin.api.ts`) es más fácil de probar en Vitest y evita efectos secundarios duplicados. Si extiendes `work-orders`, puedes mantener cualquiera de los dos siendo consistente dentro de la misma carpeta.

---

## 4. TanStack Query + Socket.io (sincronización de estado)

- Todas las llaves de caché se declaran en `frontend/src/lib/queryKeys.ts` (ej. `workOrdersKeys.list(...)`, `chatKeys.order(orderId)`).
- Cuando una mutación termina (`useMutation`), actualiza la caché o llama `queryClient.invalidateQueries({ queryKey: ... })`.
- Cuando otro usuario cambia algo en el servidor, el backend emite un evento Socket.io y el listener del cliente (`useGlobalSocketListeners.ts` o un hook específico como `useSocketChat.ts`) invalida la `queryKey` correspondiente para refrescar la pantalla sin recargar el navegador.

---

## 5. Identidad visual y reglas de UI

- Paleta: azul marino oscuro en navegación (`brand`), turquesa en acciones y activos, fondos claros azulados (`slate-50`), tarjetas blancas con bordes suaves (`border-slate-200`), badges de estado/prioridad e iconos **Lucide** (`lucide-react`).
- **No agregar librerías de UI nuevas** sin aprobación (ya existen Tailwind v4, DaisyUI 5, Headless UI, SweetAlert2 y Lucide).
- Todo componente nuevo debe diseñarse **mobile-first** y verificarse en 360, 390, 768, 1024, 1280 y 1440 px.
