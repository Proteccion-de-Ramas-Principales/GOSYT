import bcrypt from 'bcryptjs';
import { CompanyPg } from '../models/postgreSQL/Company.pg';
import { UserPg } from '../models/postgreSQL/User.pg';
import { PlanPg } from '../models/postgreSQL/Plan.pg';
import { SubscriptionPg } from '../models/postgreSQL/Subscription.pg';

export const seedDemoData = async () => {
    try {
        // 1. Verificar si ya existe la empresa demo
        const demoCompanyName = "GOSYT Demo Company";
        const companyExists = await CompanyPg.findOne({
            where: { companyName: demoCompanyName }
        });

        if (companyExists) {
            console.log('ℹ️ Empresa demo ya existe en la base de datos. Saltando semilla de demostración.');
            return;
        }

        console.log('🌱 Sembrando datos de demostración en PostgreSQL...');

        // 2. Crear la empresa
        const company = await CompanyPg.create({
            companyName: demoCompanyName,
            trialExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días de prueba
            isActive: true
        });

        // 3. Buscar o crear el plan demo
        const [demoPlan] = await PlanPg.findOrCreate({
            where: { name: 'demo' },
            defaults: {
                name: 'demo',
                priceMonthly: 0,
                maxUsers: 8,
                description: "Plan demo gratuito por 20 dias"
            }
        });

        // 4. Crear la suscripción demo para la empresa
        await SubscriptionPg.create({
            companyId: company.id,
            planId: demoPlan.id,
            status: "trial",
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        });

        // 5. Crear usuarios por defecto (dueño, jefe y técnico)
        const passwordHash = await bcrypt.hash("Password123", 10);

        // Dueño (owner)
        await UserPg.create({
            firstName: "Admin",
            firstLastName: "Demo",
            email: "owner@gosyt.com",
            passwordHash: passwordHash,
            role: "owner",
            companyId: company.id,
            isActive: true,
            mustChangePassword: false,
            cedula: "12345678"
        });

        // Jefe de área (jefe)
        await UserPg.create({
            firstName: "Supervisor",
            firstLastName: "Demo",
            email: "jefe@gosyt.com",
            passwordHash: passwordHash,
            role: "jefe",
            companyId: company.id,
            isActive: true,
            mustChangePassword: false,
            cedula: "87654321"
        });

        // Técnico (tecnico)
        await UserPg.create({
            firstName: "Tecnico",
            firstLastName: "Demo",
            email: "tecnico@gosyt.com",
            passwordHash: passwordHash,
            role: "tecnico",
            companyId: company.id,
            isActive: true,
            mustChangePassword: false,
            cedula: "11223344"
        });

        console.log('✅ Datos de demostración creados exitosamente:');
        console.log('   🏢 Empresa: GOSYT Demo Company');
        console.log('   🔑 Dueño: owner@gosyt.com / Password123');
        console.log('   🔑 Jefe: jefe@gosyt.com / Password123');
        console.log('   🔑 Técnico: tecnico@gosyt.com / Password123');

    } catch (error) {
        console.error('❌ Error al sembrar datos de demostración:', error);
    }
}
