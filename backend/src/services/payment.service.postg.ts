
import paymentRepositoryPg from "../repositories/paymentRepository.pg";
import subscriptionRepositoryPg from "../repositories/subscriptionRepository.pg";
import Stripe from "stripe";

interface CreateCheckoutSession  {
    companyId: number;
    planId: number;
    email: string;
    priceId: string;
    amount: number;
    currency: string;
    days: number; // Nueva propiedad para duración dinámica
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
            priceId,
            amount,
            currency,
            days
        } = data;

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            customer_email: email,
            line_items:[{price: priceId, quantity: 1}],
            metadata:{
                companyId: String(companyId), 
                planId: String(planId),
                days: String(days) // Guardar días en metadata
            },
            success_url: `${process.env.FRONTEND_URL}/success`,
            cancel_url: `${process.env.FRONTEND_URL}/cancel`,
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
            const days = Number(session.metadata?.days) || 30; // Por defecto 30 si no viene

            if(!companyId ) throw new Error("No se encontro la metadata");
            await subscriptionRepositoryPg.updateSubscription(
                Number(companyId),
                {
                    status: 'active',
                    expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000 )
                }
            );
        } catch (err: any) {
            console.error(`❌ Error en Webhook: ${err.message}`);
            throw err;
        }
    }
}

const paymentServicePg = new PaymentServicePg();
export default paymentServicePg;