import { PlanPg } from "../../models/postgreSQL/Plan.pg";

class PlanRepositoryPg {
    // Obtener todos los planes
    async getAllPlans() {
        return await PlanPg.findAll();
    }

    // Obtener un plan por ID
    async getPlanById(planId: number) {
        return await PlanPg.findByPk(planId);
    }
}

const planRepositoryPg = new PlanRepositoryPg();
export default planRepositoryPg;
