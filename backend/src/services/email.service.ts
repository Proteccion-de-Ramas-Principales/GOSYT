
import dns from 'dns';
try {
    dns.setDefaultResultOrder('ipv4first');
} catch (e) {}

import { Resend } from "resend";

export interface ISendMail {
    correoDestino: string;
    asunto: string;
    html: string;
}

export interface ISendVerificationCode {
    correoDestino: string;
    codigo?: string;
}

export interface ILeadData {
    nombre: string;
    correo: string;
    codigoPais: string;
    celular: string;
    empresa: string;
}


class EmailService {

    //Metodo para enviar correo electronico
    async sendMail(
        {
            correoDestino,
            asunto,
            html
        }: ISendMail
    ): Promise<boolean> {

        const email_from = process.env.EMAIL_FROM || 'GOSYT <gosyt-account@gosyt.co>';
        const apiKey = process.env.API_KEY_RESEND;
        if (!apiKey) {
            console.error('❌ Error: API_KEY_RESEND no está definida en las variables de entorno (.env)');
            return false;
        }

        const resend = new Resend(apiKey.trim());

        try {
            const { data, error } = await resend.emails.send({
                from: email_from,
                to: correoDestino,
                subject: asunto,
                html: html,
            });

            if (error) {
                console.error('❌ Error devuelto por Resend:', error);
                return false;
            }

            console.log(`📧 Correo enviado exitosamente a: ${correoDestino} ID: ${data?.id}`);
            return true;

        } catch (error) {
            console.error('❌ Error fatal al conectar con Resend:', error);
            return false;
        }
    }

    async sendVerificationCode(
        {
            correoDestino,
            codigo
        }: ISendVerificationCode
    ): Promise<boolean> {

        console.log("correo destino", correoDestino, codigo)

        const asunto = "Codigo de verificacion - GOSYT";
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
                        <p style="margin: 8px 0;"><strong>Codigo:</strong> ${codigo}</p>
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
                    correoDestino: correoDestino,
                    asunto: asunto,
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
            nombre,
            correo,
            codigoPais,
            celular,
            empresa,
        }: ILeadData
    ): Promise<boolean> {

        const admin_email = process.env.ADMIN_EMAIL || 'felixstiven12@gmail.com';

        const asunto = `Nuevo Lead Verificado - ${nombre}`;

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
                        <p style="margin: 8px 0;"><strong>Nombre:</strong> ${nombre}</p>
                        <p style="margin: 8px 0;"><strong>Correo:</strong> ${correo}</p>
                        <p style="margin: 8px 0;"><strong>Celular:</strong> ${codigoPais} ${celular}</p>
                        <p style="margin: 8px 0;"><strong>Empresa:</strong> ${empresa}</p>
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
                    correoDestino: admin_email,
                    asunto: asunto,
                    html: html
                }
            );

            if (!result) throw new Error('No se pudo enviar notificación de nuevo lead');

            return true;
        } catch (error) {
            console.error('Error al notificar nuevo lead:', error);
            throw error;
        }
    }
}

export const emailService = new EmailService();

