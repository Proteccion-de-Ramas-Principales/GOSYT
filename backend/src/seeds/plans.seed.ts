import { PlanPg } from "../models/postgreSQL/Plan.pg";

export const seedPlans = async() => {
    // 1.Definimos los planes fijos de Gosyt
    const plans = [
        {
            name: 'demo' as const,
            priceMonthly: 0,
            maxUsers: 8,
            description: "Plan demo gratuito por 20 dias"        
        },
        {
            name: 'basic' as const,
            priceMonthly: 25,
            maxUsers: 10,
            description: 'Plan Básico — hasta 10 usuarios',
        },
        {
            name: 'pro' as const,
            priceMonthly: 60,
            maxUsers: 50,
            description: 'Plan Pro — hasta 50 usuarios',
        },
        {
            name: 'enterprise' as const,
            priceMonthly: 120,
            maxUsers: null, // null = usuarios ilimitados
            description: 'Plan Enterprise — usuarios ilimitados',
        },
    ]

    // 2.Iteramos sobre cada plan
    for(const plan of plans) {
        // 3.Sequilize busca el plan por nombre. si no existe, usa "defaults" para crealo
        await PlanPg.findOrCreate({
            where:{name: plan.name},
            defaults: plan,
        });
    }
    console.log('✅ Planes de suscripción verificados/creados en la BD');
}