---
name: code-review
description: Skill para auditorías contínuas de código en GOSYT. Identifica problemas, código muerto, duplicaciones y deuda técnica. Requiere aprobación del usuario antes de aplicar cambios.
---

# GOSYT — Code Review y Limpieza de Proyecto

Esta skill establece el proceso para auditar, revisar y limpiar el código del proyecto GOSYT de manera contínua.

---

## Proceso de Auditoría

### 1. Revisión Inicial
Antes de hacer cambios, ejecuta esta revisión:

```
Estructura de archivos:
- backend/src/routes/*.ts + *.js (detectar archivos legacy)
- backend/src/repositories/*/* duplicados (mongo vs postg)
- frontend/src/hooks/* duplicados

Buscar código muerto:
- grep: "// TODO" , "// FIXME" , "// deprecated"
- grep: "export default" sin usos
- imports no utilizados

Consistencia:
-命名 convention (PascalCase, camelCase, kebab-case)
- tipado vs any
```

### 2. Tabla de Hallazgos

| Área | ✅ Bien | ❌ Problema | 🔧 Solución |
|-----|---------|--------------|-------------|
| Arquitectura | Capas bien separadas | Mezcla .js y .ts | Migrar a .ts |
| DB | Modelos PostgreSQL definidos | Modelos MongoDB huérfanos | Eliminar o documentar uso |
| Auth | JWT funcionando | Servicios duplicados | Unificar |
| Hooks Frontend | Hooks por feature | Duplicados (useOrders/useWorkOrders) | Consolidar |
| Tipos | Types centralizados | Tipos en componentes | Mover a /types |
| Tests | Tests básicos | Poca cobertura | Ampliar |
| Seguridad | bcryptjs | Sin rate limiting | Agregar |
| Config | Docker | Sin .env.example | Crear plantilla |
| Limpieza | - | uploads/tmp sin limpiar | Cron cleanup |
| Routes | REST estándar | Rutas comentadas/no usadas | Eliminar |

---

## Reglas de Aplicación

### ⚠️ Requiere Permiso del Usuario

**NUNCA apliques cambios automáticamente.** Antes de modificar el código:

1. **Presenta un documento** con:
   - Lista de archivos a modificar
   - Qué se va a cambiar y por qué
   - Cómo afecta al sistema

2. **Espera confirmación** antes de ejecutar

3. **Aplica en un commit** separado con mensajes claros

### 🛡️ Cambios Seguros (Sin previa aprobación)

Aunque otros cambios requieren permiso, puedes aplicar SIN previa aprobación:

- [ ] Agregar comments/jSDoc a funciones confuse
- [ ] Actualizar README internos
- [ ] Crear archivos de configuración vacíos
- [ ] Organización de imports (solo orden, no lógica)
- [ ] Agregar logs de debug temporales

---

## Problemas Comunes y Soluciones

### Código Muerto

```
backend/src/routes/empleado.routes.js          → ELIMINAR
backend/src/routes/evidence.routes.js        → ELIMINAR  
backend/src/routes/orden.Tarea.routes.js      → ELIMINAR (ya migrated a postg)
backend/src/routes/registre.login.demo.routes.js → ELIMINAR
backend/src/config/dbClient.ts                 → ELIMINAR (MongoDB no usado)
backend/src/models/mongoDB/*                 → REVISAR uso, si no → ELIMINAR
```

### Duplicación de Servicios

```
user.services.ts      + user.services.postg.ts  → CONSOLIDAR en uno solo
useOrdersApi.ts       + useWorkOrdersApi.ts     → CONSOLIDAR en uno solo
useOrders.ts         + useWorkOrders.ts       → CONSOLIDAR en uno solo
```

### Archivos Temporales

```
backend/src/uploads/tmp-*                    → Cleanup con cron o al iniciar server
```

### Tipos Duplicados

Revisar si existen en:
- frontend/src/types/*.ts
- frontend/src/features/*/types/*.ts
- frontend/src/features/*/*.types.ts

Consolidar en uno solo ubicación.

---

## Documentación de Cambios

Al presentar cambios al usuario, usa este formato:

---

## 📋 Propuesta de Limpieza

### Archivos a modificar:
- `backend/src/routes/empleado.routes.js`
- `backend/src/services/user.services.ts`
- `frontend/src/hooks/useOrders.ts`

### Qué se va a cambiar:
1. Eliminar `empleado.routes.js` (ruta huérfana, no usada)
2. Unificar `user.services.ts` en `user.services.postg.ts`
3. Consolidar `useOrders.ts` en `useWorkOrders.ts`

### Por qué:
- Reduce confusión y mantenimiento dual
- Elimina código que no se usa
- Facilita debugging

### Riesgo: Bajo
- Solo elimina código sin uso verificado
- No afecta funcionalidad

### Aprobación: ¿Aplicar cambios?

---

## Verificación Post-Limpieza

Después de aplicar cambios:

1. `npm run build` — verificar que compila
2. Tests pasan
3. Revisar que no hay breaking changes
4. Commit con mensaje claro

---

## Comandos de Verificación Rápida

```bash
# Backend
cd backend && npm run build

# Frontend  
cd frontend && npm run build

# Buscar código muerto
grep -r "TODO" backend/src --include="*.ts"
grep -r "FIXME" backend/src --include="*.ts"

# Verificar imports no usados (TypeScript)
npx tsc --noEmit 2>&1 | head -50
```

---

## Checklist de Auditoría

- [ ] No hay archivos `.js` en routes/backend
- [ ] No hay servicios duplicados
- [ ] No hay hooks duplicados en frontend
- [ ] Modelos MongoDB documentados o eliminados
- [ ] Tipos centralizados
- [ ] Tests con cobertura > 60%
- [ ] Rate limiting implementado
- [ ] Cleanup de uploads temporal
- [ ] .env.example existe
- [ ] Dockerfile optimizado (multi-stage)

---

## Fuentes de Referencia

- Clean Code por Robert C. Martin
- TypeScript Best Practices
- ESLint + Prettier para consistencia
- SonarQube para análisis estático