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
    Index,
} from 'sequelize-typescript';
import { CompanyPg } from './Company.pg';
import { PlanPg } from './Plan.pg';

// ─────────────────────────────────────────────────────────
//  Modelo: Subscription (Suscripción de una empresa)
//
//  Cada empresa tiene UNA suscripción activa que indica:
//    - Qué plan tiene contratado
//    - Cuándo vence
//    - Si está activa o expirada
//
//  Estados posibles:
//    - trial    → período de prueba (20 días gratuitos)
//    - active   → pagó y tiene acceso completo
//    - expired  → venció, acceso bloqueado hasta renovar
//    - canceled → canceló manualmente
//
//  Ejemplo de flujo:
//    1. Empresa se registra → subscription.status = 'trial'
//    2. Paga un plan → subscription.status = 'active'
//    3. Vence el plan → subscription.status = 'expired'
// ─────────────────────────────────────────────────────────

@Table({ tableName: 'subscriptions', timestamps: true })
export class SubscriptionPg extends Model {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id!: number;

    // Estado actual de la suscripción
    @AllowNull(false)
    @Column({
        type: DataType.ENUM('trial', 'active', 'expired', 'canceled'),
        defaultValue: 'trial',
    })
    status!: 'trial' | 'active' | 'expired' | 'canceled';

    // Fecha de vencimiento de la suscripción
    @AllowNull(true)
    @Column(DataType.DATE)
    expiresAt!: Date | null;

    // ─── Relación con Company (una suscripción pertenece a una empresa) ───
    @ForeignKey(() => CompanyPg)
    @Index
    @AllowNull(false)
    @Column(DataType.INTEGER)
    companyId!: number;

    @BelongsTo(() => CompanyPg)
    company!: CompanyPg;

    // ─── Relación con Plan (qué plan está contratado) ───
    @ForeignKey(() => PlanPg)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    planId!: number;
    
    @BelongsTo(() => PlanPg)
    plan!: PlanPg;

    @CreatedAt
    createdAt!: Date;

    @UpdatedAt
    updatedAt!: Date;
}

// ─────────────────────────────────────────────────────────
//  Modelo: Subscription (Suscripción de una empresa)


