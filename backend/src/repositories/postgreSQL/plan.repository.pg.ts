import { Transaction } from "sequelize";
import { PlanPg } from "../../models/postgreSQL/Plan.pg";

//Repository para la tabla de planes (PostgreSQL).
class PlanRepositoryPg {
    //Crear plan
    async findOrCreatePlan(
        plan: Partial<PlanPg>,
        transaction?: Transaction
    ): Promise<[PlanPg, boolean]> {
        const planName = plan.name || "demo";
        return await PlanPg.findOrCreate(
            {
                where: {
                    name: planName
                },
                defaults: {
                    name: planName,
                    priceMonthly: 0,
                    maxUsers: 8,
                    description: "Plan demo free por 20 dias"
                },
                transaction
            }
        );
    }
    // Obtener todos los planes
    async getAllPlans() {
        return await PlanPg.findAll();
    }

    // Obtener un plan por ID
    async getPlanById(planId: number) {
        return await PlanPg.findByPk(planId);
    }
}
export const planRepositoryPg = new PlanRepositoryPg();
