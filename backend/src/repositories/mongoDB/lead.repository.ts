import { Ilead, LeadModel } from "../../models/mongoDB/lead.model";

class LeadRepository {
    // Craer Lead
    async createLead(data:Partial<Ilead>): Promise<Ilead>{
        return await LeadModel.create(data);
    }
    // Buscar Lead por correo
    async findByEmail(email: string): Promise<Ilead | null>{
        return await LeadModel.findOne({ email: email });
    }
    // Verificar Lead/
    async verifyLead(email: string): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            {email},
            {isVerified: true},
            {new:true}
        )
    }

    // Actualizar codigo de verificacion
    async updateVerificationCode(email: string, verificationCode: string):Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            {email},
            {$set: {verificationCode: verificationCode, createdAt: new Date()}},
            {new: true}
        )
    }
    
    // Actualizar lead y codigo de verificacion si no esta verificado
    async updateLeadAndCode(data: Partial<Ilead>): Promise<Ilead | null>{
        
        return await LeadModel.findOneAndUpdate(
            {email: data.email},
            {
                $set: {
                    name: data.name,
                    codeCountry: data.codeCountry,
                    phoneNumber: data.phoneNumber,
                    company: data.company,
                    verificationCode: data.verificationCode,
                    createdAt: data.createdAt,
                }
            },
            {new: true},
        );
    }

    // Limpiar cosigo de verificacion
    async clearVerificationCode(email: string): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            {email},
            {verificationCode: ''},
            {new:true},
        );
    }

    // Guardar token de invitacion y expiracion
    async saveInviteTokenAndExpiration(email: string, token: string, expirationDate: Date): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            {email},
            {$set:{invitationToken: token, invitationExpiration: expirationDate}},
            {new: true}
        )
    }

    // Buscar Lead por token de invitacion
    async findByInvitationToken(token: string): Promise<Ilead | null> {
        return await LeadModel.findOne({invitationToken: token});
    }

    // Limpiar token de invitacion
    async clearInvitationToken(email: string): Promise<Ilead | null> {
        return await LeadModel.findOneAndUpdate(
            {email},
            {$set: {invitationToken: null, invitationExpiration: null}},
            {new: true},
        );
    }

    // Macar lead como registrado para probar plan Demo
    async markAsRegistered(email: string): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            {email},
            {$set: {isRegistered: true}},
            {new: true},
        );
    }

    //SuperAdmin Dashboard 
    // Listar todos los leads verificados pendientes de revision
    async findAllVerified(): Promise<Ilead[]>{
        return await LeadModel.find({ isVerified: true }).sort({ createdAt: -1 });
    }

    // Buscar lead por ID de Mongo (para acciones del SuperAdmin)
    async findById(id: string): Promise<Ilead | null>{
        return await LeadModel.findById(id);
    }

    // Aprobar lead: cambia status a APPROVED y guarda el Magic Link Token
    async approveLead(email: string, token: string, expirationDate: Date): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            { email },
            {
                $set: {
                    status: 'Aprobado',
                    invitationToken: token,
                    invitationExpiration: expirationDate,
                }
            },
            { new: true }
        );
    }

    // Rechazar lead: cambia status a REJECTED con motivo opcional y limpia tokens de correccion
    async rejectLead(email: string, reason?: string): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            { email },
            {
                $set: {
                    status: 'Rechazado',
                    rejectionReason: reason || 'Solicitud rechazada por el equipo GOSYT.',
                    correctionRequired: false,
                },
                $unset: {
                    correctionToken: '',
                    correctionExpiration: '',
                }
            },
            { new: true }
        );
    }

    // Guardar solicitud de correccion (subsanacion) manteniendo el lead en Pendiente
    async saveCorrectionRequest(
        email: string,
        comment: string,
        token: string,
        expirationDate: Date
    ): Promise<Ilead | null> {
        return await LeadModel.findOneAndUpdate(
            { email },
            {
                $set: {
                    status: 'Pendiente',
                    correctionRequired: true,
                    correctionComment: comment,
                    correctionToken: token,
                    correctionExpiration: expirationDate,
                }
            },
            { new: true }
        );
    }

    // Buscar lead por token de correccion vigente
    async findByCorrectionToken(token: string): Promise<Ilead | null> {
        return await LeadModel.findOne({
            correctionToken: token,
            correctionExpiration: { $gt: new Date() },
        });
    }

    // Aplicar correcciones enviadas por el lead y limpiar el token usado
    async applyLeadCorrection(
        leadId: string,
        updates: {
            name: string;
            company: string;
            codeCountry: string;
            phoneNumber: string;
            correctionDocumentUrl?: string;
            correctionDocumentPublicId?: string;
        }
    ): Promise<Ilead | null> {
        const setFields: Record<string, unknown> = {
            name: updates.name,
            company: updates.company,
            codeCountry: updates.codeCountry,
            phoneNumber: updates.phoneNumber,
            status: 'Pendiente',
            correctionRequired: false,
        };

        if (updates.correctionDocumentUrl && updates.correctionDocumentPublicId) {
            setFields.correctionDocumentUrl = updates.correctionDocumentUrl;
            setFields.correctionDocumentPublicId = updates.correctionDocumentPublicId;
        }

        return await LeadModel.findByIdAndUpdate(
            leadId,
            {
                $set: setFields,
                $unset: {
                    correctionToken: '',
                    correctionExpiration: '',
                }
            },
            { new: true }
        );
    }

    async deletedLead(id:string){
        return await LeadModel.deleteOne(
            {_id: id}
        );
    }

};

export default new LeadRepository();