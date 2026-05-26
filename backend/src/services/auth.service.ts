// Bycrypt
import bcrypt from 'bcryptjs';
// Errores perzonalizados
import { BadRequest } from '../utils/httpError';
// Utilidades
import { responseBuilder } from '../utils/responseBuilder';
import {
    validateRequiredFields,
    isEmailValid,
    normalizeEmail,
    validatePasswordDemo,
    generateAccessToken,
    generateRefreshToken
} from '../utils/validators';
import jwt from 'jsonwebtoken';
import { Unauthorized } from '../utils/httpError';
// Configuracion de la base de datos postgres
import sequelize from '../config/dbPostgres';
// Modelos de postgres
import { CompanyPg } from '../models/postgreSQL/Company.pg';
import { UserPg } from '../models/postgreSQL/User.pg';
import { SubscriptionPg } from '../models/postgreSQL/Subscription.pg';

import { companyRepositoryPg } from '../repositories/postgreSQL/company.repository.pg';
import { userRepositoryPg } from '../repositories/postgreSQL/user.repository.pg';
import { planRepositoryPg } from '../repositories/postgreSQL/plan.repository.pg';
import { subscriptionRepositoryPg } from '../repositories/postgreSQL/subscription.repository.pg';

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
        const companyExists = await companyRepositoryPg.findByName(companyName);
        if (companyExists) throw BadRequest("El nombre de la empresa ya existe.");
        // validar si correo electronico  ya esta registrado
        const emailExists = await userRepositoryPg.getUserByEmail(normalizedEmail);
        if (emailExists) throw BadRequest("El correo ya esta registrado");
        // validar longitud de contraseña
        if (!validatePasswordDemo(password)) throw BadRequest("Contraseña debil");

        // seguir a haseas la contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Iniciar transaccion
        const transaction = await sequelize.transaction();

        try {

            // 1.Crear empresa
            const company = await companyRepositoryPg.create(
                { companyName },
                transaction
            );

            // 2. Crear Usuario (Como es el dueño de la empresa con el id de la empresa)
            const user = await userRepositoryPg.createUser(
                {
                    firstName,
                    secondName,
                    firstLastName,
                    secondLastName,
                    email: normalizedEmail,
                    passwordHash: hashedPassword,
                    role: "owner",
                    companyId: company.id,
                },
                transaction
            );

            // 3. Buscar o Crear plan demo (si es crear se crea por una sola vez.)
            const [demoPlan] = await planRepositoryPg.findOrCreatePlan(
                { name: "demo" },
                transaction
            );
            // 4. Crear suscripcion
            const subscription = await subscriptionRepositoryPg.create(
                {
                    companyId: company.id,
                    planId: demoPlan.id,
                    status: "trial",
                    expiresAt: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000)
                },
                transaction
            );


            await transaction.commit(); // confirma la transaccion

            // Generar tokens
            const accessToken = generateAccessToken(
                user.id.toString(),
                user.role,
                company.id.toString()
            );
            // Generar refrehs token
            const refreshToken = generateRefreshToken(
                user.id.toString(),
                user.role,
                company.id.toString()
            );

            return {
                ...responseBuilder(
                    "Empresa registrada exitosamente",
                    user,
                    accessToken,
                    company,
                    subscription,
                ),
                refreshToken
            };

        } catch (error) {
            // Si hay error se revierte la transaccion.
            await transaction.rollback();
            throw error;

        }
    };
    // Login de usuarios (admin, jefe, tecnico)
    async login(email: string, password: string) {

        // validar campos requeridos
        validateRequiredFields({ email, password }, ["email", "password"]);

        // Normalizar email y buscar si el email Y password esta en la BD
        const normalizedEmail: string = normalizeEmail(email);
        const user: UserPg | null = await userRepositoryPg.getUserByEmail(normalizedEmail);
        if (!user) throw BadRequest("Email o contraseña incorrecta.");

        const company: CompanyPg | null = await companyRepositoryPg.findById(user?.companyId);
        const subscription: SubscriptionPg | null = await subscriptionRepositoryPg.getSubscriptionByCompanyId(company?.id || 0);

        const validPassword = await bcrypt.compare(password, user.passwordHash);
        if (!validPassword) throw BadRequest("Email o contraseña incorrecta");

        const accessToken = generateAccessToken(user?.id?.toString(), user?.role, user?.companyId?.toString());
        const refreshToken = generateRefreshToken(user?.id?.toString(), user?.role, user?.companyId?.toString());

        return {
            ...responseBuilder(
                "Inicio de sesion exitoso",
                user,
                accessToken,
                company,
                subscription,
            ),
            refreshToken
        };
    };

    // Obtener perfil actual del usuario (para refrescar datos como la suscripción)
    async getMe(userId: number) {
        const user = await userRepositoryPg.getUserById(userId);
        if (!user) throw BadRequest("Usuario no encontrado");

        const company = await companyRepositoryPg.findById(user?.companyId || 0);
        const subscription = await subscriptionRepositoryPg.getSubscriptionByCompanyId(user?.companyId || 0);

        return responseBuilder(
            "Perfil recuperado con éxito",
            user,
            null,
            company,
            subscription,
        );
    }

    // Refrescar token de acceso usando un refresh token
    async refreshToken(token: string) {
        if (!token) throw Unauthorized("Refresh token no proporcionado");

        try {
            const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "default_refresh_secret";
            const payload = jwt.verify(token, JWT_REFRESH_SECRET) as any;

            // Opcional: Verificar que el usuario aún existe
            const user = await userRepositoryPg.getUserById(payload?.id);
            if (!user) throw Unauthorized("Usuario no encontrado");

            const newAccessToken = generateAccessToken(
                user?.id.toString(),
                user?.role,
                user?.companyId.toString()
            );

            return {
                accessToken: newAccessToken
            };
        } catch (error: any) {
            if (error.statusCode) throw error;
            throw Unauthorized("Refresh token inválido o expirado");
        }
    }
};

export default new AuthService();