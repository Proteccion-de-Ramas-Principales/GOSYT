import { subscriptionRepositoryPg } from "../repositories/postgreSQL/subscription.repository.pg";
import { NotFound } from "../utils/httpError";

class SubcriptionServicePg{

     //Obtener suscripcion por id de empresa
     async getSubscriptionByCompanyId(companyId: number){

            const subscription = await subscriptionRepositoryPg.getSubscriptionByCompanyId(companyId);
            if(!subscription) throw NotFound("No se encontro la subcripcion");

            const currentDate = new Date();
            const endDate = subscription.expiresAt;

            if(endDate && currentDate > endDate){
                await subscriptionRepositoryPg.updateSubscription(companyId, {status: "expired"});
                subscription.status = "expired";
            }

            return {
                subscription,
                isExpired: subscription.status === "expired",
                isTrial: subscription.status === "trial",
                isActive: subscription.status === "active",
                daysLeft: endDate ? Math.max(0, Math.ceil((endDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24))) : null
            }
     }
}

const subscriptionServicePg = new SubcriptionServicePg();
export default subscriptionServicePg;
