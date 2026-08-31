
import dns from 'dns';
try {
    dns.setDefaultResultOrder('ipv4first');
} catch (e) {}
//import { Resend } from "resend";



export interface ISendMail {
    destinationEmail?: string;
    subject?: string;
    html?: string;
}

interface INotifyAdminLeadVerified{
    company?: string;
    name?: string;
    email?: string;
    codeCountry?: string | number;
    phoneNumber?: string | number;
}

export interface ISendVerificationCode {
    destinationEmail?: string;
    verificationCode?: string;
    urlFront?: string;
}

export interface InvitationData{
    destinationEmail: string,
    invitationToken: string,
    urlInvitation: string,
}


class EmailService {

    //Metodo para enviar correo electronico
    async sendMail(
        {
            destinationEmail,
            subject,
            html
        }: ISendMail
    ): Promise<boolean> {

        const email_from = process.env.EMAIL_FROM || 'GOSYT <gosyt-account@gosyt.co>';
        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
            console.error('❌ Error: RESEND_API_KEY no está definida en las variables de entorno (.env)'); 
            return false;
        }

        //const resend = new Resend(apiKey.trim());

        try {
            const res = await fetch("https://api.resend.com/emails", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey.trim()}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    from: email_from,
                    to: destinationEmail,
                    subject: subject,
                    html: html
                })
            });
            const respondeData = await res.json();

            if (!res.ok) {
                console.error('❌ Error devuelto por Resend:', respondeData.error || respondeData);
                return false;
            }

            console.log(`📧 Correo enviado exitosamente a: ${destinationEmail} ID: ${respondeData?.id}`);
            return true;
 
        } catch (error) {
            console.error('❌ Error fatal al conectar con Resend:', error);
            return false;
        }
    }

    async sendVerificationCode(
        {
            destinationEmail,
            verificationCode
        }: ISendVerificationCode
    ): Promise<boolean> {

        console.log("correo destino", destinationEmail, verificationCode)

        const subject = "Codigo de verificacion - GOSYT";
        const html = `  
            <div style="
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background: #f9f9f9;
                border: 1px solid #ddd;
                border-radius: 8px;
            ">
                <div style="
                    background: #2c3e50;
                    color: #fff;
                    padding: 15px;
                    border-radius: 6px;
                    text-align: center;
                    margin-bottom: 20px;
                ">
                    <h1 style="margin:0; font-size: 24px;">
                        🎉 Codigo de verificacion - GOSYT
                    </h1>
            </div>

            <div style="background: #fff; padding: 20px; border-radius: 8px;">
                    <p style="font-size: 16px; color: #333;">
                        Ingresa el siguiente codigo en la plataforma para veirificar tu cuenta:
                    </p>
                    
                    <div style="margin: 20px 0; padding: 15px; background: #ecf0f1;">
                        <p style="margin: 8px 0;"><strong>Codigo:</strong> ${verificationCode}</p>
                    </div>
                    
                    <p style="font-size: 16px; color: #333;">
                        Este codigo es solo para fines de verificacion, no compartas este codigo con nadie, se expirara en 15 minutos.
                    </p>
                    
                    <div style="
                    margin-top: 20px;
                    text-align: center;
                    font-size: 12px;
                    color: #95a5a6;
                ">
                    <p>© ${new Date().getFullYear()} GOSYT. Todos los derechos reservados.</p>
                </div>
                </div>
            `;
        try {

            const result = await this.sendMail(
                {
                    destinationEmail: destinationEmail,
                    subject: subject,
                    html: html,
                }
            );
            console.log("resultado", result);

            if (!result) throw new Error('No se pudo enviar correo de verificacion');

            return true;
        } catch (error) {
            console.error('Error al enviar correo de verificacion: ', error);
            throw error;
        }

    }

    //Notificar al adminitrador de un nuevo lead verificado
    async notifyNewLeadVerified(
        {
            company,
            name,
            email,
            codeCountry,
            phoneNumber,
        }: INotifyAdminLeadVerified
    ): Promise<boolean> {

        const admin_email = process.env.ADMIN_EMAIL || 'felixstiven12@gmail.com';

        const subject = `Nuevo Lead Verificado - ${company}`;

        const html = `
            <div style="
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background: #f9f9f9;
                border: 1px solid #ddd;
                border-radius: 8px;
            ">
                <div style="
                    background: #2c3e50;
                    color: #fff;
                    padding: 15px;
                    border-radius: 6px;
                    text-align: center;
                    margin-bottom: 20px;
                ">
                    <h1 style="margin:0; font-size: 24px;">
                        🎉 Nuevo Lead Verificado en GOSYT
                    </h1>
                </div>
                
                <div style="background: #fff; padding: 20px; border-radius: 8px;">
                    <p style="font-size: 16px; color: #333;">
                        El siguiente lead ha completado exitosamente su verificación:
                    </p>
                    
                    <div style="margin: 20px 0; padding: 15px; background: #ecf0f1;">
                        <p style="margin: 8px 0;"><strong>Nombre:</strong> ${name}</p>
                        <p style="margin: 8px 0;"><strong>Correo:</strong> ${email}</p>
                        <p style="margin: 8px 0;"><strong>Celular:</strong> ${codeCountry} ${phoneNumber}</p>
                        <p style="margin: 8px 0;"><strong>Empresa:</strong> ${company}</p>
                    </div>
                    
                    <p style="font-size: 16px; color: #333;">
                        Puedes contactarlo para ofrecerle nuestros servicios
                    </p>
                    
                    <div style="margin-top: 20px; text-align: center;">
                        <a href="${process.env.FRONTEND_URL}" style="
                            background: #2980b9;
                            color: #fff;
                            padding: 12px 25px;
                            text-decoration: none;
                            border-radius: 5px;
                            font-weight: bold;
                            font-size: 16px;
                        ">
                            Ver todos los leads
                        </a>
                    </div>
                </div>
                
                <div style="
                    margin-top: 20px;
                    text-align: center;
                    font-size: 12px;
                    color: #95a5a6;
                ">
                    <p>© ${new Date().getFullYear()} GOSYT. Todos los derechos reservados.</p>
                </div>
            </div>
        `;

        try {
            const result = await this.sendMail(
                {
                    destinationEmail: admin_email,
                    subject: subject,
                    html: html
                }
            );
            console.log("result", result)

            if (!result) throw new Error('No se pudo enviar notificación de nuevo lead');

            return true;
        } catch (error) {
            console.error('Error al notificar nuevo lead:', error);
            throw error;
        }
    }

    async sendInvitationLead(
        {
            destinationEmail,
            invitationToken,
            urlInvitation
        }: InvitationData
    ): Promise<boolean> {

        const subject = "Invitacion a Probar plan Demo - GOSYT";
        const html = `  
            <div style="
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background: #f9f9f9;
                border: 1px solid #ddd;
                border-radius: 8px;
            ">
                <div style="
                    background: #2c3e50;
                    color: #fff;
                    padding: 15px;
                    border-radius: 6px;
                    text-align: center;
                    margin-bottom: 20px;
                ">
                    <h1 style="margin:0; font-size: 24px;">
                        🎉 Invitacion a probar Plan Demo-GOSYT
                    </h1>
            </div>

            <div style="background: #fff; padding: 20px; border-radius: 8px;">
                    <p style="font-size: 16px; color: #333;">
                        Ingresa al siguiente enlace para probar GOSYT:
                    </p>
                    
                    <div style="margin: 20px 0; padding: 15px; background: #ecf0f1;">
                        <p style="margin: 8px 0;"><strong>Token:</strong> ${invitationToken}</p>
                        <p style="margin: 8px 0;"><strong>Enlace:</strong> ${urlInvitation}</p>
                    </div>
                    
                    <p style="font-size: 16px; color: #333;">
                        Este token es solo para fines de demostracion, no compartas este token con nadie, se expirara en 60 minutos.
                    </p>
                    
                    <div style="
                    margin-top: 20px;
                    text-align: center;
                    font-size: 12px;
                    color: #95a5a6;
                ">
                    <p>© ${new Date().getFullYear()} GOSYT. Todos los derechos reservados.</p>
                </div>
                </div> `;

        try {
            const result = await this.sendMail(
                {
                    destinationEmail: destinationEmail,
                    subject: subject,
                    html: html,
                }
            );
            console.log("resultado", result);
            if (!result) throw new Error('No se pudo enviar correo de invitacion');
            return true;
        } catch (error) {
            console.error('Error al enviar correo de invitacion: ', error);
            throw error;
        }
    }

    //Envia notificacion de nuevo ticket creado
    async notifyNewTicket(
        {
            ticket_id,
            cliente,
            descripcion,
            estado,
            priority
        }: {
            ticket_id: number;
            cliente: string;
            descripcion: string;
            estado: string;
            priority: string;
        }
    ): Promise<boolean> {
        const admin_email = process.env.ADMIN_EMAIL || 'felixstiven12@gmail.com';
        const subject = `Nuevo Ticket de Soporte - Ticket #${ticket_id}`;

        const html = `
            <div style="
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background: #f9f9f9;
                border: 1px solid #ddd;
                border-radius: 8px;
            ">
                <div style="
                    background: #2c3e50;
                    color: #fff;
                    padding: 15px;
                    border-radius: 6px;
                    text-align: center;
                    margin-bottom: 20px;
                ">
                    <h1 style="margin:0; font-size: 24px;">
                        🎫 Nuevo Ticket de Soporte Creado
                    </h1>
                </div>
                
                <div style="background: #fff; padding: 20px; border-radius: 8px;">
                    <p style="font-size: 16px; color: #333;">
                        El siguiente ticket de soporte ha sido creado:
                    </p>
                    
                    <div style="margin: 20px 0; padding: 15px; background: #ecf0f1;">
                        <p style="margin: 8px 0;"><strong>ID del Ticket:</strong> ${ticket_id}</p>
                        <p style="margin: 8px 0;"><strong>Cliente:</strong> ${cliente}</p>
                        <p style="margin: 8px 0;"><strong>Estado:</strong> ${estado}</p>
                        <p style="margin: 8px 0;"><strong>Prioridad:</strong> ${priority}</p>
                        <p style="margin: 8px 0;"><strong>Descripción:</strong></p>
                        <p style="margin: 8px 0;">${descripcion}</p>
                    </div>
                    
                    <p style="font-size: 16px; color: #333;">
                        Por favor, revisa el ticket y brinda soporte al cliente.
                    </p>
                    
                    <div style="margin-top: 20px; text-align: center;">
                        <a href="${process.env.FRONTEND_URL}/soporte" style="
                            background: #2980b9;
                            color: #fff;
                            padding: 12px 25px;
                            text-decoration: none;
                            border-radius: 5px;
                            font-weight: bold;
                            font-size: 16px;
                        ">
                            Ver Ticket
                        </a>
                    </div>
                </div>
                
                <div style="
                    margin-top: 20px;
                    text-align: center;
                    font-size: 12px;
                    color: #95a5a6;
                ">
                    <p>© ${new Date().getFullYear()} GOSYT. Todos los derechos reservados.</p>
                </div>
            </div>
        `;

        try {
            const result = await this.sendMail({
                destinationEmail: admin_email,
                subject: subject,
                html: html
            });

            if (!result) throw new Error('No se pudo enviar notificación de nuevo ticket');

            return true;
        } catch (error) {
            console.error('Error al notificar nuevo ticket:', error);
            throw error;
        }
    }

    //Envia notificacion de actualizacion de ticket
    async notifyTicketUpdated(
        {
            ticket_id,
            cliente,
            estado_anterior,
            estado_nuevo,
            cambios,
            responsable
        }: {
            ticket_id: number;
            cliente: string;
            estado_anterior: string;
            estado_nuevo: string;
            cambios: string;
            responsable: string;
        }
    ): Promise<boolean> {
        const admin_email = process.env.ADMIN_EMAIL || 'felixstiven12@gmail.com';
        const subject = `Ticket #${ticket_id} Actualizado - ${estado_nuevo}`;

        const html = `
            <div style="
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background: #f9f9f9;
                border: 1px solid #ddd;
                border-radius: 8px;
            ">
                <div style="
                    background: #2c3e50;
                    color: #fff;
                    padding: 15px;
                    border-radius: 6px;
                    text-align: center;
                    margin-bottom: 20px;
                ">
                    <h1 style="margin:0; font-size: 24px;">
                        🎫 Ticket #${ticket_id} Actualizado
                    </h1>
                </div>
                
                <div style="background: #fff; padding: 20px; border-radius: 8px;">
                    <p style="font-size: 16px; color: #333;">
                        El siguiente ticket de soporte ha sido actualizado:
                    </p>
                    
                    <div style="margin: 20px 0; padding: 15px; background: #ecf0f1;">
                        <p style="margin: 8px 0;"><strong>ID del Ticket:</strong> ${ticket_id}</p>
                        <p style="margin: 8px 0;"><strong>Cliente:</strong> ${cliente}</p>
                        <p style="margin: 8px 0;"><strong>Estado Anterior:</strong> ${estado_anterior}</p>
                        <p style="margin: 8px 0;"><strong>Estado Nuevo:</strong> ${estado_nuevo}</p>
                        <p style="margin: 8px 0;"><strong>Responsable:</strong> ${responsable}</p>
                        <p style="margin: 8px 0;"><strong>Cambios Realizados:</strong></p>
                        <p style="margin: 8px 0;">${cambios}</p>
                    </div>
                    
                    <p style="font-size: 16px; color: #333;">
                        Por favor, revisa las actualizaciones del ticket.
                    </p>
                    
                    <div style="margin-top: 20px; text-align: center;">
                        <a href="${process.env.FRONTEND_URL}/soporte" style="
                            background: #2980b9;
                            color: #fff;
                            padding: 12px 25px;
                            text-decoration: none;
                            border-radius: 5px;
                            font-weight: bold;
                            font-size: 16px;
                        ">
                            Ver Ticket
                        </a>
                    </div>
                </div>
                
                <div style="
                    margin-top: 20px;
                    text-align: center;
                    font-size: 12px;
                    color: #95a5a6;
                ">
                    <p>© ${new Date().getFullYear()} GOSYT. Todos los derechos reservados.</p>
                </div>
            </div>
        `;

        try {
            const result = await this.sendMail({
                destinationEmail: admin_email,
                subject: subject,
                html: html
            });
            if (!result) throw new Error('No se pudo enviar notificación de ticket actualizado');
            return true;
        } catch (error) {
            console.error('Error al notificar ticket actualizado:', error);
            throw error;
        }
    }

    //Envia notificacion de cierre de ticket
    async notifyTicketClosed(
        {
            ticket_id,
            cliente,
            razon,
            responsable
        }: {
            ticket_id: number;
            cliente: string;
            razon: string;
            responsable: string;
        }
    ): Promise<boolean> {
        const admin_email = process.env.ADMIN_EMAIL || 'felixstiven12@gmail.com';
        const subject = `Ticket #${ticket_id} Cerrado`;

        const html = `
            <div style="
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background: #f9f9f9;
                border: 1px solid #ddd;
                border-radius: 8px;
            ">
                <div style="
                    background: #2c3e50;
                    color: #fff;
                    padding: 15px;
                    border-radius: 6px;
                    text-align: center;
                    margin-bottom: 20px;
                ">
                    <h1 style="margin:0; font-size: 24px;">
                        🎫 Ticket #${ticket_id} Cerrado
                    </h1>
                </div>
                
                <div style="background: #fff; padding: 20px; border-radius: 8px;">
                    <p style="font-size: 16px; color: #333;">
                        El siguiente ticket de soporte ha sido cerrado:
                    </p>
                    
                    <div style="margin: 20px 0; padding: 15px; background: #ecf0f1;">
                        <p style="margin: 8px 0;"><strong>ID del Ticket:</strong> ${ticket_id}</p>
                        <p style="margin: 8px 0;"><strong>Cliente:</strong> ${cliente}</p>
                        <p style="margin: 8px 0;"><strong>Responsable:</strong> ${responsable}</p>
                        <p style="margin: 8px 0;"><strong>Razón del Cierre:</strong></p>
                        <p style="margin: 8px 0;">${razon}</p>
                    </div>
                    
                    <p style="font-size: 16px; color: #333;">
                        Si tienes alguna pregunta, por favor contacta a soporte.
                    </p>
                    
                    <div style="margin-top: 20px; text-align: center;">
                        <a href="${process.env.FRONTEND_URL}/soporte" style="
                            background: #2980b9;
                            color: #fff;
                            padding: 12px 25px;
                            text-decoration: none;
                            border-radius: 5px;
                            font-weight: bold;
                            font-size: 16px;
                        ">
                            Ver Soporte
                        </a>
                    </div>
                </div>
                
                <div style="
                    margin-top: 20px;
                    text-align: center;
                    font-size: 12px;
                    color: #95a5a6;
                ">
                    <p>© ${new Date().getFullYear()} GOSYT. Todos los derechos reservados.</p>
                </div>
            </div>
        `;

        try {
            const result = await this.sendMail({
                destinationEmail: admin_email,
                subject: subject,
                html: html
            });
            if (!result) throw new Error('No se pudo enviar notificación de ticket cerrado');
            return true;
        } catch (error) {
            console.error('Error al notificar ticket cerrado:', error);
            throw error;
        }
    }

}            

export const emailService = new EmailService();


