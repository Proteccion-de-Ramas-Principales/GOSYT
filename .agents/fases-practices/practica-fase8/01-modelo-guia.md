# 01 — Backend: Modelos de Gamificación (Fase 8)
> Sigue exactamente el mismo patrón de `WorkOrder.pg.ts` ya implementado.

## 🧠 El Concepto: ¿Por qué la Fase 8?
GOSYT no trata solo de controlar a los técnicos, trata de **Motivarlos**.
Usaremos PostgreSQL para crear un sistema de puntos, niveles (Badges) y Rankings. Cuando un técnico completa órdenes rápido y bien calificado, sube en el Leaderboard de su empresa.

---

## 🛠️ Esqueleto para la Práctica

En `backend/src/models/pg/` crea los siguientes tres modelos:

### 1. Modelo del Emblema (Catálogo Global) `Badge.pg.ts`
```typescript
import { Table, Column, Model, DataType } from 'sequelize-typescript';

// TODO: @Table({ tableName: 'badges' })
export class BadgePg extends Model {
    // Estas son las "Medallas" que un técnico puede ganar (Ej: "Novato", "Máquina", "Dios de la llave").
    // TODO 1: Crea las columnas:
    // name (STRING - Nombre del emblema)
    // requiredPoints (INTEGER - Cuántos puntos necesitas para obtenerlo)
    // iconUrl (STRING - Link a un SVG o emoji)
}
```

### 2. Log de Puntos (Historial) `PointLog.pg.ts`
```typescript
// TODO: @Table({ tableName: 'point_logs' })
export class PointLogPg extends Model {
    // Esto guarda CADA vez que un técnico gana o pierde puntos. (Para evitar trampas)
    // TODO 1: Crea las columnas:
    // userId (INTEGER - FK al Usuario)
    // companyId (INTEGER - FK a Company)
    // points (INTEGER - Puede ser +10 o -5)
    // reason (STRING - Ej: "Orden completada en tiempo récord")
    // orderId (INTEGER - Opcional, para saber qué orden le dio esos puntos)
}
```

### 3. Emblemas del Técnico `TechnicianBadge.pg.ts`
```typescript
// TODO: @Table({ tableName: 'technician_badges' })
export class TechnicianBadgePg extends Model {
    // Esta es una tabla intermedia NxN que guarda qué insignias ya desbloqueó el usuario.
    // TODO 1: Crea las columnas FK:
    // userId (INTEGER), badgeId (INTEGER), unlockedAt (DATE)
}
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. Para mostrar el puntaje TOTAL actual de un técnico en su perfil, ¿Deberías sumar todos sus registros en `PointLogPg` cada vez que entra a la App? ¿O hay una forma más eficiente de leer su puntaje total de inmediato? (PIENSA EN LA TABLA `UserPg`).
