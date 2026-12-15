# MVP-F12 — Modelo de Datos y Orden de Destrucción en Cascada

Esta fase trabaja sobre los modelos **ya existentes** en PostgreSQL y MongoDB.

---

## 1. Modelos consultados y modificados

- **PostgreSQL:** `CompanyPg`, `UserPg`, `PlanPg`, `SubscriptionPg`, `PaymentPg`, `WorkOrderPg`, `WorkOrderTechnicianPg`, `EvidencePg`, `NotificationPg`.
- **MongoDB:** `ChatMessage` (`orderId`, `companyId`), `LeadModel` (`email`, `company`).
- **Cloudinary:** `UserPg.avatarPublicId` y `EvidencePg.publicId`.

*(Opcional si se aprueba auditoría)*: colección `SuperAdminAuditLog` en MongoDB (`actorId`, `actorEmail`, `action`: `'MANUAL_PLAN' | 'TOGGLE_STATUS' | 'COMPANY_DESTROYED'`, `targetCompanyId`, `targetCompanyName`, `details`, `createdAt`).

---

## 2. Orden exacto de eliminación en cascada (respetando FKs en PostgreSQL)

En PostgreSQL **no hay `ON DELETE CASCADE`** automático configurado en todos los modelos Sequelize-TS. Por eso debes borrar **de hijos a padres** dentro de una **transacción ACID (`sequelize.transaction`)**:

```text
1. Obtener datos previos (dentro o justo antes de la transacción):
   - IDs de usuarios de la empresa (`userIds`) + sus `avatarPublicId` (si existen)
   - IDs de órdenes de la empresa (`orderIds`)
   - `publicId` de todas las evidencias de esas órdenes (`EvidencePg`)
   - Email del `owner` (por si se limpia el Lead)

2. Borrado en PostgreSQL (dentro de `transaction: t`):
   Paso 1 → `NotificationPg.destroy({ where: { userId: userIds }, transaction: t })`
   Paso 2 → `EvidencePg.destroy({ where: { workOrderId: orderIds }, transaction: t })`
   Paso 3 → `WorkOrderTechnicianPg.destroy({ where: { workOrderId: orderIds }, transaction: t })`
            (y cualquier asignación residual `where: { userId: userIds }`)
   Paso 4 → `WorkOrderPg.destroy({ where: { companyId }, transaction: t })`
   Paso 5 → `PaymentPg.destroy({ where: { companyId }, transaction: t })`
   Paso 6 → `SubscriptionPg.destroy({ where: { companyId }, transaction: t })`
   Paso 7 → `UserPg.destroy({ where: { companyId }, transaction: t })`
   Paso 8 → `CompanyPg.destroy({ where: { id: companyId }, transaction: t })`

3. Commit de la transacción PostgreSQL ✅

4. Limpieza en sistemas externos (fuera de la transacción PG):
   - MongoDB: `ChatMessage.deleteMany({ $or: [{ companyId }, { orderId: { $in: orderIds } }] })`
   - Cloudinary: `Promise.allSettled(publicIds.map(id => deleteImage(id)))`
```

---

## 3. ⚠️ Regla de mantenimiento futuro (MUY IMPORTANTE)

> [!CAUTION]
> **Cuando agregues un módulo nuevo (`MVP-F07`, `F08`, `F09`, `F10`), DEBES actualizar la cascada de `MVP-F12` antes de `WorkOrderPg.destroy`:**
> - **Si agregas `MVP-F08`:** borrar `MaterialItemPg` (por `materialRequestId`) y `MaterialRequestPg` (por `workOrderId`).
> - **Si agregas `MVP-F09`:** borrar `ExpensePg` (por `workOrderId`, y destruir sus `comprobantePublicId` en Cloudinary).
> - **Si agregas `MVP-F10`:** borrar `AttendancePg` (por `workOrderId` / `userId`).
> Si olvidas actualizar este orden, PostgreSQL lanzará error de clave foránea (`ForeignKeyConstraintError`) al intentar borrar una empresa que ya tenga materiales, gastos o asistencias.
