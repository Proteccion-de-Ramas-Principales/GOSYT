# 00 — Aprendizaje: Solicitud de Materiales (Fase 6C)

## 🧠 El Concepto del Problema
Un técnico está en el campo reparando una caldera (Orden de Trabajo #123). Se da cuenta de que necesita una válvula nueva.
Escenarios:
1. La empresa la tiene en inventario.
2. La empresa no la tiene, así que el técnico va a la ferretería, toma una foto de la cotización y la sube.

El Jefe o Owner debe poder ver esta solicitud y responder:
- **Pendiente** (Estado inicial)
- **Aprobado** (Dale, cómprala)
- **Modificar** (Busca algo más barato)
- **En tránsito** (Ya te la envié por mensajero)
- **Rechazado**

### ¿Por qué esto es una tabla separada y no un campo en WorkOrder?
Porque una Orden de Trabajo puede tener **MÚLTIPLES** solicitudes de materiales en diferentes días. Es una relación **1 a Muchos** (1 Orden -> N Solicitudes de Materiales).

---

## 🏛️ Arquitectura de la Solución (Relacional)

Usaremos PostgreSQL porque los datos son estructurados y financieros.

**Modelo `MaterialRequestPg`:**
- `id` (PK)
- `workOrderId` (FK a WorkOrder)
- `solicitadoPorId` (FK a User - el técnico)
- `descripcion` (Texto: "Válvula de presión 3/4")
- `costoAproximado` (Decimal - si aplica)
- `evidenciaUrl` (String - link a cloudinary de la foto de la factura/cotización)
- `estado` (Enum: 'pendiente', 'modificar', 'aprobado', 'en_transito', 'rechazado')
- `respuestaJefe` (Texto: "Te envié la más barata, llega en 1 hora")

---

## 🎯 Notificaciones en Tiempo Real (Sockets)
Igual que el Chat (Fase 6A), este módulo DEBE usar WebSockets.
- Cuando el Técnico pide algo -> `io.to('company_X').emit('material:requested')` (El jefe recibe un aviso).
- Cuando el Jefe aprueba -> `io.to('company_X').emit('material:status_updated')` (El técnico recibe un aviso en su celular).

---

## 💡 El Plan de Ataque
1. **01-backend-guia.md:** Crear el modelo `MaterialRequest.pg.ts`, el Repositorio, Servicio y Controlador.
2. **02-frontend-guia.md:** Añadir un botón flotante o tab en los detalles de `WorkOrder` llamado "Materiales", y mostrar alertas rojas/verdes en la `WorkOrderCard.tsx` cuando haya solicitudes pendientes.
