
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

    @Column(DataType.STRING)
    @AllowNull(false)
    stripeSessionId!: string;

    @Column(DataType.DECIMAL(10, 2))
    @AllowNull(false)
    amount!: number;

    @Column(DataType.STRING)
    @AllowNull(false)
    currency!: 'usd' | 'cop';

    @Column(DataType.ENUM('pending', 'completed', 'failed'))
    @AllowNull(false)
    status!: 'pending' | 'completed' | 'failed';

    @Column(DataType.DATE)
    paidAt!: Date | null;

    @CreatedAt
    createdAt!: Date;

    @UpdatedAt
    updatedAt!: Date;
}