import { UserPg } from "../models/postgreSQL/User.pg";
import { CompanyPg } from "../models/postgreSQL/Company.pg";
import { PlanPg } from "../models/postgreSQL/Plan.pg";
import { SubscriptionPg } from "../models/postgreSQL/Subscription.pg";
import { connectPostgres } from "../config/dbPostgres";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

async function run() {
    const systemCompanyName = "GOSYT";
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL;
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD;

    if (!superAdminEmail || !superAdminPassword) {
        console.error("ERROR: Debes configurar SUPER_ADMIN_EMAIL y SUPER_ADMIN_PASSWORD en .env");
        process.exit(1);
    }

    //1. Conectar a Postgres
    await connectPostgres();

    // 2. Buscar o crear la compañia del sistema 
    let [systemCompany] = await CompanyPg.findOrCreate({
        where: {companyName: systemCompanyName},
        defaults: {
            companyName: systemCompanyName,
            isActive: true,
            trialExpiresAt: null
        }
    });
    console.log(`🏢 Compañía del sistema: ${systemCompany.companyName} (ID: ${systemCompany.id})`);

    //3. Buscar o crear el plan empresarial compatible con el ENUM oficial de PlanPg
    const [systemPlan] = await PlanPg.findOrCreate({
        where: {name: 'advanced'},
        defaults: {
            name: 'advanced',
            priceMonthly: 110,
            maxUsers: null,
            description: 'Plan Empresarial  — 10-50 usuarios y mas'
        }
    });

     // 4. Buscar o crear la suscripción de la compañía
    await SubscriptionPg.findOrCreate({
        where: { companyId: systemCompany.id },
        defaults: {
            companyId: systemCompany.id,
            planId: systemPlan.id,
            status: "active",
            expiresAt: new Date('2050-12-31') // Expiración en el año 2050
        }
    });
    console.log(`🎫 Suscripción del sistema creada (Expira en 2050)`);

    const userExists = await UserPg.findOne({
        where: {email: superAdminEmail}
    });

    if(userExists) {
        console.log(`⚠️ El usuario ${superAdminEmail} ya existe.`);
        process.exit(0);
    }

    // 6. hash del password
    const passwordHash = await bcrypt.hash(superAdminPassword, 10);
    await UserPg.create({
        firstName: "Stiven",
        firstLastName: "GOSYT",
        email: superAdminEmail,
        passwordHash: passwordHash,
        role: "superadmin",
        companyId: systemCompany.id,
        isActive: true,
        mustChangePassword: false
    });
    console.log(`✅ SuperAdmin creado exitosamente!`);
    console.log(`📧 Email: ${superAdminEmail}`);
    console.log(`🔑 Contraseña configurada desde SUPER_ADMIN_PASSWORD (oculta por seguridad).`);
    process.exit(0);
};

run().catch(console.error);