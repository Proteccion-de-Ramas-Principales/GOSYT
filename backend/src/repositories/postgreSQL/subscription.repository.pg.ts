import { SubscriptionPg } from "../../models/postgreSQL/Subscription.pg";
import { PlanPg } from "../../models/postgreSQL/Plan.pg";
import { Transaction } from "sequelize";

//Repository para la tabla de suscripciones (PostgreSQL).
class SubscriptionRepositoryPg {
    //Crear suscripcion
    async create(
        subscription: Partial<SubscriptionPg>,  
        transaction?: Transaction
    ):Promise<SubscriptionPg>{
        return await SubscriptionPg.create(
            { 
                subscription
            }, 
            { 
                transaction
            }
        );
    }
 
    //Obtener suscripcion por id de empresa
    async getSubscriptionByCompanyId(companyId: number){
        return await SubscriptionPg.findOne({
            where: {companyId},
            include:{
                model: PlanPg,
                attributes: ["id", "name", "priceMonthly", "maxUsers", "description"] 
            }
        });
    }
    //Actualizar suscripcion (upsert: actualiza si existe, crea si no existe)
    async updateSubscription(companyId: number, data: Partial<SubscriptionPg>){
        return  SubscriptionPg.update(data, {
            where: { companyId }
        });
    }
}
export const subscriptionRepositoryPg = new SubscriptionRepositoryPg();

