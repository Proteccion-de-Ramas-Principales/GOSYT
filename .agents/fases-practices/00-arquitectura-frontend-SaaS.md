# 🏗️ Arquitectura Definitiva Frontend SaaS (GOSYT)

Cuando una aplicación crece (como GOSYT, que va a tener Pagos, Inteligencia Artificial, Gamificación y WebSockets), organizar por "tipo de archivo" (todos los hooks juntos, todos los componentes juntos) se vuelve una pesadilla insostenible.

La solución que usan equipos grandes (Netflix, Spotify, Vercel) en React se llama **Feature-Driven Architecture** (Arquitectura orientada a Funcionalidades).

La regla de oro es: **"Agrupa por Dominio de Negocio, no por Tipo de Archivo."**

---

## 📂 Árbol de Directorios Ideal (El Objetivo)

Así es como debería verse tu carpeta `src/` cuando lleguemos a la Fase 9:

```text
src/
 ├── assets/                 # Imágenes, iconos, logos globales (vite.svg, etc)
 │
 ├── config/                 # Constantes globales y variables de entorno seguras
 │    ├── env.ts             # Exportas import.meta.env.VITE_API_URL
 │    └── constants.ts       # Exportas ROLES_PERMITIDOS, MAX_UPLOAD_SIZE
 │
 ├── lib/  (o services/)     # Inicialización de librerías de terceros (El mundo exterior)
 │    ├── axios.ts           # (Tu request.ts) Configuración pura de Axios/Fetch con interceptores
 │    ├── socket.ts          # Instancia base de Socket.io
 │    └── stripe.ts          # Configuración de Stripe.js
 │
 ├── utils/  (o helpers/)    # Funciones PURAS de JS. Entra un dato, sale un dato. ¡SIN REACT!
 │    ├── formatters.ts      # formatCurrency(), formatDate()
 │    ├── validators.ts      # isValidEmail(), isStrongPassword()
 │    └── auth-storage.ts    # localStorage getters/setters
 │
 ├── types/                  # SOLO Tipados GLOBALES que se usan en 3+ módulos distintos
 │    ├── apiResponse.d.ts 
 │    └── auth.d.ts 
 │
 ├── hooks/                  # SOLO Hooks GLOBALES que no tocan reglas de negocio
 │    ├── useDebounce.ts     # Hook para retrasar inputs de búsqueda
 │    ├── useSocket.ts       # Hook base para escuchar/emitir
 │    └── useWindowSize.ts   # Saber si estás en movil o PC
 │
 ├── contexts/               # Proveedores de estado GLOBAL de React
 │    ├── AuthContext.tsx    # (El que ya tienes)
 │    └── ThemeContext.tsx   # (Si pones Modo Oscuro)
 │
 ├── layouts/                # Las fundas estructurales de las páginas
 │    ├── DashboardLayout.tsx# Sidebar + Header con campanita
 │    └── AuthLayout.tsx     # El fondo azul dividido a la mitad de tu login
 │
 ├── router/                 # Enrutamiento principal
 │    ├── AppRoutes.tsx      # Tu switch central
 │    └── PrivateRoute.tsx   # El guardián de roles
 │
 ├── components/             # SOLO Componentes UI "Tontos" y reutilizables en TODA la app
 │    ├── ui/                
 │    │    ├── Button.tsx    # Tu botón azul estándar
 │    │    ├── Modal.tsx     
 │    │    ├── Spinner.tsx
 │    │    └── Table.tsx
 │
 └── features/               # 🔥 EL CORAZÓN DE GOSYT 🔥 (Arquitectura por Sub-Módulos)
      │
      ├── auth/              # 🔒 TODO lo relacionado a Iniciar Sesión/Registro
      │    ├── api/          # Peticiones de Auth (useAuthApi.ts va AQUÍ)
      │    ├── components/   # LoginForm.tsx, RegisterForm.tsx
      │    ├── types/        # loginPayload.d.ts
      │    └── pages/        # LoginPage.tsx, RegisterPage.tsx
      │
      ├── work-orders/       # 🛠️ TODO lo relacionado a las Órdenes
      │    ├── api/          # useOrdersApi.ts va AQUÍ
      │    ├── hooks/        # useOrderChat.ts va AQUÍ
      │    ├── components/   # WorkOrderCard.tsx, WorkOrderList.tsx
      │    └── pages/        # OrdersDashboard.tsx, OrderDetailPage.tsx
      │
      ├── subscriptions/     # 💳 Planes y Pagos 
      │    ├── api/          # useSubscriptionApi.ts
      │    └── components/   # PricingTable.tsx, StripeCheckoutBtn.tsx
      │
      ├── ai-analytics/      # 🤖 Fase 7
      │
      └── gamification/      # 🏆 Fase 8
```

---

## ❓ ¿Por qué esto es mejor que lo que tenías?

Antes, tenías tu `useAuthApi` allá lejos en `src/hooks/`, tu `Login` en `src/pages/`, y tus tipos en `src/types/`. Si tenías un bug en el Login, tenías que abrir y cruzar el árbol de archivos en 4 carpetas diferentes.

**Con Feature-Driven:** Si hay un bug en las Órdenes, o debes borrar el módulo de Órdenes, simplemente entras a `src/features/work-orders/` y **TODO SU ECOSISTEMA** vive ahí adentro. Su API, sus hooks, sus tarjetas y sus páginas.

## 🚀 Tu Misión de Transición (Sin romper nada)

No tienes que refactorizar de golpe y romper todo hoy. Hazlo progresivamente:
1. Ahora que vas a crear el API de Órdenes (`useOrdersApi.ts`), créalo dentro de `src/features/work-orders/api/useOrdersApi.ts` en lugar de en la carpeta global de hooks.
2. Mueve tus componentes `WorkOrderCard` a esa misma carpeta `features/work-orders/components/`.
3. Tu carpeta global `src/hooks/api/useAuthApi.ts` muévela a `src/features/auth/api/useAuthApi.ts`.

¡Verás cómo tu cerebro respira aliviado cuando veas cada dominio de tu negocio encapsulado en su propio cuartito!
