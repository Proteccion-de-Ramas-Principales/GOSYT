import bcrypt from "bcryptjs";

// Errores HTTP personalizados
import { BadRequest, NotFound } from "../utils/httpError";

// Utilidades: validaciones, token
import {
    validateRequiredFields,
    validatePasswordDemo,
    normalizeEmail,
    isEmailValid,
    isRoleValid,
    generateAccessToken,
    sendFileToCloudinary,
} from "../utils/validators";

// Constructores de respuesta estándar
import { responseBuilder } from "../utils/response-builder";

// Repositorio de PostgreSQL (capa de acceso a datos)
import UserRepositoryPg from "../repositories/postgreSQL/userRepository.pg";
import { getIO } from "../sockets/socketServer";
import subscriptionRepositoryPg from "../repositories/postgreSQL/subscriptionRepository.pg";
import { SubscriptionPg } from "../models/postgreSQL/Subscription.pg";
import { UserPg } from "../models/postgreSQL/User.pg";

// ─────────────────────────────────────────────────────────
//  UserServicePg
//
//  Capa de lógica de negocio para usuarios en PostgreSQL.
//  Responsabilidad: validar datos, transformarlos y
//  delegar la persistencia al repositorio.
//
//  NO conoce Express (req, res). Solo recibe datos puros.
//  Arquitectura: Controller → [este archivo] → Repository
// ─────────────────────────────────────────────────────────

class UserServicePg {

    // ── Crear empleado (jefe o técnico) ──────────────────
    // Solo el owner puede llamar a este método.
    // El rol "owner" NO puede crearse desde aquí por seguridad.
    async createEmployee(
        data: any,
        companyId: number,
        file: any,
    ) {
    
        const {
            firstName,
            secondName,
            firstLastName,
            secondLastName,
            role,
            telefono,
            email,
            password,
        } = data;

        // 1. Validar campos obligatorios
        //    validateRequiredFields lanza BadRequest si falta alguno
        validateRequiredFields(data, [
            "firstName",
            "firstLastName",
            "role",
            "telefono",
            "email",
            "password",
        ]);

         // Validar suscripcion activa y maximo de usuarios
        const subscription: SubscriptionPg | null = await subscriptionRepositoryPg.getSubscriptionByCompanyId(companyId);
        if(!subscription) throw BadRequest('No se encontro una suscripcion activa para esta empresa');

        const countUsers: number = await UserRepositoryPg.countUsersByCompany(companyId);
        const maxUsers: number | null = subscription.plan.maxUsers;
        if(maxUsers !== null && countUsers >= maxUsers) throw BadRequest(`Ya se ha alcanzado el limite de usuarios para el plan ${subscription.plan.name}`);

        // 2. Normalizar y validar email
        const normalizedEmail: string = normalizeEmail(email);
        if (!isEmailValid(normalizedEmail)) throw BadRequest("Formato de email no válido");

        // 3. Verificar que el email no esté ya registrado
        const existingUser: UserPg | null = await UserRepositoryPg.getUserByEmail(normalizedEmail);
        if (existingUser) throw BadRequest("El email ya está registrado");

        // 4. Validar longitud mínima de contraseña (modo demo: min 6 chars)
        if (!validatePasswordDemo(password)) throw BadRequest("La contraseña debe tener al menos 6 caracteres");

        // 5. Encriptar contraseña
        //    Nunca se guarda en texto plano. El campo en PG es "passwordHash".
        const passwordHash: string = await bcrypt.hash(password, 10);

        // 6. Subir avatar a Cloudinary si viene archivo
        let avatarUrl: string | null = null;
        let avatarPublicId: string | null = null;
        if (file && file.avatar) {
            const cloudinaryResult: any = await sendFileToCloudinary(file);
            avatarUrl = cloudinaryResult?.secure_url ?? null;
            avatarPublicId = cloudinaryResult?.public_id ?? null;
        }

        // 7. Validar rol: solo "jefe" o "tecnico" están permitidos aquí
        const normalizedRole: string = role.toLowerCase();
        if (!isRoleValid(normalizedRole)) throw BadRequest("Rol inválido. Debe ser 'jefe' o 'tecnico'");
        if (normalizedRole === "owner") throw BadRequest("No se puede crear un usuario con rol 'owner' desde aquí");

        // 8. Crear usuario en PostgreSQL via repositorio
        const newUser: UserPg = await UserRepositoryPg.createUser({
            firstName,
            secondName: secondName ?? null,
            firstLastName,
            secondLastName: secondLastName ?? null,
            email: normalizedEmail,
            telefono,
            passwordHash,
            role: normalizedRole,
            companyId,
            avatar: avatarUrl,
            avatarPublicId
        });

        // 9. Generar token JWT para el nuevo usuario
        const token: string = generateAccessToken(
            String(newUser.id),
            newUser.role,
            String(newUser.companyId),
        );

        return responseBuilder("Usuario creado correctamente", newUser, token);
    }

