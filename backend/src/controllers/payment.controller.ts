import { Request, Response, NextFunction } from "express";
import paymentServicePg from "../services/payment.service";

//Controlador de pagos
class PaymentControllerPg{
    //Crear sesion de checkout => pagos con tarjeta
    async createCheckoutSession(req: Request, res: Response, next: NextFunction){
        try {
              
            const response = await paymentServicePg.createCheckoutSession(req.body);
            res.status(200).json(response);
            
        } catch (error) {
            next(error);
        }
    };
    //Manejar webhook de pagos con stripe para finalizar pagos y actualizar el plan de la empresa.
    async webhook(req: Request, res: Response, _next: NextFunction){

        const rawBody = req.body as Buffer;
        const signature = req.headers['stripe-signature'] as string;

        try {

            await paymentServicePg.handleWebhook({rawBody, signature});
            res.status(200).json({received: true});

        } catch (error) {
            res.status(400).json({error: 'webhook invalido'});
        }
    }

    // Obtener historial de pagos por empresa
    async getHistory(req: Request, res: Response, next: NextFunction) {
        try {
            const companyId = Number((req as any).user.companyId);
            const history = await paymentServicePg.getPaymentHistory(companyId);
            res.status(200).json(history);
        } catch (error) {
            next(error);
        }
    }

    // Obtener todos los planes disponibles
    async getAllPlans(_req: Request, res: Response, next: NextFunction) {
        try {
            // Importación dinámica para evitar ciclos si fuera necesario, 
            // aunque aquí llamaremos directamente al repo para ser directos.
            const planRepositoryPg = require("../repositories/postgreSQL/planRepository.pg").default;
            const plans = await planRepositoryPg.getAllPlans();
            res.status(200).json(plans);
        } catch (error) {
            next(error);
        }
    }
}
export const PaymentControllerpg = new PaymentControllerPg();
export default PaymentControllerpg;