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
    Index,
} from 'sequelize-typescript';
import { WorkOrderPg } from './WorkOrder.pg';
import { UserPg } from './User.pg';
import { CompanyPg } from './Company.pg';

export type EvidenceTipo = 'foto' | 'video' | 'documento';
export type EvidenceEtapa =
    | 'acta_vecindad'
    | 'antes'
    | 'durante'
    | 'despues'
    | 'general';

@Table({ tableName: 'evidences', timestamps: true })
export class EvidencePg extends Model {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id!: number;

    @ForeignKey(() => CompanyPg)
    @Index
    @AllowNull(false)
    @Column(DataType.INTEGER)
    companyId!: number;

    @BelongsTo(() => CompanyPg)
    company!: CompanyPg;

    @ForeignKey(() => WorkOrderPg)
    @Index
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
    tipo!: EvidenceTipo;

    @AllowNull(false)
    @Default('general')
    @Column(DataType.ENUM('acta_vecindad', 'antes', 'durante', 'despues', 'general'))
    etapa!: EvidenceEtapa;

    @AllowNull(true)
    @Column(DataType.STRING(500))
    comentario!: string | null;

    @AllowNull(false)
    @Default(DataType.NOW)
    @Column(DataType.DATEONLY)
    evidenceDate!: string;

    @AllowNull(true)
    @Column(DataType.STRING(255))
    fileName!: string | null;

    @AllowNull(false)
    @Default('image/jpeg')
    @Column(DataType.STRING(100))
    mimeType!: string;

    @AllowNull(false)
    @Default(0)
    @Column(DataType.INTEGER)
    sizeBytes!: number;

}
