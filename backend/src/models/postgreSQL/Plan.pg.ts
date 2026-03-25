import {
    Table,
    Column,
    Model,
    PrimaryKey,
    AutoIncrement,
    AllowNull,
    DataType,
    HasMany,
    CreatedAt,
    UpdatedAt,
} from 'sequelize-typescript';

// ─────────────────────────────────────────────────────────
//  Modelo: Plan (Planes de suscripción disponibles)
//
//  Estos son los planes fijos que GOSYT ofrece:
//    - demo       → gratuito 20 días
//    - basic      → $15-20 USD / mes
//    - pro        → $30-45 USD / mes
//    - enterprise → $65-100 USD / mes
//
//  Los datos de esta tabla se insertan una sola vez
//  (son los planes del producto, no cambian por empresa)
// ─────────────────────────────────────────────────────────

@Table({ tableName: 'plans', timestamps: true })
export class PlanPg extends Model {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id!: number;

    // Nombre interno del plan (usado en el código)
    @AllowNull(false)
    @Column(DataType.ENUM('demo', 'basic', 'pro', 'enterprise'))
    name!: 'demo' | 'basic' | 'pro' | 'enterprise';

    // Precio mensual en USD
    @AllowNull(false)
    @Column({ type: DataType.DECIMAL(10, 2), defaultValue: 0 })
    priceMonthly!: number;

    // Cantidad máxima de usuarios permitidos en este plan
    // null = ilimitado (enterprise)
    @AllowNull(true)
    @Column(DataType.INTEGER)
    maxUsers!: number | null;

    // Descripción del plan (texto libre)
    @AllowNull(true)
    @Column(DataType.TEXT)
    description!: string | null;

    // @HasMany → un plan puede tener muchas suscripciones
    // (muchas empresas pueden estar en el mismo plan)
    @HasMany(() => {
        // Import diferido para evitar circular dependencies
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { SubscriptionPg } = require('./Subscription.pg');
        return SubscriptionPg;
    })
    subscriptions!: unknown[];

    @CreatedAt
    createdAt!: Date;

    @UpdatedAt
    updatedAt!: Date;
}
