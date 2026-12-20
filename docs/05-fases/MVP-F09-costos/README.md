# MVP-F09 — Cotizaciones, Compras y Gastos por Orden

> **Estado:** ⏳ Pendiente *(Hoy solo existe `VITE_FEATURE_EXPENSES` y el placeholder `CostsTab.tsx`)*
> **Rama sugerida:** `feat/mvp-f09-costos` · **Depende de:** `MVP-F07` (Cloudinary helper), `MVP-F08` (Materiales, opcional), `MVP-F11A` · **Feature flag:** `VITE_FEATURE_EXPENSES` · **Estimación:** 3–4 días

---

## 1. Objetivo

Controlar el presupuesto y la inversión real de cada orden de trabajo: registrar cotizaciones, compras (asociadas o no a solicitudes de materiales) y gastos operativos con soporte de factura en Cloudinary, y mostrar un resumen financiero claro.

---

## 2. Historias de usuario

- Como **técnico o líder**, quiero reportar un gasto de transporte, alimentación o compra menor adjuntando la foto de la factura para que quede pendiente de aprobación.
- Como **jefe u owner**, quiero registrar el valor estimado y las cotizaciones de la orden, aprobar o rechazar gastos reportados por técnicos y ver cuánto se ha gastado frente a lo cotizado.

---

## 3. Alcance

### Entra
- Tabla `expenses` en PostgreSQL usando **`DECIMAL(12, 2)`** (nunca `FLOAT`/`DOUBLE`) y moneda `COP` por defecto.
- Subida opcional de comprobante (imagen o PDF) a Cloudinary reutilizando `cloudinay.service.ts` de `MVP-F07`.
- Resumen financiero por orden (`estimado`, `cotizado`, `pendienteAprobacion`, `aprobadoTotal`, `diferencia`).
- Flujo de aprobación (`pendiente` → `aprobado` / `rechazado`) para gastos reportados por técnicos.
- Reemplazo de `CostsTab.tsx` detrás de `VITE_FEATURE_EXPENSES`.

### NO entra
- Facturación electrónica DIAN, contabilidad tributaria o pagos a proveedores desde la plataforma.

---

## 4. Reglas de negocio y seguridad

1. **Precisión monetaria:** todos los importes usan `DECIMAL(12, 2)` en PostgreSQL para evitar errores de punto flotante (`0.1 + 0.2 !== 0.3`). En JavaScript/TypeScript, sumar en centavos enteros o usar `Number(row.monto)` redondeando a 2 decimales al serializar.
2. **Permisos:**
   - `owner` y `jefe`: pueden registrar gastos/cotizaciones (nacen en `'aprobado'`), aprobar/rechazar los de técnicos y eliminar registros.
   - `tecnico` asignado: puede registrar gastos operativos (`transporte`, `alimentacion`, `material`, `otro`) que nacen en estado `'pendiente'`, ver los gastos de sus órdenes y eliminar únicamente los suyos mientras sigan `'pendiente'`.
3. **Visibilidad:** `GET /gosyt/orders/:id/expenses` devuelve listado + resumen calculado en el servidor.

---

## 5. Decisiones que requieren aprobación antes de implementar

> [!IMPORTANT] Requiere aprobación antes de implementar
> 1. **Valor estimado de la orden (`costoEstimado`):** hoy `WorkOrderPg` tiene comentado `// costoEstimado: number` como campo futuro. Decidir si se añade `costoEstimado: DECIMAL(12,2)` nullable a `WorkOrderPg` en esta fase o si el estimado también se registra como un ítem en `expenses`.
> 2. **¿Cotizaciones dentro de `expenses` o tabla aparte?** Para mantener simplicidad en el MVP, se propone incluir `clase: ENUM('gasto', 'cotizacion')` dentro de `expenses` (así las cotizaciones tienen archivo adjunto, monto y estado `pendiente | aprobado | rechazado` sin duplicar tabla, pero no suman al "gasto real ejecutado" sino al total "cotizado").
> 3. **Vínculo opcional con `MVP-F08`:** agregar `materialRequestId` nullable en `expenses` para ligar una factura de compra a una solicitud de materiales ya aprobada.

---

## 6. Sub-fases sugeridas

- **Sub-fase A (Backend):** modelo `ExpensePg`, repositorio con totales agregados, servicio, controlador con Multer opcional, rutas, actualización cascada `MVP-F12`.
- **Sub-fase B (Frontend):** tarjetas resumen financiero, formulario de gasto/cotización con factura, acciones aprobar/rechazar en `CostsTab.tsx` y tests.
