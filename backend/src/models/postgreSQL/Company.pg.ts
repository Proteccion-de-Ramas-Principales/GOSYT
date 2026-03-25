import {
    Table,
    Column,
    Model,
    PrimaryKey,
    AutoIncrement,
    Unique,
    AllowNull,
    DataType,
    CreatedAt,
    UpdatedAt,
} from 'sequelize-typescript';

// ─────────────────────────────────────────────────────────
//  Modelo: Company (Empresa)
//
//  @Table → le dice a Sequelize el nombre de la tabla en PostgreSQL
//  @Column → cada propiedad es una columna de la tabla
//  Model<Company> → hereda de Model para tener los métodos de Sequelize
//    (findAll, findOne, create, update, destroy...)
// ─────────────────────────────────────────────────────────

@Table({ tableName: 'companies', timestamps: true })
export class CompanyPg extends Model {

    // @PrimaryKey + @AutoIncrement → id auto-incremental (1, 2, 3...)
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id!: number;

    // Nombre de la empresa (único: no puede haber dos empresas con el mismo nombre)
    @Unique
    @AllowNull(false)
    @Column(DataType.STRING)
    companyName!: string;

    // Fecha en que expira el período de prueba (20 días)
    @AllowNull(true)
    @Column(DataType.DATE)
    trialExpiresAt!: Date | null;

    // ¿La empresa está activa? (false = bloqueada por plan vencido)
    @AllowNull(false)
    @Column({ type: DataType.BOOLEAN, defaultValue: true })
    isActive!: boolean;

    // Timestamps automáticos
    @CreatedAt
    createdAt!: Date;

    @UpdatedAt
    updatedAt!: Date;
}
