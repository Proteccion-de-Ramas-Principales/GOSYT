import { PlanPg } from "../models/postgreSQL/Plan.pg";

export const seedPlans = async () => {
    // 1.Definimos los planes fijos de Gosyt
    const plans = [
        {
            name: 'demo' as const,
            priceMonthly: 0,
            maxUsers: 5,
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
            priceMonthly: 60,
            maxUsers: 20,
            description: 'Plan Profesional — hasta 20 usuarios',
        },
        {
            name: 'advanced' as const,
            priceMonthly: 110,
            maxUsers: null, // null = usuarios ilimitados
            description: 'Plan Empresarial  — 10-50 usuarios y mas',
        },
    ]

    // 2.Iteramos sobre cada plan
    for (const plan of plans) {
        // 3.Sequilize busca el plan por nombre. si no existe, usa "defaults" para crealo
        await PlanPg.findOrCreate({
            where: { name: plan.name },
            defaults: plan,
        });
    }
    console.log('✅ Planes de suscripción verificados/creados en la BD');
}