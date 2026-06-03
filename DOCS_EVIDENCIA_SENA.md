# Informe Técnico: Socialización de Evidencia GA6-220501096-AA1-EV04
## Elaboración de bases de datos para el proyecto GOSYT

Este documento presenta la implementación de la base de datos relacional para el sistema **GOSYT**, cumpliendo con los requisitos de la evidencia mediante el uso de **PostgreSQL** y **Sequelize ORM**.

---

### 1. Modelo de Datos Relacional (PostgreSQL)
En el proyecto GOSYT, la gestión de la base de datos se centraliza en modelos escalables. Para esta evidencia, utilizamos la tabla **`work_orders`** como nuestra "colección" principal para registrar, actualizar y consultar las operaciones del sistema.

**Ubicación del Modelo:** `backend/src/models/postgreSQL/WorkOrder.pg.ts`

```typescript
@Table({ tableName: 'work_orders', timestamps: true, underscored: true })
export class WorkOrderPg extends Model {
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id!: number;

    @AllowNull(false)
    @Column(DataType.STRING)
    numeroOrden!: string; // Actúa como el identificador único (similar a placa)

    @AllowNull(false)
    @Column(DataType.STRING)
    titulo!: string;

    @AllowNull(false)
    @Column(DataType.TEXT)
    descripcion!: string;

    @AllowNull(false)
    @Default('pendiente')
    @Column(DataType.ENUM('pendiente', 'asignada', 'en_progreso', 'reabierta', 'completada', 'cancelada'))
    estado!: string;
}
```

---

### 2. Operaciones de Manipulación de Datos (CRUD)

A continuación, se detallan las operaciones y el flujo lógico para realizar las tareas solicitadas en la evidencia utilizando la infraestructura real de GOSYT.

#### A. Inserción de 5 registros (Insert Data)
En GOSYT, las inserciones se realizan a través del `workOrderService`. Cada registro incluye información detallada del servicio o equipo.

**Ejemplo de inserción (SQL):**
```sql
INSERT INTO work_orders (numero_orden, titulo, descripcion, estado, priority, company_id, creado_por_id)
VALUES 
('ORD-2024-001', 'Mantenimiento Preventivo', 'Revisión de motor y niveles', 'pendiente', 'media', 1, 1),
('ORD-2024-002', 'Reparación Eléctrica', 'Fallo en luces principales', 'asignada', 'alta', 1, 1),
('ORD-2024-003', 'Limpieza Técnica', 'Hidrolavado de chasis', 'en_progreso', 'baja', 1, 1),
('ORD-2024-004', 'Cambio de Aceite', 'Aceite sintético 10W40', 'pendiente', 'media', 1, 1),
('ORD-2024-005', 'Revisión de Frenos', 'Cambio de pastillas delanteras', 'pendiente', 'alta', 1, 1);
```

#### B. Actualización de Datos (Primer y Último Registro)
Utilizamos el método `update` de Sequelize para modificar los datos registrados.

*   **Primer Registro (ID 1):** Cambiar estado a 'completada'.
*   **Último Registro (ID 5):** Cambiar prioridad a 'baja'.

```typescript
// Actualizar primer registro
await WorkOrderPg.update({ estado: 'completada' }, { where: { id: 1 } });

// Actualizar último registro
await WorkOrderPg.update({ prioridad: 'baja' }, { where: { id: 5 } });
```

#### C. Listado Completo de la Colección
Se utiliza para verificar la integridad de los datos registrados en el sistema.

```sql
-- Sentencia SQL para listar todos los registros
SELECT * FROM work_orders;
```

#### D. Borrado del Tercer Documento
Eliminación física del registro número 3 en la tabla de órdenes.

```sql
-- Sentencia SQL para eliminar el tercer registro
DELETE FROM work_orders WHERE id = 3;
```

#### E. Búsqueda por Parámetro Específico (Número de Placa / Orden)
El requerimiento solicita buscar por "placa". En GOSYT, este parámetro se mapea al **`numero_orden`**, garantizando una búsqueda precisa.

**Sentencia SQL de búsqueda:**
```sql
SELECT * FROM work_orders WHERE numero_orden = 'ORD-2024-002';
```

---

### 3. Conclusión y Socialización
El proyecto GOSYT implementa una base de datos **Relacional (PostgreSQL)** robusta. A diferencia de las bases de datos NoSQL, nuestro esquema garantiza la integridad de la información y permite relaciones complejas entre técnicos y órdenes de trabajo, cumpliendo con los más altos estándares de desarrollo de software.
