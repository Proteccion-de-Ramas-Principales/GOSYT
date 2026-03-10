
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
            currency
        } = data;

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            customer_email: email,
            line_items:[{price: priceId, quantity: 1}],
            metadata:{companyId: String(companyId), planId: String(planId)},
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

        const event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET!);
    
        if(event.type !== 'checkout.session.completed') return;
        
        const session = event.data.object as Stripe.Checkout.Session

        await paymentRepositoryPg.updateByStripeSessionId(event.data.object.id, {
            status: 'completed',
            paidAt: new Date()
        });

        await subscriptionRepositoryPg.updateSubscription(
            Number(session.metadata!.companyId),
            {
                status: 'active',
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000 )
            }
        );
    }
}

const paymentServicePg = new PaymentServicePg();
export default paymentServicePg;