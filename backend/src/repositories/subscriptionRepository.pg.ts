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

    //Actualizar suscripcion (upsert: actualiza si existe, crea si no existe)
    async updateSubscription(companyId: number, data: any){
        const [affectedCount] = await SubscriptionPg.update(data, {
            where: { companyId }
        });

        console.log(`🔄 updateSubscription — companyId: ${companyId}, rows affected: ${affectedCount}`);

        // Si no existía la fila, la creamos
        if (affectedCount === 0) {
            console.log(`⚠️  No existe suscripción para company ${companyId} — creando nueva...`);
            await SubscriptionPg.create({ companyId, ...data });
            console.log(`✅ Suscripción creada para company ${companyId}`);
        }
    }

}

const subscriptionRepositoryPg = new SubscriptionRepositoryPg();
export default subscriptionRepositoryPg;