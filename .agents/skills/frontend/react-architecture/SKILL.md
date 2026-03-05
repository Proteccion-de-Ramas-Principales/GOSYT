---
name: react-architecture
description: Estructura, patrones y reglas de organización del frontend de GOSYT en React + TypeScript. Aplica esta skill al crear o modificar cualquier archivo del directorio frontend/.
---

# Arquitectura del Frontend GOSYT

## Stack

- **Framework:** React + TypeScript (Vite)
- **Routing:** React Router DOM v6
- **HTTP Client:** fetch nativo encapsulado en `request.ts`
- **Estado global:** Context API + hooks personalizados
- **Estilos:** CSS Modules o Tailwind CSS

## Estructura de Carpetas

```
frontend/src/
├── components/    # Componentes reutilizables (UI "tontos")
├── pages/         # Páginas completas (rutas de React Router)
├── hooks/         # Hooks personalizados (useAuth, useSubscription, etc.)
├── context/       # Contextos de React (AuthContext, etc.)
├── helpers/       # request.ts (wrapper de fetch), utilidades
├── types/         # Interfaces y tipos TypeScript globales
└── assets/        # Imágenes, iconos, fuentes
```

## Regla de Peticiones HTTP

**SIEMPRE** usar el helper `helpers/request.ts` para llamar a la API. NUNCA hacer `fetch(...)` directo desde un componente o página.

El helper adjunta automáticamente:

- El header `Content-Type: application/json`
- El token JWT desde localStorage

```ts
// ✅ Correcto
import { request } from "../helpers/request";
const data = await request("/gosyt/subscription/status", "GET");

// ❌ Incorrecto
const res = await fetch("http://localhost:4000/gosyt/subscription/status");
```

## Hooks Personalizados

Toda la lógica de negocio y las llamadas a la API van dentro de custom hooks en `hooks/`. Las Pages y Componentes solo reciben datos y funciones del hook, no hacen peticiones directamente.

```ts
// ✅ Correcto
// hooks/useSubscription.ts
export const useSubscription = () => {
    const [status, setStatus] = useState(null);
    const fetchStatus = async () => { ... };
    return { status, fetchStatus };
};

// pages/Dashboard.tsx
const { status } = useSubscription();
```

## Variables de Entorno

- Las variables de entorno en el frontend se acceden con `import.meta.env.VITE_NOMBRE`.
- NUNCA embeber URLs de la API directamente en el código. Siempre usar la variable `VITE_API_URL`.

## Normas de Componentes

1. Los componentes "tontos" (UI pura) van en `components/`. No deben tener lógica de negocio.
2. Las Pages ("smart components") orquestan los hooks y renderizan los componentes de UI.
3. Usar TypeScript estricto: no usar `any` salvo en casos muy excepcionales y documentados.
