# MVP-F08 — Solicitudes y Recepción de Materiales

> **Estado:** ⏳ Pendiente *(Hoy solo existe el feature flag `VITE_FEATURE_MATERIALS` y el placeholder `MaterialsTab.tsx`)*
> **Rama sugerida:** `feat/mvp-f08-materiales` · **Depende de:** `MVP-F03`, `MVP-F05`, `MVP-F11A` · **Feature flag:** `VITE_FEATURE_MATERIALS` · **Estimación:** 3–4 días

---

## 1. Objetivo

Gestionar de punta a punta la trazabilidad de materiales e insumos requeridos en una orden de trabajo: **Solicitud** → **Aprobación/Rechazo** → **Despacho** → **Recepción en campo con conciliación de cantidades**.

---

## 2. Historias de usuario

- Como **técnico o líder**, quiero solicitar los materiales necesarios para una orden indicando descripción, unidad y cantidad.
- Como **jefe u owner**, quiero aprobar (ajustando cantidades si hace falta) o rechazar solicitudes con motivo, y marcarlas como despachadas.
- Como **técnico o líder en campo**, quiero confirmar qué cantidad recibí realmente y dejar observaciones si llegó incompleto o dañado.

---

## 3. Alcance

### Entra
- Dos tablas en PostgreSQL: `material_requests` (cabecera) y `material_items` (ítems de detalle).
- Máquina de estados estricta con validación de rol por transición.
- Notificaciones automáticas (`notificationService.notifyUsers`) y evento Socket.io `materials:updated` a `order_${orderId}`.
- Reemplazo de `MaterialsTab.tsx` detrás de `VITE_FEATURE_MATERIALS`.

### NO entra
- Inventario global de bodega / almacén con descuento automático de stock (demasiada complejidad para el MVP).
- Valorización monetaria de facturas de compra (va en [`MVP-F09`](../MVP-F09-costos/README.md)).

---

## 4. Máquina de estados y permisos por transición

```text
solicitado ──(owner/jefe)──▶ aprobado ──(owner/jefe)──▶ despachado ──(tecnico asignado/lider/jefe/owner)──▶ recibido
     │
     └──(owner/jefe, con motivo obligatorio)──▶ rechazado
```

| Transición | Quién puede ejecutarla | Datos obligatorios |
|---|---|---|
| Crear solicitud (`solicitado`) | `owner`, `jefe` o `tecnico` asignado a la orden | Al menos 1 ítem con `descripcion`, `unidadMedida`, `cantidadSolicitada > 0` |
| `solicitado` → `aprobado` | `owner`, `jefe` | `cantidadAprobada >= 0` por ítem (default igual a `cantidadSolicitada`) |
| `solicitado` → `rechazado` | `owner`, `jefe` | `motivoRechazo` obligatorio |
| `aprobado` → `despachado` | `owner`, `jefe` | Fecha/actor de despacho (opcional guía/nota) |
| `despachado` → `recibido` | `tecnico` asignado (o `lider`/`jefe`/`owner`) | `cantidadRecibida >= 0` por ítem + `observacionesRecepcion` (obligatoria si `cantidadRecibida !== cantidadAprobada`) |

---

## 5. Decisiones que requieren aprobación antes de implementar

> [!IMPORTANT] Requiere aprobación antes de implementar
> 1. **¿Catálogo maestro de materiales o texto libre?** Para el MVP se recomienda **texto libre** (`descripcion` + `unidadMedida`: `unidad`, `metro`, `kg`, `litro`, `caja`, `rollo`), igual que el diseño aprobado de `MVP-F1`, evitando obligar a cada empresa a cargar un catálogo previo.
> 2. **Edición o cancelación de una solicitud:** decidir si el técnico que la creó puede cancelarla/eliminarla únicamente mientras esté en estado `solicitado`.
> 3. **¿Se permiten múltiples solicitudes por orden?** Sí (una orden puede tener varios pedidos a lo largo de varios días); por eso existe `material_requests` (1:N con `work_orders`) y `material_items` (1:N con `material_requests`).

---

## 6. Sub-fases sugeridas

- **Sub-fase A (Backend):** modelos `MaterialRequestPg` y `MaterialItemPg`, repositorio transaccional, servicio con máquina de estados, controlador, rutas y actualización de cascada `MVP-F12`.
- **Sub-fase B (Frontend):** `MaterialsTab.tsx` con lista de solicitudes, formulario multi-ítem, modales/formularios de aprobación y recepción conciliada, socket y tests.
