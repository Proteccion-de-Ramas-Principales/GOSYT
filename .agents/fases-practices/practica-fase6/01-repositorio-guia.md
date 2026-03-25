# 01 — Backend: Repositorio de Órdenes (Fase 6)

## 🧠 El Concepto: ¿Cómo se conecta al sistema?
Recuerda la Regla de Oro: empezamos por la capa más profunda, la Base de Datos.
El **Repository** es la ÚNICA clase que tiene permitido hablar con Sequelize (`WorkOrderPg`). 
Si el día de mañana cambiamos de PostgreSQL a MySQL, solo editamos este archivo. El resto de la app ni se entera.

Para Fase 6 necesitamos:
- `create`: Crear orden nueva.
- `findByCompanyId`: Listar las órdenes (para que el Dashboard funcione).
- `updateStatus`: Para mover de *pendiente* a *completada*.

---

## 🛠️ Esqueleto para la Práctica

Crea el archivo `workOrderRepository.pg.ts` dentro de `backend/src/repositories/`. Completa los `// TODO:`

```typescript
import { WorkOrderPg } from '../models/pg/WorkOrder.pg';
import { EvidencePg } from '../models/pg/Evidence.pg';

export class WorkOrderRepositoryPg {
    
    // TODO 1: Implementar create()
    // 💡 Tip de conexión: Recibe un Partial<typeof WorkOrderPg> y usa WorkOrderPg.create(data)
    async create(data: any) {
        // Tu código aquí
    }

    // TODO 2: Implementar findById()
    // 💡 Tip de conexión: Debe incluir (include) las evidencias relacionadas.
    // Usa { where: { id, companyId }, include: [EvidencePg] } 
    // Siempre filtramos por companyId por seguridad
    async findById(id: number, companyId: number) {
        // Tu código aquí
    }

    // TODO 3: Implementar findByCompanyId() para listar todas
    async findByCompanyId(companyId: number) {
        // Tu código aquí
    }

    // TODO 4: Implementar updateStatus()
    // 💡 Tip: Usa WorkOrderPg.update({ status }, { where: { id, companyId } })
    async updateStatus(id: number, companyId: number, status: string) {
        // Tu código aquí
    }
}

export const workOrderRepository = new WorkOrderRepositoryPg();
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. ¿Por qué le pasamos `companyId` a todos los métodos en lugar de solo buscar por `id`?
2. Si necesitamos guardar un mensaje de chat, ¿lo haríamos en este repositorio? (Inmediatamente debes pensar "No, chat es MongoDB").
