import { Ilead, LeadModel } from "../../models/mongoDB/lead.model";

class LeadRepository {
    // Craer Lead
    async createLead(data:Partial<Ilead>): Promise<Ilead>{
        return await LeadModel.create(data);
    }
    // Buscar Lead por correo
    async findByEmail(correo: string): Promise<Ilead | null>{
        return await LeadModel.findOne({correo});
    }
    // Verificar Lead
    async verifyLead(correo: string): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            {correo},
            {isVerified: true},
            {new:true}
        )
    }

    // Actualizar codigo de verificacion
    async updateVerificationCode(correo: string, code: string):Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            {correo},
            {$set: {verificationCode: code, createdAt: new Date()}},
            {new: true}
        )
    }
    
    // Actualizar lead y codigo de verificacion si no esta verificado
    async updateLeadAndCode(data: Partial<Ilead>): Promise<Ilead | null>{
        
        return await LeadModel.findOneAndUpdate(
            {correo: data.correo},
            {
                $set: {
                    nombre: data.nombre,
                    codigoPais: data.codigoPais,
                    celular: data.celular,
                    empresa: data.empresa,
                    verificationCode: data.verificationCode,
                    createdAt: data.createdAt,
                }
            },
            {new: true},
        );
    }

    // Limpiar cosigo de verificacion
    async clearVerificationCode(correo: string): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            {correo},
            {verificationCode: ''},
            {new:true},
        );
    }

    // Guardar token de invitacion y expiracion
    async saveInviteTokenAndExpiration(correo: string, token: string, expirationDate: Date): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            {correo},
            {$set:{invitationToken: token, invitationExpiration: expirationDate}},
            {new: true}
        )
    }

    // Buscar Lead por token de invitacion
    async findByInvitationToken(token: string): Promise<Ilead | null> {
        return await LeadModel.findOne({invitationToken: token});
    }

    // Limpiar token de invitacion
    async clearInvitationToken(correo: string): Promise<Ilead | null> {
        return await LeadModel.findOneAndUpdate(
            {correo},
            {$set: {invitationToken: null, invitationExpiration: null}},
            {new: true},
        );
    }

    // Macar lead como registrado para probar plan Demo
    async markAsRegistered(correo: string): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            {correo},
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
    async approveLead(correo: string, token: string, expirationDate: Date): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            { correo },
            {
                $set: {
                    status: 'APPROVED',
                    invitationToken: token,
                    invitationExpiration: expirationDate,
                }
            },
            { new: true }
        );
    }

    // Rechazar lead: cambia status a REJECTED con motivo opcional
    async rejectLead(correo: string, reason?: string): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            { correo },
            {
                $set: {
                    status: 'REJECTED',
                    rejectionReason: reason || 'Solicitud rechazada por el equipo GOSYT.',
                }
            },
            { new: true }
        );
    }

};

export default new LeadRepository();