
import { Schema, model, Document, Model } from "mongoose";

export type LeadStatus = 'Pendiente' | 'Aprobado' | 'Rechazado';

export interface Ilead extends Document {
    company: string,
    email: string,
    name: string,
    codeCountry: string | number,
    phoneNumber: string | number,
    isVerified: boolean,
    verificationCode: string,
    status?: LeadStatus,
    rejectionReason?: string,
    correctionComment?: string,
    correctionRequired?: boolean,
    correctionToken?: string,
    correctionExpiration?: Date,
    correctionDocumentUrl?: string,
    correctionDocumentPublicId?: string,
    invitationToken?: string,
    invitationExpiration?: Date,
    isRegistered?: boolean,
    createdAt?: Date,
}

const LeadSchema = new Schema<Ilead>({
    name:{
        type: String,
        required: true,
    },
    email:{
        type: String,
        required: true,
        unique: true,
    },
    codeCountry:{
        type: String,
        required: true,
    },
    phoneNumber:{
       type: String,
       required: true,
    },
    company:{
        type: String,
        required: true,
    },
    isVerified:{
        type: Boolean,
        default: false,
    },
    verificationCode:{
        type: String,
        required: true,
    },
    // El Lead espera aprobación manual del SuperAdmin GOSYT
    status: {
        type: String,
        enum: ['Pendiente', 'Aprobado', 'Rechazado'],
        default: 'Pendiente',
    },
    rejectionReason: {
        type: String,
        required: false,
    },
    correctionComment: {
        type: String,
        required: false,
    },
    correctionRequired: {
        type: Boolean,
        default: false,
    },
    correctionToken: {
        type: String,
        required: false,
    },
    correctionExpiration: {
        type: Date,
        required: false,
    },
    correctionDocumentUrl: {
        type: String,
        required: false,
    },
    correctionDocumentPublicId: {
        type: String,
        required: false,
    },
    invitationToken:{
        type: String,
        required: false,
    },
    invitationExpiration:{
        type: Date,
        required: false,
    },
    isRegistered:{
        type: Boolean,
        default: false,
    },
    createdAt:{
        type: Date,   
        default: Date.now,
    }
});

export const LeadModel: Model<Ilead> = model<Ilead>('Lead', LeadSchema);