import {
    Table,
    Column,
    Model,
    ForeignKey,
    DataType,
} from 'sequelize-typescript';
import { WorkOrderPg } from './WorkOrder.pg';
import { UserPg } from './User.pg';

@Table({ tableName: 'work_order_technicians', timestamps: false, underscored: true })
export class WorkOrderTechnicianPg extends Model {

    @ForeignKey(() => WorkOrderPg)
    @Column(DataType.INTEGER)
    workOrderId!: number;

    @ForeignKey(() => UserPg)
    @Column(DataType.INTEGER)
    userId!: number;
}
