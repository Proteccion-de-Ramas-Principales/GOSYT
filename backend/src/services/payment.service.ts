
import { paymentRepositoryPg } from "../repositories/postgreSQL/payment.repository.pg";
import { subscriptionRepositoryPg } from "../repositories/postgreSQL/subscription.repository.pg";
import Stripe from "stripe";
import { responseBuilder } from "../utils/responseBuilder";
import { BadRequest } from "../utils/httpError";
import { planRepositoryPg } from "../repositories/postgreSQL/plan.repository.pg";


// Instanciamos Stripe con la secret key de stripe.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Interface para crear el objecto de la session de pago.
export interface ICreateCheckoutSession {
    companyId: number;
    planId: number;
    email: string;
    planName: string;
    amount: number;
    currency: 'usd' | 'cop';
    days: number;
}

// Interface para manejar el webhook de stripe
interface Webhook {
    rawBody: Buffer;
    signature: string;
}

interface ISubcription {
    companyId: number;
    planId: number;
    status: 'trial' | 'active' | 'expired' | 'canceled';
    days: number;
}

const responsesBuilder = (message: string, data: any) => {
    return responseBuilder(
        message,
        null, // user
        null, // accessToken
        null, // refreshToken
        null, // company
        null, // subscription
        null, // workOrder
        data  // data
    );
}

// Clase servicio para pagos.
class PaymentServicePg {
    // Crear checkout session
    async createCheckoutSession(data: ICreateCheckoutSession) {

        const {
            companyId,
            planId,
            email,
            planName,
            amount,
            currency,
            days
        } = data;

        //console.log("💳 Datos recibidos para Checkout:", { companyId, planId, planName, amount, currency, days });

        try {
            // Se crea la sesion de pagos con Stripe.
            const session = await stripe.checkout.sessions.create({
                payment_method_types: ['card'],
                mode: 'payment',
                customer_email: email,
                line_items: [{
                    price_data: {
                        currency: currency.toLowerCase(),
                        product_data: {
                            name: `GOSYT - Plan ${planName.toUpperCase()}`,
                            description: `Suscripción por ${days} días`,
                        },
                        unit_amount: Math.round(amount * 100), // Stripe usa centavos
                    },
                    quantity: 1,
                }],
                metadata: {
                    companyId: String(companyId),
                    planId: String(planId),
                    days: String(days)
                },
                success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/success`,
                cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/cancel`,
            });

            // Se crea el registro en la tabla de pagos.
            await paymentRepositoryPg.create({
                companyId,
                planId,
                stripeSessionId: session.id,
                amount,
                currency,
                status: 'pending',
            });
            // Si no se pudo crear la url de pago, lanzamos un error.
            if (!session.url) throw BadRequest(" No se pudo crear la Url de pago");

            return responsesBuilder(
                "Checkout session creada exitosamente",
                {url: session.url}
            );

        } catch (error: any) {
            console.error("Error al crear checkout session", error.message)
            throw error;
        }
    }
    // handle stripe webhook
    async handleWebhook(data: Webhook) {

        const { rawBody, signature } = data;

        try {
            // Verficamos que el webhook sea de stripe.
            const event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET!);
            //console.log(`🔔 Webhook recibido: ${event.type}`);

            // Verficamos que el evento sea de checkout session completed. (Cuando el pago se completa exitosamente).
            if (event.type !== 'checkout.session.completed') return;

            // Obtenemos la session de pago.
            const session = event.data.object as Stripe.Checkout.Session
            if (!session.id) throw new Error("No se encontro la session");

            // Actualizamos el pago a completado y la fecha de pago.
            await paymentRepositoryPg.updateByStripeSessionId(session.id, {
                status: 'completed',
                paidAt: new Date()
            });

            // Obtenemos la metadata de la session de pago para actualizar la subscripcion.
            const companyId = Number(session.metadata?.companyId);
            const planId = Number(session.metadata?.planId);
            const days = Number(session.metadata?.days) || 30; // Por defecto 30 si no viene.

            if (!companyId || !planId || !days) throw BadRequest("No se encontro la metadata");


            // Actualizamos la suscripcion
            await this.updateOrCreateSubscription({
                companyId,
                planId,
                days,
                status: 'active'
            })

            return responsesBuilder(
                "Pago procesado correctamente",
                {
                    status: 'success',
                    companyId,
                    planId,
                    days,
                    paidAt: new Date().toISOString()
                }
            );

        } catch (err: any) {
            console.error(`❌ Error en Webhook: ${err.message}`);
            throw err;
        }
    }

    // Obtener historial de pagos
    async getPaymentHistory(companyId: number) {
        return await paymentRepositoryPg.getHistoryByCompanyId(companyId);
    }

    async getAllPlans() {
        const plans = await planRepositoryPg.getAllPlans();
        return plans;
    }

    //Metodos privados
    // Actualizamos la suscripcion con el nuevo plan y la fecha de expiracion.
    private async updateOrCreateSubscription(sub: ISubcription) {
        const [affectedCount] = await subscriptionRepositoryPg.updateSubscription(
            Number(sub.companyId),
            {
                planId: sub.planId,
                status: sub.status,
                expiresAt: new Date(Date.now() + sub.days * 24 * 60 * 60 * 1000),
            }
        );
        // Si no se actualiza ninguna fila, es porque no existe, entoces se crea una nueva suscripcion.
        if (affectedCount === 0) {
            await subscriptionRepositoryPg.create({
                companyId: sub.companyId,
                planId: sub.planId,
                status: sub.status,
                expiresAt: new Date(Date.now() + sub.days * 24 * 60 * 60 * 1000)
            });
        }
    }
}

export const paymentServicePg = new PaymentServicePg();
export default paymentServicePg;
