import {
    Table,
    Column,
    Model,
    PrimaryKey,
    AutoIncrement,
    Unique,
    AllowNull,
    DataType,
    ForeignKey,
    BelongsTo,
    CreatedAt,
    UpdatedAt,
    BelongsToMany,
} from 'sequelize-typescript';
import { CompanyPg } from './Company.pg';
import { WorkOrderPg } from './WorkOrder.pg';
import { WorkOrderTechnicianPg } from './WorkOrderTechnician.pg';


// ─────────────────────────────────────────────────────────
//  Modelo: User (Usuario en PostgreSQL)
//
//  Roles disponibles:
//    - owner   → dueño de la empresa (quien se registra primero)
//    - jefe    → jefe de área, gestiona técnicos
//    - tecnico → trabajador que recibe órdenes
//
//  @ForeignKey(CompanyPg) → companyId es una clave foránea
//    que apunta a la tabla 'companies'
//  @BelongsTo(CompanyPg) → establece la relación: un usuario
//    pertenece a una empresa
// ─────────────────────────────────────────────────────────

@Table({ tableName: 'users', timestamps: true })
export class UserPg extends Model {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id!: number;

    @AllowNull(false)
    @Column(DataType.STRING)
    firstName!: string;

    @AllowNull(true)
    @Column(DataType.STRING)
    secondName!: string | null;

    @AllowNull(false)
    @Column(DataType.STRING)
    firstLastName!: string;

    @AllowNull(true)
    @Column(DataType.STRING)
    secondLastName!: string | null;

    @AllowNull(true)
    @Column(DataType.STRING)
    cedula!: string | null;

    @AllowNull(true)
    @Column(DataType.STRING)
    tipoDocumento!: string | null;

    // Email único en toda la BD (no puede repetirse entre empresas)
    @Unique
    @AllowNull(false)
    @Column(DataType.STRING)
    email!: string;

    // Contraseña hasheada (nunca se guarda en texto plano)
    @AllowNull(false)
    @Column(DataType.STRING)
    passwordHash!: string;

    // Rol del usuario dentro de su empresa
    @AllowNull(false)
    @Column(DataType.ENUM('owner', 'jefe', 'tecnico'))
    role!: 'owner' | 'jefe' | 'tecnico';

    // Teléfono opcional
    @AllowNull(true)
    @Column(DataType.STRING)
    telefono!: string | null;

    // Avatar (URL de Cloudinary)
    @AllowNull(true)
    @Column(DataType.STRING)
    avatar!: string | null;

    @AllowNull(true)
    @Column(DataType.STRING)
    avatarPublicId!: string | null;

    // ¿El usuario está activo en la plataforma?
    @AllowNull(false)
    @Column({ type: DataType.BOOLEAN, defaultValue: true })
    isActive!: boolean;

    // Forzar cambio de contraseña (para usuarios importados masivamente o creados por RRHH)
    @AllowNull(false)
    @Column({ type: DataType.BOOLEAN, defaultValue: false })
    mustChangePassword!: boolean;

    // ─── Relación con Company ───
    // @ForeignKey → esta columna apunta a la PK de companies
    @ForeignKey(() => CompanyPg)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    companyId!: number;

    @BelongsTo(() => CompanyPg)
    company!: CompanyPg;

    // -- Órdenes asignadas (Muchos a Muchos) --
    @BelongsToMany(() => WorkOrderPg, () => WorkOrderTechnicianPg)
    assignedOrders!: WorkOrderPg[];

    // Timestamps automáticos
    @CreatedAt
    createdAt!: Date;

    @UpdatedAt
    updatedAt!: Date;
}
