
import nodemailer from "nodemailer";

export interface ISendMail{
    correoDestino: string;
    asunto: string;
    html: string;
}

export interface ISendVerificationCode {
    correoDestino: string;
    codigo?: string;
} 

export interface ILeadData{
    nombre: string;
    correo: string;
    codigoPais: string;
    celular: string;
    empresa: string;
}


class EmailService{
    private transporter;

    constructor(){
        //Configuracion del transportador de Nodemailer
        const mailConfig: any = {
            host: process.env.SMTP_HOST ? process.env.SMTP_HOST.trim() : 'smtp.ethereal.email',
            port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT.trim()) : 587,
            secure: process.env.SMTP_PORT ? (Number(process.env.SMTP_PORT.trim()) === 465 || (process.env.SMTP_SECURE ? process.env.SMTP_SECURE.trim() === 'true' : false)) : false, 
            auth: {
                user: process.env.SMTP_USER ? process.env.SMTP_USER.trim() : '',
                pass: process.env.SMTP_PASS ? process.env.SMTP_PASS.trim() : '',
            },
            family: 4, // Fuerza estricta a IPv4
        };
        this.transporter = nodemailer.createTransport(mailConfig);
    }

    //Metodo para enviar correo electronico
    async sendMail(
        {
            correoDestino, 
            asunto,  
            html
        } : ISendMail
    ): Promise<boolean> {
        const mailOptions = {
            from: `"GOSYT" <${process.env.SMTP_USER}>`,
            to: correoDestino,
            subject: `${asunto}`,
            html: html
        }
        try {
            await this.transporter.sendMail(mailOptions);
            console.log('Correo enviado exitosamente a: ', correoDestino);
            return true

        } catch (error) {
            console.error('❌ Error fatal en Nodemailer:', error);
            return false;
        }
    }

   async sendVerificationCode(
        {
            correoDestino, 
            codigo
        }: ISendVerificationCode
    ): Promise<boolean>{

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
                    correoDestino,
                    asunto,
                    html,
                }
            );
            console.log("resultado", result);

            if(!result) throw new Error('No se pudo enviar correo de verificacion');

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
                    correoDestino: process.env.ADMIN_EMAIL || '',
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

