
import paymentRepositoryPg from "../repositories/postgreSQL/paymentRepository.pg";
import subscriptionRepositoryPg from "../repositories/postgreSQL/subscriptionRepository.pg";
import Stripe from "stripe";

interface CreateCheckoutSession  {
    companyId: number;
    planId: number;
    planName: string; // Añadido para mostrar en Stripe
    email: string;
    priceId?: string; // Ahora es opcional
    amount: number;
    currency: string;
    days: number;
}

interface Webhook {
    rawBody: Buffer;
    signature: string;
}


const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

class PaymentServicePg{
    // Crear checkout session
    async createCheckoutSession(data: CreateCheckoutSession ){
        
        const {
            companyId,
            planId,
            email,
            planName,
            amount,
            currency,
            days
        } = data;

        console.log("💳 Datos recibidos para Checkout:", { companyId, planId, planName, amount, currency, days });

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

        await paymentRepositoryPg.create({
            companyId,
            planId,
            stripeSessionId: session.id,
            amount,
            currency,
            status: 'pending',
        });

        if(!session.url) throw new Error(" No se pudo crear la Url de pago");

        return {url:session.url}


    }
    // handle stripe webhook
    async handleWebhook(data: Webhook){

        const { rawBody, signature } = data;

        try {
            const event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET!);
            console.log(`🔔 Webhook recibido: ${event.type}`);
        
            if(event.type !== 'checkout.session.completed') return;
            
            const session = event.data.object as Stripe.Checkout.Session
            if(!session.id) throw new Error("No se encontro la session");
        
            await paymentRepositoryPg.updateByStripeSessionId(session.id, {
                status: 'completed',
                paidAt: new Date()
            });

            const companyId = session.metadata?.companyId;
            const planId = session.metadata?.planId;
            const days = Number(session.metadata?.days) || 30; // Por defecto 30 si no viene
            if(!companyId ) throw new Error("No se encontro la metadata");
            
             const sub = await subscriptionRepositoryPg.updateSubscription(
                Number(companyId),
                {   
                    planId: Number(planId),
                    status: 'active',
                    expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000 )
                }
            );
            console.log("subcripcion actualizado", sub );
        } catch (err: any) {
            console.error(`❌ Error en Webhook: ${err.message}`);
            throw err;
        }
    }

    // Obtener historial de pagos
    async getPaymentHistory(companyId: number) {
        return await paymentRepositoryPg.getHistoryByCompanyId(companyId);
    }
}

const paymentServicePg = new PaymentServicePg();
export default paymentServicePg;