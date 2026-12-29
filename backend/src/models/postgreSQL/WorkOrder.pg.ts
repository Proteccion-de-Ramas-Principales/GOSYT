import {
    Table,
    Column,
    Model,
    PrimaryKey,
    AutoIncrement,
    AllowNull,
    DataType,
    ForeignKey,
    BelongsTo,
    CreatedAt,
    UpdatedAt,
    Default,
    HasMany,
    BelongsToMany,
} from 'sequelize-typescript';
import { CompanyPg } from './Company.pg';
import { UserPg } from './User.pg';
import { EvidencePg } from './Evidence.pg';
import { WorkOrderTechnicianPg } from './WorkOrderTechnician.pg';


//  Modelo: WorkOrder (Orden de Trabajo en PostgreSQL)
//
//  Relaciones:
//    WorkOrder → CompanyPg   (multiempresa: cada orden pertenece a UNA empresa)
//    WorkOrder → UserPg x2  (creadoPor: jefe/owner | tecnico: quien la ejecuta)
//
//  Estados posibles del ciclo de vida:
//    pendiente → en_progreso → completada
//                           → cancelada
//
//  Escalabilidad: para agregar nuevos campos (ej: areaServicio, rating),
//  solo añadir columna aquí y hacer sync. No toca servicio ni controller.


// Tipos del dominio para el ciclo de vida y prioridades
export type WorkOrderStatus = 'pendiente' | 'asignada' | 'en_progreso' | 'reabierta' | 'completada' | 'cancelada';
export type WorkOrderPriority = 'baja' | 'media' | 'alta';

// underscored: true → Sequelize convierte automáticamente camelCase → snake_case
// en la BD (creadoPorId → creado_por_id) sin duplicar ambos en la respuesta JSON
@Table({
    tableName: 'work_orders',
    timestamps: true,
    underscored: true,
    indexes: [
        { name: 'idx_work_orders_company_id', fields: ['company_id'] },
        { name: 'idx_work_orders_estado', fields: ['estado'] },
    ],
})
export class WorkOrderPg extends Model {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id!: number;

    // Número de orden auto-generado por el servicio (ej: "ORD-2024-001")
    @AllowNull(false)
    @Column(DataType.STRING)
    numeroOrden!: string;

    @AllowNull(false)
    @Column(DataType.STRING)
    titulo!: string;

    @AllowNull(false)
    @Column(DataType.TEXT)
    descripcion!: string;

    // Estado del ciclo de vida de la orden
    @AllowNull(false)
    @Default('pendiente')
    @Column(DataType.ENUM('pendiente', 'asignada', 'en_progreso', 'reabierta',  'completada', 'cancelada'))
    estado!: WorkOrderStatus;

    // Prioridad de atención
    @AllowNull(false)
    @Default('media')
    @Column(DataType.ENUM('baja', 'media', 'alta'))
    prioridad!: WorkOrderPriority;

    // ── Relación con la empresa (multitenancy) ────────────
    @ForeignKey(() => CompanyPg)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    companyId!: number;

    @BelongsTo(() => CompanyPg)
    company!: CompanyPg;

    // ── Quién creó la orden (owner o jefe) ───────────────
    @ForeignKey(() => UserPg)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    creadoPorId!: number;

    // -- Relaciones --
    @BelongsTo(() => UserPg, { foreignKey: 'creadoPorId', as: 'creadoPor' })
    creadoPor!: UserPg;

    // ── Técnicos asignados (Muchos a Muchos) ──────────────
    @BelongsToMany(() => UserPg, () => WorkOrderTechnicianPg)
    tecnicos!: UserPg[];

    // Método generado por Sequelize para la relación BelongsToMany
    declare setTecnicos: (tecnicoIds: number[]) => Promise<unknown>;

    // ── Líder de la orden (Técnico responsable asignado) ──
    @ForeignKey(() => UserPg)
    @AllowNull(true)
    @Column(DataType.INTEGER)
    liderId!: number | null;

    @BelongsTo(() => UserPg, { foreignKey: 'liderId', as: 'lider' })
    lider!: UserPg | null;

    // Fecha límite opcional (para SLAs)
    @AllowNull(true)
    @Column(DataType.DATE)
    fechaLimite!: Date | null;

    // --Evidencias imagenes --
    @HasMany(() => EvidencePg)
    evidencias!: EvidencePg[];

    // Timestamps automáticos
    @CreatedAt
    createdAt!: Date;

    @UpdatedAt
    updatedAt!: Date;


    // CAMPOS FUTUROS (Fase escalado — agregar aquí cuando llegue el momento):
    //   areaServicio: string
    //   tiempoEstimadoHoras: number
    //   rating: number (1-5, calificación del cliente)
    //   ubicacion: string
    //   costoEstimado: number

}
