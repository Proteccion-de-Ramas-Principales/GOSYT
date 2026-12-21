import leadRepository from "../../repositories/mongoDB/lead.repository";
import { emailService } from "../email.service";
import {
    validateRequiredFields,
    normalizeEmail,
    isEmailValid,
    generateInvitationToken,
    generateInvitationExpirationDate,
} from "../../utils/validators";
import { ISendVerificationCode } from "../email.service";
import { Ilead } from "../../models/mongoDB/lead.model";
import { responseBuilder } from "../../utils/responseBuilder";
import { BadRequest } from "../../utils/httpError";
import { isValidObjectId } from "mongoose";
import { getIO } from "../../sockets/socketServer";
import { uploadBufferToCloudinary, deleteImage } from "../postgreSQL/cloudinay.service";





class LeadService {

    //Metodo privado para generar codigo de verificacion
    private generateVerificationCode(): string {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    //Metodo para crear un nuevo lead
    async registerLead(data: Partial<Ilead>) {

        const {
            company,
            email,
            name,
            phoneNumber,
            codeCountry,
        } = data;

        try{
            console.log("llego al register: ", data);
            //Validar datos
            validateRequiredFields(data, ["company", "email", "name", "codeCountry","phoneNumber"]);
    
            const normalizedEmail = normalizeEmail(email!);

            console.log("normalizedEmail: ", normalizedEmail);
    
            if(!isEmailValid(normalizedEmail)) throw BadRequest("Correo electronico invalido");
            const cleanPhone = String(phoneNumber || "").replace(/\D/g, "");
            if (!/^\d{7,15}$/.test(cleanPhone)) {
                throw BadRequest("Número celular inválido: debe contener entre 7 y 15 dígitos.");
            }
            console.log("paso la validacion de correo: ", isEmailValid(normalizedEmail));
    
            //Generar cosigo de veriricacion para tenerlo listo
            const generatedCode = this.generateVerificationCode();
    
            //Verificar si el correo ya existe
            // Diagnóstico: imprimir exactamente qué busca en Mongo
            console.log("[findByEmail] Buscando email exacto en Mongo:", JSON.stringify(normalizedEmail));
            const existingLead = await leadRepository.findByEmail(normalizedEmail);
            console.log("correo existente:", existingLead);
            if (existingLead) {
                if (existingLead.isVerified) {
                    throw BadRequest("Este correo ya ha solicitado una Demo.");
                }
                //Si existe y no esta verificado, actualizamos el registro con los nuevos datos y el nuevo cosigo.
                const updatedLead = await leadRepository.updateLeadAndCode({
                    email: normalizedEmail,
                    name,
                    codeCountry,
                    phoneNumber,
                    company,
                    verificationCode: generatedCode,
                    createdAt: new Date(),
                });
    
                //Enviar codigo de verificacion al lead registrado
                await emailService.sendVerificationCode(
                    {
                        destinationEmail: existingLead.email,
                        verificationCode: updatedLead?.verificationCode,
                    }
                )
                return  responseBuilder( 
                    true,
                    'Datos enviados correctamente',
                    {
                        lead: {
                            company:     updatedLead?.company,
                            email:       updatedLead?.email,
                            name:        updatedLead?.name,
                            codeCountry: updatedLead?.codeCountry,
                            phoneNumber:     updatedLead?.phoneNumber,
                        } 
                    }
                );
            };
    
            //Crear nuevo Lead si no esta en la base de datos
            const newLead = await leadRepository.createLead({
                company,
                email: normalizedEmail,
                name,
                codeCountry,
                phoneNumber,
                verificationCode: generatedCode,
                isVerified: false,
            });
            //Enviar codigo de verificacion al lead
            await emailService.sendVerificationCode(
                {
                    destinationEmail: newLead.email,
                    verificationCode: generatedCode,
                }
            );
            return responseBuilder(
                true,
                'Datos enviados correctamente',
                {
                    lead: {
                        company: newLead.company,
                        email: newLead.email,
                        codeCountry: newLead.codeCountry,
                        phoneNumber: newLead.phoneNumber,
                    }
                }
            );

        }catch(error: any){
            console.error('Error al registrar Cliente: ', error);
            // E11000: MongoDB duplicate key → el email ya existe pero findByEmail no lo encontró
            // (puede pasar si el dato en BD tiene formato levemente distinto al normalizado)
            if(error?.code === 11000 || error?.name === 'MongoServerError'){
                throw BadRequest("Este correo ya ha solicitado una Demo. Intenta con verificar tu código o solicita uno nuevo.");
            }
            throw error;
        }
    }

    async verifyLead(data: ISendVerificationCode){ 
        const {
            destinationEmail,
            verificationCode,
        } = data;

        try {
            
            console.log("dataverificar: ", data);
            //Normalizar correo
            const normalizedEmail = normalizeEmail(destinationEmail!);

            const lead = await leadRepository.findByEmail(normalizedEmail);

            if(!lead) throw BadRequest('No se encuentra niguna solicitud para este correo.');

            if(lead.isVerified) throw BadRequest('Este correo ya ha sido Verificado, si tienes problemas contacta con soporte.');

            if(lead.verificationCode !== verificationCode) throw BadRequest('El codigo de verificacion es incorrecto.');

            //Verificar que el codigo no haya expirado
            const now = new Date();
            const verificationCodeExpiration = new Date(lead.createdAt!.getTime() + 15 * 60 * 1000);

            if(now > verificationCodeExpiration) throw BadRequest('El codigo de verificacion ha expirado, solicita uno nuevo');

            //Marcar lead como verificado y status PENDING (esperando aprobacion del SuperAdmin)
            await leadRepository.verifyLead(normalizedEmail);
            //Limpiar codigo de verificacion
            await leadRepository.clearVerificationCode(normalizedEmail);

            const leadVeryfied = await leadRepository.findByEmail(normalizedEmail);

            if(!leadVeryfied) throw BadRequest('cliente no encontrado.');

            // NOTA: NO generamos ni enviamos el Magic Link aqui.
            // El flujo es: Lead verifica -> queda PENDING -> SuperAdmin aprueba -> Lead recibe Magic Link

            try {
                getIO().to('superadmin_global').emit('client:verified', leadVeryfied);
                console.log("Evento client:verified emitido para lead:", leadVeryfied.email);
            } catch (error) {
                console.warn('Error al emitir evento socket client:verified:', error);
            }

            //Notificar al Admin GOSYT que hay un lead nuevo verificado pendiente de revision
            await emailService.notifyNewLeadVerified(
                {
                    company: lead.company,
                    email: lead.email,
                    name: lead.name,
                    codeCountry: lead.codeCountry,
                    phoneNumber: lead.phoneNumber,
                }
            );

            return responseBuilder(
                true,
                'Verificacion exitosa. En breve el equipo de GOSYT revisara tu solicitud y te contactara.'
            );
            
        } catch (error) {
            console.error('Erro al verificar Cliente: ', error);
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
                        email: existingLead?.email,
                        company: existingLead?.company,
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
            destinationEmail,
        } = data;
        try {

            if(!destinationEmail) throw BadRequest("Correo electronico es requerido");
            const normalizedEmail = normalizeEmail(destinationEmail);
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
                destinationEmail: normalizedEmail,
                verificationCode: generatedCode,
            });

            return responseBuilder(
                true,
                'Codigo reenviado correctamente, tienes 15 minutos para verificar tu cuenta.',
                {
                    lead: {
                        company: updatedLead?.company,
                        email: updatedLead?.email,
                        codeCountry: updatedLead?.codeCountry,
                        phoneNumber: updatedLead?.phoneNumber,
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
            return  responseBuilder(
                        true, 
                        'Clientes Cargados', 
                        {
                        lead: leads.map(l => ({
                            id:                    l._id.toString(),
                            company:               l.company,
                            email:                 l.email,
                            name:                  l.name,
                            phoneNumber:           l.phoneNumber,
                            codeCountry:           l.codeCountry,
                            status:                l.status,
                            isRegistered:          l.isRegistered,
                            createdAt:             l.createdAt,
                            rejectionReason:       l.rejectionReason ?? null,
                            correctionComment:     l.correctionComment ?? null,
                            correctionRequired:    Boolean(l.correctionRequired),
                            correctionDocumentUrl: l.correctionDocumentUrl ?? null,
                        }))}
                    );
        } catch (error) {
            console.error('Error al cargar Clientes: ', error);    
            throw error;
        }
    }

    // Aprobar lead: genera el Magic Link y se lo envía al cliente
    async approveLead(email: string, urlFront: string) {
        try {
            const normalizedEmail = normalizeEmail(email);
            const lead = await leadRepository.findByEmail(normalizedEmail);

            if (!lead) throw BadRequest('Lead no encontrado.');
            if (!lead.isVerified) throw BadRequest('Cliente aún no ha verificado su correo.');
            if (lead.status === 'Aprobado') throw BadRequest('Este lead ya fue aprobado anteriormente.');
            if (lead.isRegistered) throw BadRequest('Cliente ya completó su registro.');

            // Generar Magic Link Token y su fecha de expiración
            const invitationToken = generateInvitationToken();
            const expirationTimeToken = generateInvitationExpirationDate();

            // Guardar token + cambiar status a APPROVED
            await leadRepository.approveLead(normalizedEmail, invitationToken, expirationTimeToken);

            // Enviar el Magic Link al correo del cliente
            await emailService.sendInvitationLead({
                destinationEmail: normalizedEmail,
                invitationToken: invitationToken,
                urlInvitation: `${urlFront}/plan-demo?token=${invitationToken}`
            });

            return responseBuilder(true, `Cliente aprobado. Enlace de registro enviado a ${normalizedEmail}.`);

        } catch (error) {
            console.error('Error al aprobar lead: ', error);
            throw error;
        }
    }

    // Rechazar lead con motivo opcional y notificación por correo
    async rejectLead(email: string, reason?: string) {
        try {
            const normalizedEmail = normalizeEmail(email);
            const lead = await leadRepository.findByEmail(normalizedEmail);

            if (!lead) throw BadRequest('Lead no encontrado.');
            if (lead.isRegistered) throw BadRequest('Este Cliente ya completó su registro, no se puede rechazar.');

            const finalReason = reason?.trim() || 'Solicitud rechazada por el equipo GOSYT.';
            await leadRepository.rejectLead(normalizedEmail, finalReason);

            try {
                await emailService.sendLeadRejectedNotification({
                    destinationEmail: normalizedEmail,
                    name: lead.name,
                    company: lead.company,
                    reason: finalReason,
                });
            } catch (emailError) {
                console.warn('No se pudo enviar el correo de rechazo al lead:', emailError);
            }

            return responseBuilder(true, `Lead ${normalizedEmail} rechazado correctamente.`);

        } catch (error) {
            console.error('Error al rechazar Cliente: ', error);
            throw error;
        }
    }

    // Solicitar corrección (subsanación) a un lead manteniendo estado Pendiente
    async requestLeadCorrection(email: string, comment: string, urlFront: string) {
        try {
            const normalizedEmail = normalizeEmail(email);
            const trimmedComment = comment?.trim();

            if (!trimmedComment) {
                throw BadRequest('Debes ingresar un comentario explicando qué debe corregir el cliente.');
            }

            const lead = await leadRepository.findByEmail(normalizedEmail);
            if (!lead) throw BadRequest('Lead no encontrado.');
            if (!lead.isVerified) throw BadRequest('Cliente aún no ha verificado su correo.');
            if (lead.isRegistered) throw BadRequest('Cliente ya completó su registro.');

            const correctionToken = generateInvitationToken();
            const expirationDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 días

            const updatedLead = await leadRepository.saveCorrectionRequest(
                normalizedEmail,
                trimmedComment,
                correctionToken,
                expirationDate
            );

            const cleanFront = urlFront.replace(/\/+$/, '');
            const correctionUrl = `${cleanFront}/corregir-solicitud?token=${correctionToken}`;

            const rawPhone = `${lead.codeCountry || ''}${lead.phoneNumber || ''}`.replace(/\D/g, '');
            const whatsappText = [
                `Hola ${lead.name}, te saludamos del equipo de GOSYT.`,
                `Revisamos tu solicitud de demo para ${lead.company} y necesitamos que corrijas/completes lo siguiente:`,
                `"${trimmedComment}"`,
                `Puedes actualizar tus datos o adjuntar tu documento aquí: ${correctionUrl}`
            ].join('\n\n');
            const whatsappUrl = rawPhone
                ? `https://wa.me/${rawPhone}?text=${encodeURIComponent(whatsappText)}`
                : null;

            let emailSent = true;
            try {
                await emailService.sendLeadCorrectionRequest({
                    destinationEmail: normalizedEmail,
                    name: lead.name,
                    company: lead.company,
                    comment: trimmedComment,
                    correctionUrl,
                });
            } catch (emailError) {
                emailSent = false;
                console.warn('No se pudo enviar el correo de solicitud de corrección:', emailError);
            }

            const message = emailSent
                ? `Solicitud de corrección enviada a ${normalizedEmail}.`
                : `Corrección registrada para ${normalizedEmail} (el correo falló, puedes compartir el enlace por WhatsApp).`;

            return responseBuilder(true, message, {
                lead: {
                    id: updatedLead?._id.toString() ?? lead._id.toString(),
                    email: normalizedEmail,
                    status: 'Pendiente',
                    correctionRequired: true,
                    correctionComment: trimmedComment,
                    correctionUrl,
                    whatsappUrl,
                }
            });
        } catch (error) {
            console.error('Error al solicitar corrección al lead: ', error);
            throw error;
        }
    }

    // Validar token de corrección y devolver datos actuales al lead
    async validateCorrectionToken(token: string) {
        if (!token?.trim()) {
            throw BadRequest('Token de corrección requerido.');
        }

        const lead = await leadRepository.findByCorrectionToken(token.trim());
        if (!lead) {
            throw BadRequest('El enlace de corrección es inválido o ha expirado.');
        }
        if (lead.isRegistered) {
            throw BadRequest('Esta solicitud ya fue completada y registrada.');
        }
        if (lead.status === 'Rechazado') {
            throw BadRequest('Esta solicitud fue rechazada definitivamente.');
        }

        return responseBuilder(true, 'Token de corrección válido.', {
            lead: {
                id: lead._id.toString(),
                company: lead.company,
                email: lead.email,
                name: lead.name,
                phoneNumber: lead.phoneNumber,
                codeCountry: lead.codeCountry,
                status: lead.status,
                correctionComment: lead.correctionComment ?? null,
                correctionDocumentUrl: lead.correctionDocumentUrl ?? null,
            }
        });
    }

    // Recibir datos corregidos y documento opcional del lead
    async submitLeadCorrection(params: {
        token: string;
        name: string;
        company: string;
        codeCountry: string;
        phoneNumber: string;
        fileBuffer?: Buffer;
    }) {
        const token = params.token?.trim();
        if (!token) throw BadRequest('Token de corrección requerido.');

        validateRequiredFields(
            {
                name: params.name,
                company: params.company,
                codeCountry: params.codeCountry,
                phoneNumber: params.phoneNumber,
            },
            ['name', 'company', 'codeCountry', 'phoneNumber']
        );

        const lead = await leadRepository.findByCorrectionToken(token);
        if (!lead) {
            throw BadRequest('El enlace de corrección es inválido o ha expirado.');
        }
        if (lead.isRegistered) {
            throw BadRequest('Esta solicitud ya fue completada.');
        }
        if (lead.status === 'Rechazado') {
            throw BadRequest('Esta solicitud fue rechazada definitivamente.');
        }

        let correctionDocumentUrl: string | undefined;
        let correctionDocumentPublicId: string | undefined;

        if (params.fileBuffer) {
            const uploaded = await uploadBufferToCloudinary(params.fileBuffer, 'gosyt/leads', 'auto');
            correctionDocumentUrl = uploaded.secure_url;
            correctionDocumentPublicId = uploaded.public_id;

            if (lead.correctionDocumentPublicId) {
                try {
                    await deleteImage(lead.correctionDocumentPublicId);
                } catch (cleanupError) {
                    console.warn('No se pudo eliminar el documento previo en Cloudinary:', cleanupError);
                }
            }
        }

        const updatedLead = await leadRepository.applyLeadCorrection(lead._id.toString(), {
            name: params.name.trim(),
            company: params.company.trim(),
            codeCountry: String(params.codeCountry).trim(),
            phoneNumber: String(params.phoneNumber).trim(),
            correctionDocumentUrl,
            correctionDocumentPublicId,
        });

        try {
            getIO().to('superadmin_global').emit('client:verified', {
                id: updatedLead?._id.toString() ?? lead._id.toString(),
                company: updatedLead?.company ?? params.company.trim(),
                email: lead.email,
                name: updatedLead?.name ?? params.name.trim(),
                phoneNumber: updatedLead?.phoneNumber ?? params.phoneNumber,
                codeCountry: updatedLead?.codeCountry ?? params.codeCountry,
                status: 'Pendiente',
                correctionRequired: false,
                correctionComment: updatedLead?.correctionComment ?? lead.correctionComment ?? null,
                correctionDocumentUrl: updatedLead?.correctionDocumentUrl ?? correctionDocumentUrl ?? lead.correctionDocumentUrl ?? null,
            });
        } catch (socketError) {
            console.warn('No se pudo emitir evento socket client:verified tras corrección:', socketError);
        }

        return responseBuilder(
            true,
            'Corrección enviada correctamente. Nuestro equipo revisará tu solicitud nuevamente.',
            {
                lead: {
                    id: updatedLead?._id.toString() ?? lead._id.toString(),
                    company: updatedLead?.company ?? params.company.trim(),
                    email: lead.email,
                    name: updatedLead?.name ?? params.name.trim(),
                    status: 'Pendiente',
                    correctionRequired: false,
                    correctionDocumentUrl: updatedLead?.correctionDocumentUrl ?? null,
                }
            }
        );
    }

    async deletedLead(id: string) {
        try {
            if (!id || !isValidObjectId(id)) throw BadRequest('ID inválido.');

            const existingLead = await leadRepository.findById(id);

            if (!existingLead) throw BadRequest('Lead no encontrado.');

            if (existingLead.isRegistered) throw BadRequest('Cliente ya registrado, no se puede eliminar.');

            if (existingLead.correctionDocumentPublicId) {
                try {
                    await deleteImage(existingLead.correctionDocumentPublicId);
                } catch (cleanupError) {
                    console.warn('No se pudo eliminar documento de lead en Cloudinary:', cleanupError);
                }
            }

            const result = await leadRepository.deletedLead(id);

            if (!result || result.deletedCount === 0) throw BadRequest('No se pudo eliminar el lead.');

            return responseBuilder(
                true,
                'Cliente Eliminado Correctamente'
            )

        } catch (error) {
            console.error('Error al eliminar lead: ', error);
            throw error;
        }
    }

}

export const leadService = new LeadService();