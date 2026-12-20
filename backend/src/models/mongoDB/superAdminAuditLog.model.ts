import { Schema, model, Document, Model } from 'mongoose';

export type SuperAdminAuditAction =
    | 'MANUAL_SUBSCRIPTION'
    | 'TOGGLE_COMPANY_STATUS'
    | 'COMPANY_DESTROYED';

export interface ISuperAdminAuditLog extends Document {
    actorId: number;
    actorRole: string;
    action: SuperAdminAuditAction;
    targetCompanyId: number;
    targetCompanyName: string;
    reason?: string;
    details?: Record<string, unknown>;
    createdAt: Date;
}

const SuperAdminAuditLogSchema = new Schema<ISuperAdminAuditLog>(
    {
        actorId: { type: Number, required: true, index: true },
        actorRole: { type: String, required: true },
        action: {
            type: String,
            enum: ['MANUAL_SUBSCRIPTION', 'TOGGLE_COMPANY_STATUS', 'COMPANY_DESTROYED'],
            required: true,
        },
        targetCompanyId: { type: Number, required: true, index: true },
        targetCompanyName: { type: String, required: true },
        reason: { type: String, required: false },
        details: { type: Schema.Types.Mixed, required: false },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

export const SuperAdminAuditLogModel: Model<ISuperAdminAuditLog> = model<ISuperAdminAuditLog>(
    'SuperAdminAuditLog',
    SuperAdminAuditLogSchema,
    'superadmin_audit_logs'
);
