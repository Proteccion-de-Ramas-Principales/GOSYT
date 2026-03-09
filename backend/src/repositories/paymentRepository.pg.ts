import { PaymentPg } from "../models/pg/Payment.pg";

class PaymentRepositoryPg {
    //Crear un pago
    async create(payment: any){
        return await PaymentPg.create(payment);
    }

    // Actualizar pago por stripe session id
    async updateByStripeSessionId(sessionId: string, data: any){
        return await PaymentPg.update( data, {
            where:{stripeSessionId: sessionId}
        });
    }
}

const paymentRepositoryPg = new PaymentRepositoryPg();
export default paymentRepositoryPg;