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
    Default,
} from 'sequelize-typescript'
import { WorkOrderPg } from './WorkOrder.pg';
import { UserPg } from './User.pg';


@Table({ tableName: 'evidences', timestamps: true })
export class EvidencePg extends Model {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id!: number;

    @ForeignKey(() => WorkOrderPg)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    workOrderId!: number;

    @BelongsTo(() => WorkOrderPg)
    workOrder!: WorkOrderPg;

    @ForeignKey(() => UserPg)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    uploadedBy!: number;

    @BelongsTo(() => UserPg)
    user!: UserPg;

    @AllowNull(false)
    @Column(DataType.STRING)
    url!: string;

    @AllowNull(false)
    @Column(DataType.STRING)
    publicId!: string;

    @AllowNull(false)
    @Default('foto')
    @Column(DataType.ENUM('foto', 'video', 'documento'))
    tipo!: 'foto' | 'video' | 'documento';


}
