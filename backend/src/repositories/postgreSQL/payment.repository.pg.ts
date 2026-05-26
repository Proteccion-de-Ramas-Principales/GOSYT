import { PaymentPg } from "../../models/postgreSQL/Payment.pg";
import { PlanPg } from "../../models/postgreSQL/Plan.pg";

//Repository para la tabla de pagos (PostgreSQL).
class PaymentRepositoryPg {
    //Crear un pago
    //pendiente type definition para payment
    async create(payment: Partial<PaymentPg>): Promise<PaymentPg> {
        return PaymentPg.create(payment);
    }
    // Actualizar pago por stripe session id
    async updateByStripeSessionId(sessionId: string, data: Partial<PaymentPg>): Promise<[number]> {
        return PaymentPg.update(data, {
            where: { stripeSessionId: sessionId }
        });
    }
    // Historial de pagos por empresa
    async getHistoryByCompanyId(companyId: number): Promise<PaymentPg[]> {
        return PaymentPg.findAll({
            where: { companyId },
            include: [{
                model: PlanPg,
                attributes: ['name']
            }],
            order: [['createdAt', 'DESC']]
        });
    }
}
export const paymentRepositoryPg = new PaymentRepositoryPg();
