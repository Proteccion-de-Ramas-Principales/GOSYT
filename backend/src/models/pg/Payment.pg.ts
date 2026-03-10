
import {
    Table,
    Column,
    PrimaryKey,
    AutoIncrement,
    DataType,
    ForeignKey,
    BelongsTo,
    CreatedAt,
    UpdatedAt,
    AllowNull,
    Model,
} from 'sequelize-typescript'

import { CompanyPg } from "./Company.pg";
import { PlanPg } from "./Plan.pg";



@Table({ tableName: 'payments', timestamps: true})
export class PaymentPg extends Model {
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id!: number;

    @ForeignKey(() => CompanyPg)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    companyId!: number;

    @BelongsTo(() => CompanyPg)
    company!: CompanyPg;

    @ForeignKey(() => PlanPg)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    planId!: number;
    
    @BelongsTo(() => PlanPg)
    plan!: PlanPg;

    @AllowNull(false)
    @Column(DataType.STRING)
    stripeSessionId!: string;

    @AllowNull(false)
    @Column(DataType.DECIMAL(10, 2))
    amount!: number;

    @AllowNull(false)
    @Column(DataType.STRING)
    currency!: 'usd' | 'cop';

    @AllowNull(false)
    @Column(DataType.ENUM('pending', 'completed', 'failed'))
    status!: 'pending' | 'completed' | 'failed';

    @Column(DataType.DATE)
    paidAt!: Date | null;

    @CreatedAt
    createdAt!: Date;

    @UpdatedAt
    updatedAt!: Date;
}