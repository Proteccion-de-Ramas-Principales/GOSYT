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

    async clearVerificationCode(correo: string): Promise<Ilead | null>{
        return await LeadModel.findOneAndUpdate(
            {correo},
            {verificationCode: ''},
            {new:true},
        );
    }
};

export default new LeadRepository();