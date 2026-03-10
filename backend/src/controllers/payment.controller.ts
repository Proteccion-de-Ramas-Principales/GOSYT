import { Request, Response, NextFunction } from "express";
import paymentServicePg from "../services/payment.service.postg";

class PaymentControllerPg{

    async createCheckoutSession(req: Request, res: Response, next: NextFunction){
        try {

            const response = await paymentServicePg.createCheckoutSession(req.body);
            res.status(200).json(response);
            
        } catch (error) {
            next(error);
        }
    };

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

}

const PaymentControllerpg = new PaymentControllerPg();
export default PaymentControllerpg;