import bcrypt from 'bcryptjs';
import { CompanyPg } from '../models/postgreSQL/Company.pg';
import { UserPg } from '../models/postgreSQL/User.pg';
import { PlanPg } from '../models/postgreSQL/Plan.pg';
import { SubscriptionPg } from '../models/postgreSQL/Subscription.pg';

const ALLOWED_DEMO_SEED_ENVS = new Set(['development', 'dev', 'local']);

export const shouldRunDemoSeed = (nodeEnv: string | undefined = process.env.NODE_ENV): boolean => {
    const normalizedEnv = (nodeEnv || '').trim().toLowerCase();
    return ALLOWED_DEMO_SEED_ENVS.has(normalizedEnv);
};

export const seedDemoData = async () => {
    if (!shouldRunDemoSeed()) {
        return;
    }

    try {
        // 1. Buscar o crear la empresa demo
        const demoCompanyName = "GOSYT Demo Company";
        let [company] = await CompanyPg.findOrCreate({
            where: { companyName: demoCompanyName },
            defaults: {
                companyName: demoCompanyName,
                trialExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días de prueba
                isActive: true
            }
        });

        // 2. Buscar o crear el plan demo
        const [demoPlan] = await PlanPg.findOrCreate({
            where: { name: 'demo' },
            defaults: {
                name: 'demo',
                priceMonthly: 0,
                maxUsers: 28,
                description: "Plan demo gratuito pruebas para superadmins"
            }
        });

        // 3. Buscar o crear la suscripción demo para la empresa
        await SubscriptionPg.findOrCreate({
            where: { companyId: company.id },
            defaults: {
                companyId: company.id,
                planId: demoPlan.id,
                status: "trial",
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            }
        });

        // 4. Crear usuarios por defecto si no existen
        const passwordHash = await bcrypt.hash("Password123", 10);

        // SuperAdmin
        const [, createdSA] = await UserPg.findOrCreate({
            where: { email: "superadmin@gosyt.com" },
            defaults: {
                firstName: "Super",
                firstLastName: "Admin",
                email: "superadmin@gosyt.com",
                passwordHash: passwordHash,
                role: "superadmin",
                companyId: company.id,
                isActive: true, 
                mustChangePassword: false,
                cedula: "12345678"
            }  
        });

        // Dueño (owner)
        await UserPg.findOrCreate({
            where: { email: "owner@gosyt.com" },
            defaults: {
                firstName: "Admin",
                firstLastName: "Demo",
                email: "owner@gosyt.com",
                passwordHash: passwordHash,
                role: "owner",
                companyId: company.id,
                isActive: true,
                mustChangePassword: false,
                cedula: "12345678"
            }
        });

        // Jefe de área (jefe)
        await UserPg.findOrCreate({
            where: { email: "jefe@gosyt.com" },
            defaults: {
                firstName: "Supervisor",
                firstLastName: "Demo",
                email: "jefe@gosyt.com",
                passwordHash: passwordHash,
                role: "jefe",
                companyId: company.id,
                isActive: true,
                mustChangePassword: false,
                cedula: "87654321"
            }
        });

        // Técnico (tecnico)
        await UserPg.findOrCreate({
            where: { email: "tecnico@gosyt.com" },
            defaults: {
                firstName: "Tecnico",
                firstLastName: "Demo",
                email: "tecnico@gosyt.com",
                passwordHash: passwordHash,
                role: "tecnico",
                companyId: company.id,
                isActive: true,
                mustChangePassword: false,
                cedula: "11223344"
            }
        });

        if (createdSA) {
            console.log('✅ Usuario SuperAdmin (superadmin@gosyt.com) creado exitosamente.');
        } else {
            console.log('ℹ️ Usuario SuperAdmin ya existe.');
        }

    } catch (error) {
        console.error('❌ Error al sembrar datos de demostración:', error);
    }
}
