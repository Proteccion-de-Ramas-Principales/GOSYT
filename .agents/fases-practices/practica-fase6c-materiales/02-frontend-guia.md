# 02 — Frontend: Solicitud de Materiales (Fase 6C)

## 🧠 El Concepto Visual
Necesitamos inyectar indicadores visuales en `WorkOrderCard.tsx` (que ya tienes hecha) y crear un Modal específico para gestionar los materiales cuando le haces clic a una orden.

---

## 🛠️ Esqueleto para la Práctica

### 1. Inyección en `WorkOrderCard.tsx`
Agrega indicadores de alerta en la tarjeta si hay solicitudes pendientes o en tránsito.

```tsx
import { AlertTriangle, Package, Truck } from 'lucide-react'; // Iconos sugeridos

// Dentro de tu interface WorkOrder, asegúrate de tener algo como materialRequestsCount o materialRequests
export function WorkOrderCard({ order }) {
    
    // Supongamos que pasamos un prop booleano o un array desde arriba
    const hasPendingMaterials = order.materialRequests?.some(r => r.estado === 'pendiente');
    const hasTransitMaterials = order.materialRequests?.some(r => r.estado === 'en_transito');

    return (
        <div className="bg-white rounded-xl shadow p-4 border-l-4 border-blue-500 relative">
            
            {/* TODO 1: Notificación visual en la esquina superior derecha */}
            <div className="absolute top-2 right-2 flex gap-2">
                {hasPendingMaterials && (
                    <span className="flex items-center text-xs bg-red-100 text-red-600 px-2 rounded-full animate-pulse">
                        <AlertTriangle size={12} className="mr-1" />
                        Material Pendiente
                    </span>
                )}
                {hasTransitMaterials && (
                    <span className="flex items-center text-xs bg-yellow-100 text-yellow-700 px-2 rounded-full">
                        <Truck size={12} className="mr-1" />
                        En camino
                    </span>
                )}
            </div>

            {/* Resto de tu WorkOrderCard normal... */}
            <h3 className="font-bold">{order.titulo}</h3>
        </div>
    );
}
```

---

### 2. Componente React: `MaterialRequestModal.tsx`
Este es el modal que se abre cuando estás dentro de una orden y haces clic en la pestaña "Materiales".

```tsx
// TODO 1: Interfaz para Técnico (Crear solicitud)
// - Formulario simple: Descripción (Input), Precio Aproximado (Number), Subir Foto (useRef hook como ya sabes)
// - Estado del botón: isSubmitting para bloquear doble click.

// TODO 2: Interfaz para el Jefe (Aprobar/Rechazar)
// - Muestra la lista de requests. 
// - Botones de acción rápida en cada fila: [✅ Aprobar] [💬 Pedir Cambios] [🚚 En Tránsito] [❌ Rechazar]
// - Si hace clic en "Pedir Cambios", le abre un text-area pequeño para escribir la `respuestaJefe`.
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. Si el Jefe marca una solicitud como `en_transito`, ¿Qué variable de estado deberías actualizar en tu `AuthContext` o `Zustand` (o simplemente con React Query) para que el Técnico vea instantáneamente el icono de la caja del camión (`Truck`) aparecer en la pantalla de su celular sin refrescar?
2. La alerta visual en la tarjeta es genial, pero... ¿cómo escucha `WorkOrderCard` el Websocket `material:status_updated`? ¿Lo interceptas en un Custom Hook que modifique el estado global del array de órdenes?
