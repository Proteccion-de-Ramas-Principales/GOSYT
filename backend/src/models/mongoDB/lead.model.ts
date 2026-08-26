
import { Schema, model, Document, Model } from "mongoose";

export type LeadStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Ilead extends Document {
    nombre: string,
    correo: string,
    codigoPais: string,
    celular: string,
    empresa: string,
    isVerified: boolean,
    verificationCode: string,
    status: LeadStatus,
    rejectionReason?: string,
    invitationToken?: string,
    invitationExpiration?: Date,
    isRegistered?: boolean,
    createdAt: Date,
}

const LeadSchema = new Schema<Ilead>({
    nombre:{
        type: String,
        required: true,
    },
    correo:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim:true,
    },
    codigoPais:{
        type: String,
        required: true,
    },
    celular:{
       type: String,
       required: true,
    },
    empresa:{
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
        enum: ['PENDING', 'APPROVED', 'REJECTED'],
        default: 'PENDING',
    },
    rejectionReason: {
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