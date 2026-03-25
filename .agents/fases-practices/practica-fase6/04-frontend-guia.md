# Guía 04 — Frontend: Página de Órdenes

## CONCEPTO: Patrón de páginas en GOSYT

Las páginas de GOSYT siguen este patrón de 3 capas:

```
1. DATOS   → useAuthApi o useOrdersApi (hook que hace fetch al backend)
2. ESTADO  → useState / useContext para guardar los datos en memoria
3. VISTA   → JSX que renderiza los datos del estado
```

Mira cómo ya lo hiciste en `ViewEmployees.tsx`:
- El hook `useAuthApi` trae los empleados
- `employees` viene del contexto (`useAuth`)
- El JSX mapea el array y muestra cada tarjeta

El patrón es exactamente el mismo para órdenes.

---

## CONCEPTO: Render condicional por rol

El owner/jefe ve TODAS las órdenes. El técnico solo ve las suyas.
En React esto se logra con un condicional:

```typescript
const { user } = useAuth();
const esTecnico = user?.role === 'tecnico';

// En el useEffect:
if (esTecnico) {
    // GET /gosyt/orders/my
} else {
    // GET /gosyt/orders/company/:companyId
}
```

---

## ESQUELETO — Tu tarea es completar los // TODO

Crea: `frontend/src/pages/dashboard/WorkOrdersPage.tsx`

```tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContexts';
// TODO: importa el hook que usarás para las llamadas HTTP
// Pista: crea useOrdersApi.ts similar a useAuthApi.ts

const WorkOrdersPage: React.FC = () => {
    const { user, company } = useAuth();

    // TODO 1: Estado para guardar el array de órdenes
    // Pista: useState<any[]>([])

    // TODO 2: Estado para loading y error
    // Pista: mira cómo ViewEmployees maneja estos estados

    const esTecnico = user?.role === 'tecnico';

    // TODO 3: useEffect que carga las órdenes al montar el componente
    // Si esTecnico → llama a GET /orders/my
    // Si no → llama a GET /orders/company/:companyId
    // Pista: igual al useEffect de carga de empleados

    // TODO 4: Mientras carga, mostrar un spinner o "Cargando..."
    // if (loading) return <div>Cargando...</div>

    return (
        <div>
            <h1>Órdenes de Trabajo</h1>

            {/* TODO 5: Si es owner o jefe, mostrar botón "Crear Orden" */}

            {/* TODO 6: Mapear el array de órdenes y mostrar una tarjeta por cada una */}
            {/* Cada tarjeta debe mostrar: titulo, estado, prioridad, técnico asignado */}
            {/* El estado puede tener un color diferente (verde=completada, amarillo=en_progreso) */}
        </div>
    );
};

export default WorkOrdersPage;
```

---

## Pasos para conectar la página

Una vez tengas la página lista:

1. **Agregar al router en `App.tsx`:**
```tsx
<Route path="/dashboard/orders" element={<WorkOrdersPage />} />
```

2. **Agregar al Sidebar:**
```tsx
<NavLink to="/dashboard/orders">Órdenes</NavLink>
```

3. **Proteger con PrivateRoute** (ya funcionará automáticamente si App.tsx la envuelve)

---

## Preguntas de Examen

1. ¿Por qué el técnico no debe poder llamar a `GET /orders/company/:id`? ¿Qué pasaría si lo dejamos?
2. El estado de una orden tiene colores diferentes. ¿Cómo harías eso en React sin repetir clases CSS?
   *(Pista: template literal con condicional o un objeto de mapeo)*
3. ¿Cuándo usarías `useContext` vs `useState` local para guardar las órdenes?
