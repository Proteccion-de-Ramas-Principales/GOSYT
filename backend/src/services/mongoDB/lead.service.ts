import leadRepository from "../../repositories/mongoDB/lead.repository";
import { emailService } from "../email.service";
import {
    validateRequiredFields,
    normalizeEmail,
    isEmailValid,
    generateInvitationToken,
    generateInvitationExpirationDate,
} from "../../utils/validators";
import {
    ILeadData,
    ISendVerificationCode
} from "../email.service";
import { responseBuilder } from "../../utils/responseBuilder";
import { BadRequest } from "../../utils/httpError";
import { UserPg } from "../../models/postgreSQL/User.pg";




class LeadService {

    //Metodo privado para generar codigo de verificacion
    private generateVerificationCode(): string {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    //Metodo para crear un nuevo lead
    async registerLead(data: Partial<ILeadData>) {

        const {
            nombre,
            correo,
            codigoPais,
            celular,
            empresa,
        } = data;

        try{
            //Validar datos
            validateRequiredFields(data, ["nombre", "codigoPais", "celular", "empresa"]);
    
            const normalizedEmail = normalizeEmail(correo!);
    
            if (!isEmailValid(normalizedEmail)) throw BadRequest("Correo electronico invalido");
    
            //Generar cosigo de veriricacion para tenerlo listo
            const generatedCode = this.generateVerificationCode();
    
            //Verificar si el correo ya existe
            const existingLead = await leadRepository.findByEmail(normalizedEmail);
            if (existingLead) {
                if (existingLead.isVerified) {
                    throw BadRequest("Este correo ya ha solicitado una Demo.");
                }
                //Si existe y no esta verificado, actualizamos el registro con los nuevos datos y el nuevo cosigo.
                const updatedLead = await leadRepository.updateLeadAndCode({
                    correo: normalizedEmail,
                    nombre,
                    codigoPais,
                    celular,
                    empresa,
                    verificationCode: generatedCode,
                    createdAt: new Date(),
                });
    
                //Enviar codigo de verificacion al lead registrado
                await emailService.sendVerificationCode(
                    {
                        correoDestino: existingLead.correo,
                        codigo: updatedLead?.verificationCode,
                    }
                )
                return  responseBuilder( 
                    true,
                    'Datos enviados correctamente',
                    {
                        lead: {
                            correo:     updatedLead?.correo,
                            nombre:     updatedLead?.nombre,
                            codigoPais: updatedLead?.codigoPais,
                            celular:    updatedLead?.celular,
                            empresa:    updatedLead?.empresa,
                        } 
                    }
                );
            };
    
            //Crear nuevo Lead si no esta en la base de datos
            const newLead = await leadRepository.createLead({
                nombre,
                correo: normalizedEmail,
                codigoPais,
                celular,
                empresa,
                verificationCode: generatedCode,
                isVerified: false,
            });
            //Enviar codigo de verificacion al lead
            await emailService.sendVerificationCode(
                {
                    correoDestino: newLead.correo,
                    codigo: generatedCode,
                }
            );
            return responseBuilder(
                true,
                'Datos enviados correctamente',
                {
                    lead: {
                        correo: newLead.correo,
                        nombre: newLead.nombre,
                        codigoPais: newLead.codigoPais,
                        celular: newLead.celular,
                        empresa: newLead.empresa,
                    }
                }
            );

        }catch(error){
            console.error('Errror al registrar Lead: ', error);
            throw error;
        }
    }

    async verifyLead(data: ISendVerificationCode){
        const {
            correoDestino,
            codigo,
        } = data;

        try {

            //Normalizar correo
            const normalizedEmail = normalizeEmail(correoDestino);

            const lead = await leadRepository.findByEmail(normalizedEmail);

            if(!lead) throw BadRequest('No se encuentra niguna solicitud para este correo.');

            if(lead.isVerified) throw BadRequest('Este correo ya ha sido Verificado, si tienes problemas contacta con soporte.');

            if(lead.verificationCode !== codigo) throw BadRequest('El codigo de verificacion es incorrecto.');

            //Verificar que el codigo no haya expirado
            const now = new Date();
            const codigoExpiracion = new Date(lead.createdAt.getTime() + 15 * 60 * 1000);

            if(now > codigoExpiracion) throw BadRequest('El codigo de verificacion ha expirado, solicita uno nuevo');

            //Marcar lead como verificado y status PENDING (esperando aprobacion del SuperAdmin)
            await leadRepository.verifyLead(normalizedEmail);
            //Limpiar codigo de verificacion
            await leadRepository.clearVerificationCode(normalizedEmail);

            // NOTA: NO generamos ni enviamos el Magic Link aqui.
            // El flujo es: Lead verifica -> queda PENDING -> SuperAdmin aprueba -> Lead recibe Magic Link

            //Notificar al Admin GOSYT que hay un lead nuevo verificado pendiente de revision
            await emailService.notifyNewLeadVerified(
                {
                    nombre: lead.nombre,
                    correo: lead.correo,
                    codigoPais: lead.codigoPais,
                    celular: lead.celular,
                    empresa: lead.empresa
                }
            );

            return responseBuilder(
                true,
                'Verificacion exitosa. En breve el equipo de GOSYT revisara tu solicitud y te contactara.'
            );
            
        } catch (error) {
            console.error('Erro al verificar Lead: ', error);
            throw error;
        }
    }

    async validateInvitationToken(invitationToken: string) {
        try {
            const existingLead = await leadRepository.findByInvitationToken(invitationToken);

            if(!existingLead) throw BadRequest("Token de invitacion invalido. Puede que ya haya expirado.");

            //Verificar que el token no haya expirado
            const now = new Date();
            const isExpired = now > existingLead?.invitationExpiration!;

            if(isExpired) throw BadRequest("Token de invitacion ha expirado.");

            if(existingLead.isRegistered) throw BadRequest("Ya se ha utilizado este token de invitacion, Contacta con soporte si tienes problemas.");



            return responseBuilder(
                true,
                "Token validado correctamente.",
                {
                    lead: {
                        correo: existingLead?.correo,
                        empresa: existingLead?.empresa,
                    }
                }
            )
            
        } catch (error) {
            console.error('Error al validar token: ', error);
            throw error;
        }
    }

    async resendVerificationCode(data:ISendVerificationCode){
        const {
            correoDestino,
        } = data;
        try {
            const normalizedEmail = normalizeEmail(correoDestino);
            if(!isEmailValid(normalizedEmail)) throw BadRequest("Correo electronico invalido");

            //Buscar Lead
            const lead = await leadRepository.findByEmail(normalizedEmail);
            if(!lead) throw BadRequest("No se encuentra ningun registro para este correo.");

            if(lead.isVerified) throw BadRequest("Este correo ya se encuentra verificado, si tienes problemas contacta con soporte.");

            //generar nuevo codigo
            const generatedCode = this.generateVerificationCode();

            //Actulizar codigo en la base de datos
            const updatedLead =await leadRepository.updateVerificationCode(normalizedEmail, generatedCode);

            //Reenviar codigo al correo electronico
            await emailService.sendVerificationCode({
                correoDestino: normalizedEmail,
                codigo: generatedCode,
            });

            return responseBuilder(
                true,
                'Codigo reenviado correctamente, tienes 15 minutos para verificar tu cuenta.',
                {
                    lead: {
                        correo: updatedLead?.correo,
                        nombre: updatedLead?.nombre,
                        codigoPais: updatedLead?.codigoPais,
                        celular: updatedLead?.celular,
                        empresa: updatedLead?.empresa,
                    },
                },
            );
        } catch (error) {
            console.error('Error al reenviar codigo de verificacion: ', error);
            throw error;
        }
    }

    // SuperAdmin Dashboard

    // Listar todos los leads verificados (para el panel GOSYT)
    async getVerifiedLeads() {
        try {
            const leads = await leadRepository.findAllVerified();
            return responseBuilder(true, 'Leads obtenidos correctamente', {
                lead: leads.map(l => ({
                    correo:    l.correo,
                    nombre:    l.nombre,
                    empresa:   l.empresa,
                    celular:   l.celular,
                    codigoPais: l.codigoPais,
                    status:    l.status,
                    isRegistered: l.isRegistered,
                    createdAt: l.createdAt,
                }))
            });
        } catch (error) {
            console.error('Error al obtener leads: ', error);
            throw error;
        }
    }

    // Aprobar lead: genera el Magic Link y se lo envía al cliente
    async approveLead(correo: string, urlFront: string) {
        try {
            const normalizedEmail = normalizeEmail(correo);
            const lead = await leadRepository.findByEmail(normalizedEmail);

            if (!lead) throw BadRequest('Lead no encontrado.');
            if (!lead.isVerified) throw BadRequest('El lead aún no ha verificado su correo.');
            if (lead.status === 'APPROVED') throw BadRequest('Este lead ya fue aprobado anteriormente.');
            if (lead.isRegistered) throw BadRequest('Este lead ya completó su registro.');

            // Generar Magic Link Token y su fecha de expiración
            const invitationToken = generateInvitationToken();
            const expirationTimeToken = generateInvitationExpirationDate();

            // Guardar token + cambiar status a APPROVED
            await leadRepository.approveLead(normalizedEmail, invitationToken, expirationTimeToken);

            // Enviar el Magic Link al correo del cliente
            await emailService.sendInvitationLead({
                correoDestino: normalizedEmail,
                invitationToken: invitationToken,
                enlaceInvitation: `${urlFront}/plan-demo?token=${invitationToken}`
            });

            return responseBuilder(true, `Lead aprobado. Enlace de registro enviado a ${normalizedEmail}.`);

        } catch (error) {
            console.error('Error al aprobar lead: ', error);
            throw error;
        }
    }

    // Rechazar lead con motivo opcional
    async rejectLead(correo: string, reason?: string) {
        try {
            const normalizedEmail = normalizeEmail(correo);
            const lead = await leadRepository.findByEmail(normalizedEmail);

            if (!lead) throw BadRequest('Lead no encontrado.');
            if (lead.isRegistered) throw BadRequest('Este lead ya completó su registro, no se puede rechazar.');

            await leadRepository.rejectLead(normalizedEmail, reason);

            return responseBuilder(true, `Lead ${normalizedEmail} rechazado correctamente.`);

        } catch (error) {
            console.error('Error al rechazar lead: ', error);
            throw error;
        }
    }

}

export const leadService = new LeadService();