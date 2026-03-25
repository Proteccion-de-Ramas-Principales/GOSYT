import { PaymentPg } from "../../models/postgreSQL/Payment.pg";
import { PlanPg } from "../../models/postgreSQL/Plan.pg";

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
    
    // Historial de pagos por empresa
    async getHistoryByCompanyId(companyId: number) {
        return await PaymentPg.findAll({
            where: { companyId },
            include: [{ model: PlanPg, attributes: ['name'] }],
            order: [['createdAt', 'DESC']]
        });
    }
}

const paymentRepositoryPg = new PaymentRepositoryPg();
export default paymentRepositoryPg;