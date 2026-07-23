# 01 — Backend: Solicitud de Materiales (Fase 6C)

## 🛠️ Esqueleto para la Práctica

### 1. El Modelo (PostgreSQL)
Crea `backend/src/models/postgreSQL/MaterialRequest.pg.ts`

```typescript
import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { WorkOrderPg } from './WorkOrder.pg';
import { UserPg } from './User.pg';

// TODO 1: Crea el decorador @Table({ tableName: 'material_requests', timestamps: true })
export class MaterialRequestPg extends Model {
    
    // TODO 2: Configura las FK a WorkOrderPg y a UserPg (quien solicita)
    // @ForeignKey(() => WorkOrderPg)
    // workOrderId!: number;

    // TODO 3: Columnas principales
    // - descripcion (TEXT)
    // - costoEstimado (DECIMAL o INTEGER opcional)
    // - evidenciaUrl (STRING opcional - Foto de la cotización)

    // TODO 4: Ciclo de vida del Jefe
    // @Column(DataType.ENUM('pendiente', 'modificar', 'aprobado', 'en_transito', 'rechazado'))
    // estado!: string;
    
    // - respuestaJefe (TEXT opcional - "Busca en la ferretería de al lado")
}
```
*💡 No olvides agregarlo a `config/dbPostgres.ts`.*

---

### 2. El Servicio
Crea `backend/src/services/materialRequest.service.postg.ts`

```typescript
import { getIO } from '../sockets/socketServer';
import { MaterialRequestPg } from '../models/postgreSQL/MaterialRequest.pg';
// Importa tus repositorios

class MaterialRequestService {
    
    // TODO 1: createRequest() (Usado por el Técnico)
    async createRequest(data: any, companyId: number, tecnicoId: number) {
        // Valida que la WorkOrder pertenezca a la empresa
        // Crea el registro en BD (estado inicial: 'pendiente')
        // Dispara Websocket: getIO().to(`company_${companyId}`).emit('material:new_request', requestData)
    }

    // TODO 2: updateStatus() (Usado por el Jefe)
    async updateStatus(requestId: number, nuevoEstado: string, respuestaJefe: string, companyId: number) {
        // Valida que estado esté en ['modificar', 'aprobado', 'en_transito', 'rechazado']
        // Actualiza la base de datos
        // Dispara Websocket: getIO().to(`company_${companyId}`).emit('material:status_updated', updatedData)
    }
}
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. ¿El endpoint `POST /material-requests` debería dejar que un usuario con rol "secretaria" cree una solicitud, o el Middleware `VerifyRole` debería limitarlo estrictamente a "tecnico", "jefe", "owner"?
2. Si un técnico sube una cotización y el estado queda en `pendiente`, ¿debería él tener un endpoint `DELETE /material-requests/:id` por si se equivocó de foto? (Regla: Sólo si el estado sigue siendo 'pendiente', si ya está 'aprobado' no se puede borrar).
