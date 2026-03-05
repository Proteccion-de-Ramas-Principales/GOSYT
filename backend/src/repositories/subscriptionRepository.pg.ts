import { SubscriptionPg } from "../models/pg/Subscription.pg";
import { PlanPg } from "../models/pg/Plan.pg";


class SubscriptionRepositoryPg {

    //Obtener suscripcion por id de empresa
    async getSubscriptionByCompanyId(companyId: number){
        return await SubscriptionPg.findOne({
            where: {companyId: companyId},
            include:{
                model: PlanPg,
                attributes: ["id", "name", "priceMonthly", "maxUsers", "description"] 
            }
        });
    }

    //Actualizar suscripcion
    async updateSubscription(companyId: number, data: any){
        return await SubscriptionPg.update(data, {
            where: {companyId: companyId}
        });
    }

}

const subscriptionRepositoryPg = new SubscriptionRepositoryPg();
export default subscriptionRepositoryPg;