import { PlanPg } from "../models/postgreSQL/Plan.pg";

export const seedPlans = async () => {
    // 1. Definimos los planes fijos de Gosyt
    const plans = [
        {
            name: 'demo' as const,
            priceMonthly: 0,
            maxUsers: 8,
            description: "Plan demo gratuito por 20 dias"
        },
        {
            name: 'basic' as const,
            priceMonthly: 20,
            maxUsers: 8,
            description: 'Plan Emprendedor — hasta 8 usuarios',
        },
        {
            name: 'intermediate' as const,
            priceMonthly: 49,
            maxUsers: 20,
            description: 'Plan Profesional — hasta 20 usuarios',
        },
        {
            name: 'advanced' as const,
            priceMonthly: 110,
            maxUsers: null, // null = usuarios ilimitados
            description: 'Plan Empresarial  — 10-50 usuarios y mas',
        },
    ];

    // 2. Iteramos sobre cada plan
    for (const plan of plans) {
        // 3. Sequelize busca el plan por nombre. Si no existe, lo crea; si existe y su límite cambió, lo sincroniza.
        const [existingPlan, created] = await PlanPg.findOrCreate({
            where: { name: plan.name },
            defaults: plan,
        });

        if (
            !created &&
            (existingPlan.maxUsers !== plan.maxUsers ||
                Number(existingPlan.priceMonthly) !== plan.priceMonthly ||
                existingPlan.description !== plan.description)
        ) {
            await existingPlan.update({
                maxUsers: plan.maxUsers,
                description: plan.description,
                priceMonthly: plan.priceMonthly,
            });
        }
    }
    console.log('✅ Planes de suscripción verificados/sincronizados en la BD');
};
