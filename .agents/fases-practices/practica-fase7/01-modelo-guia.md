# 01 — Backend: Modelos de IA y Analítica (Fase 7)

## 🧠 El Concepto: ¿Por qué la Fase 7?
Como SaaS, GOSYT debe darle superpoderes a los Dueños de empresa.
Para ello vamos a usar Base de Datos MongoDB (Para guardar los "Prompts" o chats con la IA) y PostgreSQL (para tablas estables de reportes y Alertas de rendimiento).

---

## 🛠️ Esqueleto para la Práctica

### 1. El Historial del Chat con la IA (MongoDB)
Crea el archivo `backend/src/models/mongo/AiQuery.ts`

```typescript
import mongoose, { Schema, Document } from 'mongoose';

// Esto guarda qué le pregunto el usuario a la IA y qué le respondió
export interface IAiQuery extends Document {
  companyId: number;
  userId: number;
  prompt: string;
  response: string;
  tokensUsed: number; // clave para cobrarles la funcionalidad
  createdAt: Date;
}

const aiQuerySchema = new Schema({
    // TODO 1: Implementar los tipos (companyId = Number, etc.)
});

export const AiQueryModel = mongoose.model<IAiQuery>('AiQuery', aiQuerySchema);
```

### 2. Tabla de Rendimiento (Kpi Snapshot) (PostgreSQL)
A la IA le toma mucho tiempo "Contar todas las órdenes del año en vivo".
Es mejor que un proceso (Cron Job) corra cada medianoche, cuente todo y lo guarde en una tabla fija lista para consumir.

Crea el archivo `backend/src/models/pg/DailyKpi.pg.ts`

```typescript
import { Table, Column, Model, DataType, ForeignKey } from 'sequelize-typescript';
import { CompanyPg } from './Company.pg';

// TODO 1: Decorar con @Table({ tableName: 'daily_kpis' })
export class DailyKpiPg extends Model {
  // TODO 2: FK a Company
  
  // TODO 3: Campos de métricas:
  // @Column({ type: DataType.INTEGER }) totalOrdersCompleted!: number;
  // @Column({ type: DataType.INTEGER }) activeTechnicians!: number;
  // @Column({ type: DataType.FLOAT }) averageCompletionTimeHours!: number;
  // @Column({ type: DataType.DATEONLY }) date!: string;
}
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. ¿Por qué separamos el historial de IA a MongoDB pero el Kpi a Postgres?
2. ¿Cómo harías para que la tabla `DailyKpi` consuma poquitos recursos en lugar de calcular al vuelo cada vez que el Dueño abre el Dashboard? (Hint: Cron Jobs)
