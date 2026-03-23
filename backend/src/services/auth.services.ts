// Bycrypt
import bcrypt from 'bcryptjs';
// Errores perzonalizados
import { BadRequest } from '../utils/httpError';
// Utilidades
import { responseBuilder } from '../utils/response-builder';
import { validateRequiredFields, isEmailValid, normalizeEmail, validatePasswordDemo, generateToken} from '../utils/validators';
// Configuraciion de la base de datos postgres
import sequelize from '../config/dbPostgres';
// Modelos de postgres
import { CompanyPg } from '../models/pg/Company.pg';
import { UserPg } from '../models/pg/User.pg';
import { PlanPg } from '../models/pg/Plan.pg';
import { SubscriptionPg } from '../models/pg/Subscription.pg';

import subscriptionRepositoryPg from '../repositories/subscriptionRepository.pg';



// AuthService registro de administrador, login de usuarios
class AuthService {

    //Registro de administrador
    async registerOwnerAndCompany(data: any) {

        const {
            companyName,
            firstName,
            secondName,
            firstLastName,
            secondLastName,
            email,
            password,
        } = data;

        //validacion de campos
        validateRequiredFields(data, ["companyName", "firstName", "firstLastName", "email", "password"]);

        //Normalizar email y validar email formato correcto
        const normalizedEmail = normalizeEmail(email);
        if (!isEmailValid(normalizedEmail)) throw BadRequest("Email invalido");

        // Validar si ya exite compañia
        const companyExists = await CompanyPg.findOne({ where: { companyName}});
        if (companyExists) throw BadRequest("La empresa ya existe");

        // validar si correo electronico  ya esta registrado
        const emailExists = await UserPg.findOne({ where: {email}});
        if (emailExists) throw BadRequest("El correo ya esta registrado");

        // validar longitud de contraseña
        if (!validatePasswordDemo(password)) throw BadRequest("Contraseña debil");

        // seguir a haseas la contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Iniciar transaccion
        const t = await sequelize.transaction();

        try {

            // 1.Crear empresa
            const company = await CompanyPg.create(
                {companyName},
                {transaction: t}
            );

            // 2. Crear Usuario (Como es el dueño de la empresa con el id de la empresa)
            const user = await UserPg.create({
                firstName,
                secondName,
                firstLastName,
                secondLastName,
                email: normalizedEmail,
                passwordHash: hashedPassword,
                role: "owner",
                companyId: company.id,
            }, {transaction: t});

            // 3. Buscar o Crear plan demo (si es crear se crea por una sola vez.)
            const [demoPlan] = await PlanPg.findOrCreate({
                where:{name: "demo"},
                defaults:{
                    name:"demo",
                    priceMonthly:0,
                    maxUsers:8,
                    description:"Plan demo gratuito por 20 dias"
                },
                transaction: t
            });
            // 4. Crear suscripcion
            const subscription = await SubscriptionPg.create({
                companyId: company.id,
                planId: demoPlan.id,
                status:"trial",
                expiresAt: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000)
            },
            {
                transaction: t
            });
            

            await t.commit(); // confirma la transaccion


            // Generar token
            const token = generateToken(
                user.id.toString(),
                user.role,
                company.id.toString()
            )

            return responseBuilder(
                "Empresa registrada exitosamente",
                user,
                token,
                company,
                subscription,
            );
            
        } catch (error) {

            await t.rollback();
            throw error;
            
        }       
    };

    // Login de usuarios (admin, jefe, tecnico)
    async login(email: string, password: string) {

        // validar campos requeridos
        validateRequiredFields({email, password}, ["email", "password"]);

        // Normalizar email y buscar si el email Y password esta en la BD
        const normalizedEmail = normalizeEmail(email);
        const user = await UserPg.findOne({where: {email: normalizedEmail}});
        if (!user) throw BadRequest("Email o contraseña incorrecta.");
    
        const company = await CompanyPg.findOne({ where:{id: user?.companyId}})
        const subscription = await subscriptionRepositoryPg.getSubscriptionByCompanyId(company?.id || 0);

        if(!subscription || subscription.status === "expired") throw BadRequest("La subscripcion ha expirado, por favor renueve su suscripcion.");
        
        const validPassword = await bcrypt.compare(password, user.passwordHash);
        if (!validPassword) throw BadRequest("Email o contraseña incorrecta");

        const token = generateToken(user.id.toString(), user.role, user.companyId.toString()); 
        
        return responseBuilder(
            "Inicio de sesion exitoso",
            user,
            token,
            company,
            subscription,
        );
    }; 

    // Obtener perfil actual del usuario (para refrescar datos como la suscripción)
    async getMe(userId: string) {
        const user = await UserPg.findByPk(userId);
        if (!user) throw BadRequest("Usuario no encontrado");

        const company = await CompanyPg.findByPk(user.companyId);
        const subscription = await subscriptionRepositoryPg.getSubscriptionByCompanyId(user?.companyId);

        return responseBuilder(
            "Perfil recuperado con éxito",
            user,
            null,
            company,
            subscription,
        );
    } 
};

export default new AuthService();