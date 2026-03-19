# Guía 01 — Repositorio de Órdenes

## CONCEPTO: ¿Qué es el Repositorio?

Es la capa que habla DIRECTAMENTE con la base de datos. No valida, no lanza errores de negocio. Solo ejecuta consultas SQL a través de Sequelize.

```
Controller → Service → [REPOSITORIO] → Base de datos
```

**Regla de oro:** si ves lógica de negocio (validaciones, if/else de roles, hashing, etc.) en el repositorio, está mal. El repositorio solo hace CRUD.

Compara con lo que ya conoces:
```typescript
// userRepository.pg.ts — patrón que ya usaste en Fase 5
async getUserById(id: number) {
    return await UserPg.findByPk(id, { include: [...] });  // Solo SQL
}
```

---

## ESQUELETO — Tu tarea es completar los // TODO

Crea el archivo: `backend/src/repositories/workOrderRepository.pg.ts`

```typescript
import { WorkOrderPg } from '../models/pg/WorkOrder.pg';
import { UserPg } from '../models/pg/User.pg';

class WorkOrderRepository {

    // ── Crear una orden nueva ─────────────────────────────
    async create(data: any): Promise<WorkOrderPg> {
        // TODO: usa WorkOrderPg.create(data) y retorna el resultado
        // Pista: igual que userRepository.createUser(data)
    }

    // ── Obtener todas las órdenes de una empresa ──────────
    async findAllByCompany(companyId: number): Promise<WorkOrderPg[]> {
        // TODO: usa WorkOrderPg.findAll() con where: { companyId }
        // Incluye el técnico asignado (include UserPg) para mostrar su nombre
        // Pista: mira cómo getAllByCompany en userRepository incluye CompanyPg
    }

    // ── Obtener solo las órdenes del técnico autenticado ──
    async findByTecnico(tecnicoId: number, companyId: number): Promise<WorkOrderPg[]> {
        // TODO: findAll con where: { tecnicoId, companyId }
    }

    // ── Obtener una orden por ID ───────────────────────────
    async findById(id: number): Promise<WorkOrderPg | null> {
        // TODO: findByPk(id) e incluye creadoPor y tecnico (ambos son UserPg)
    }

    // ── Actualizar estado de una orden ────────────────────
    async updateStatus(id: number, estado: string): Promise<WorkOrderPg | null> {
        // TODO 1: usa WorkOrderPg.update({ estado }, { where: { id } })
        // TODO 2: luego llama a this.findById(id) y retorna el resultado
        // Pista: igual que userRepository.updateUser
    }

    // ── Asignar técnico a una orden ───────────────────────
    async assignTechnician(id: number, tecnicoId: number): Promise<WorkOrderPg | null> {
        // TODO: update { tecnicoId } where { id }, luego findById
    }

    // ── Eliminar (cancelar) una orden ─────────────────────
    async delete(id: number): Promise<boolean> {
        // TODO: destroy({ where: { id } }), retorna deleted > 0
        // Pista: igual que userRepository.deleteUser
    }
}

export default new WorkOrderRepository();
```

---

## Preguntas de Examen

1. ¿Por qué el repositorio recibe `data: any` en lugar de un tipo específico? ¿Es correcto hacerlo siempre así?
2. En `findAllByCompany`, ¿por qué se incluye `UserPg` como include? ¿Qué mostraría si NO lo incluyes?
3. ¿Cuál es la diferencia entre `findByPk(id)` y `findOne({ where: { id } })`?
