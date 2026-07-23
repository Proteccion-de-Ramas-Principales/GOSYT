# practica-fase5b — Bulk Upsert (TODO de Fase 5)

## ¿Qué vamos a construir?

Actualmente el bulk upload **crea** usuarios nuevos e **ignora** los existentes.
Esta iteración implementa el **upsert**: si el email ya existe → **actualizar** sus datos.

---

## 🧱 Arquitectura del Cambio

```
Archivo Excel con emails
    ↓
bulkUpload.service.ts
    ↓ separar en dos listas:
    ├── toCreate: emails que NO existen en BD → crear
    └── toUpdate: emails que SÍ existen → actualizar nombre, teléfono, rol
                                         (NUNCA actualizar passwordHash NI la foto de perfil)
```

---

## Repository: Método nuevo en `userRepository.pg.ts`

```typescript
// TODO: Agregar método updateByEmail(email: string, data: Partial<UserUpdateDto>): Promise<UserPg | null>
// Pasos:
//   1. UserPg.update(data, { where: { email, companyId } })
//      (el companyId es importante para no modificar usuarios de otras empresas)
//   2. Luego UserPg.findOne({ where: { email, companyId } }) y retornar
//
// Regla CRÍTICA: data NUNCA debe incluir 'passwordHash' ni 'profilePictureUrl' (para no borrar la foto actual del usuario)
// Tip: filtrar los campos sensibles antes de hacer el update:
// const { passwordHash, profilePictureUrl, ...safeData } = data;
```

---

## Servicio: Cambio en `bulkUpload.service.ts`

```typescript
// En el método processExcelFile():

// Paso actual (Fase 5):
// → Crea solo los nuevos, ignora existentes, respeta límite del plan

// TODO: Cambio para Fase 5b:
// Paso 1: separar el array de emails en dos listas:
//   const existingEmails = await userRepository.findEmailsInCompany(emailsFromExcel, companyId);
//   const toCreate = emailsFromExcel.filter(e => !existingEmails.includes(e));
//   const toUpdate = emailsFromExcel.filter(e => existingEmails.includes(e));

// Paso 2: Aplicar límite del plan SOLO a los que se van a CREAR (no a los de update)
//   const slots = plan.maxUsers - currentUserCount;
//   const canCreate = toCreate.slice(0, slots);

// Paso 3: Ejecutar operaciones en paralelo (Promise.all):
//   const created = await Promise.all(canCreate.map(u => userRepository.createUser(u)));
//   const updated = await Promise.all(toUpdate.map(u => userRepository.updateByEmail(u.email, u)));

// Paso 4: Retornar resumen descriptivo al frontend:
// return {
//   message: `✅ ${created.length} creados | 🔄 ${updated.length} actualizados | ⛔ ${toCreate.length - canCreate.length} omitidos por límite del plan`
// };
```

---

## Repository Helper: `findEmailsInCompany`

```typescript
// TODO: Agregar en userRepository.pg.ts:
// Método findEmailsInCompany(emails: string[], companyId: number): Promise<string[]>
// → Busca qué emails del array ya existen en la BD para esa empresa
// → Retorna solo los emails que sí existen
// Implementación:
// const users = await UserPg.findAll({ where: { email: { [Op.in]: emails }, companyId }, attributes: ['email'] });
// return users.map(u => u.email);
```

---

## Frontend: Toast de Resultado Mejorado

```typescript
// En useApiExecutor.ts (ya fue modificado para mostrar response.data.message)
// Al completar el bulk upload, el toast mostrará el mensaje del backend:
// "✅ 15 creados | 🔄 8 actualizados | ⛔ 2 omitidos por límite del plan"
// No hay cambios adicionales en el frontend — ya funciona con el cambio de Fase 5
```

---

## Tests Esta Iteración

### 📄 `backend/src/__tests__/unit/bulkUpload.service.test.ts`

```typescript
describe('BulkUploadService - Upsert (Fase 5b)', () => {
    // TODO: Test 1 — Emails existentes se actualizan, no se duplican
    it('should update existing users and not create duplicates', async () => {
        // Mock: findEmailsInCompany retorna ['juan@co.com'] (existe)
        // Excel tiene: ['juan@co.com', 'nuevo@co.com']
        // Resultado: juan se actualiza, nuevo se crea
        // Verificar que createUser solo fue llamado 1 vez (con nuevo@co.com)
    });

    // TODO: Test 2 — passwordHash y profilePictureUrl NUNCA se actualizan
    it('should never update passwordHash or profilePictureUrl during upsert', async () => {
        // Mock: updateByEmail
        // Verificar que ningún llamado incluye passwordHash ni profilePictureUrl en los datos
    });

    // TODO: Test 3 — Límite del plan aplica solo a los NEW (no a los UPDATE)
    it('should apply plan limit only to new users, not updates', async () => {
        // Plan: maxUsers = 10, currentUsers = 9, slots = 1
        // Excel: 3 existentes (→ update) + 4 nuevos (→ create)
        // Resultado: 3 actualizados + 1 creado (solo el primero, los otros 3 omitidos)
    });

    // TODO: Test 4 — Retorna mensaje con los 3 contadores correctos
});
```

---

## Checklist de Implementación

- [ ] Agregar `updateByEmail(email, data)` en `userRepository.pg.ts`
- [ ] Agregar `findEmailsInCompany(emails, companyId)` en `userRepository.pg.ts`
- [ ] Modificar `bulkUpload.service.ts` para separar toCreate y toUpdate
- [ ] Verificar que `passwordHash` y `profilePictureUrl` NO están en el objeto de update
- [ ] Actualizar el mensaje de retorno con los tres contadores
- [ ] Escribir los 4 tests unitarios
- [ ] Probar con archivo Excel que tenga mezcla de emails nuevos y existentes