    // ── Obtener todos los empleados de una empresa ────────
    async getAllEmployees(companyId: number) {
        const employees = await UserRepositoryPg.getAllByCompany(companyId);

        if (!employees || employees.length === 0) {
            throw NotFound("No se encontraron empleados para esta empresa");
        }

        return employees;
    }

    // ── Actualizar datos de un empleado ───────────────────
    async updateEmployee(id: number, data: any, file: Express.Multer.File | undefined, currentUser: any) {

        // SEGURIDAD: 
        // 1. Si NO es owner ni jefe, solo puede actualizarse a sí mismo
        if (currentUser.role !== "owner" && currentUser.role !== "jefe" && currentUser.id != id) {
            throw BadRequest("Solo puedes actualizar tu propio perfil");
        }

        // 2. Solo el owner puede cambiar el rol de alguien
        if (data.role && currentUser.role !== "owner") {
            delete data.role; // Prevenir escalada de privilegios
        }

        // Si viene contraseña, encriptarla antes de guardar
        if (typeof data.password === "string" && data.password.trim() !== "") {
            data.passwordHash = await bcrypt.hash(data.password, 10);
            delete data.password; // eliminar el campo en texto plano
        } else {
            delete data.password;
        }

        // Si viene email, normalizarlo y validarlo
        if (typeof data.email === "string" && data.email.trim() !== "") {
            if (!isEmailValid(data.email)) throw BadRequest("Email inválido");
            data.email = normalizeEmail(data.email);
        }
        
        console.log("file", file);
        // Si viene archivo de imagen
        if (file) {
            //console.log("Archivo recibido", file);
            const result = await sendFileToCloudinary(file);
            //console.log("Resultado cloudinary", result);
            data.avatar = result?.secure_url ?? null;
            data.avatarPublicId = result?.public_id ?? null;
        }

       // if (Object.keys(data).length === 0) throw BadRequest("No se proporcionaron campos para actualizar");

        const updatedUser = await UserRepositoryPg.updateUser(id, data);
        if (!updatedUser) throw NotFound("No se encontró el usuario");

        // 📡 Emitir evento WebSocket en tiempo real a todos los clientes de la empresa
        try {
            const room = `company_${updatedUser.companyId}`;
            getIO().to(room).emit('employee:updated', updatedUser);
            //console.log(`📡 employee:updated emitido a sala: ${room}`);
        } catch {
            // Si el socket aún no está listo no debe romper el flujo HTTP
            console.warn('⚠️ WebSocket no disponible al emitir employee:updated');
        }

        return responseBuilder("Usuario actualizado exitosamente", updatedUser);
    }

    // ── Eliminar un empleado ──────────────────────────────
    async deleteEmployee(id: number) {
        // Verificar que el usuario exista antes de intentar eliminar
        const user = await UserRepositoryPg.getUserById(id);
        if (!user) throw NotFound("No se encontró el usuario");

        await UserRepositoryPg.deleteUser(id);

        return responseBuilder("Usuario eliminado correctamente", { id } as any);
    }
}

export default new UserServicePg();