import bcrypt from "bcryptjs";

// Errores HTTP personalizados
import {
    BadRequest,
    NotFound
} from "../../utils/httpError";

// Utilidades: validaciones, token
import {
    validateRequiredFields,
    validatePasswordDemo,
    normalizeEmail,
    isEmailValid,
    isRoleJefeOrTecnico,
    generateAccessToken,
    sendFileToCloudinary,
} from "../../utils/validators";

// Constructores de respuesta estándar
import { responseBuilder } from "../../utils/responseBuilder";

// Repositorio de PostgreSQL (capa de acceso a datos)
import { userRepositoryPg } from "../../repositories/postgreSQL/user.repository.pg";
import { getIO } from "../../sockets/socketServer";
import { subscriptionRepositoryPg } from "../../repositories/postgreSQL/subscription.repository.pg";
import { SubscriptionPg } from "../../models/postgreSQL/Subscription.pg";
import { UserPg } from "../../models/postgreSQL/User.pg";

//  UserServicePg

class UserServicePg {

    // Crear empleado (jefe o técnico) 
    // Solo el owner puede llamar a este método.
    // El rol "owner" NO puede crearse desde aquí por seguridad.
    async createEmployee(
        data: Partial<UserPg> | Record<string, any>,
        companyId: number,
        file: any,
    ) {

        const {
            firstName,
            secondName,
            firstLastName,
            secondLastName,
            cedula,
            tipoDocumento,
            role,
            telefono,
            email,
        } = data;

        // 1. Validar campos obligatorios
        //    validateRequiredFields lanza BadRequest si falta alguno
        validateRequiredFields(data, [
            "firstName",
            "firstLastName",
            "cedula",
            "tipoDocumento",
            "role",
            "telefono",
            "email",
        ]);

        // Validar suscripcion activa y maximo de usuarios
        const subscription: SubscriptionPg | null = await subscriptionRepositoryPg.getSubscriptionByCompanyId(companyId);
        if (!subscription) throw BadRequest('No se encontro una suscripcion activa para esta empresa');

        const countUsers: number = await userRepositoryPg.countUsersByCompany(companyId);
        const maxUsers: number | null = subscription.plan.maxUsers;
        if (maxUsers !== null && countUsers >= maxUsers) throw BadRequest(`Ya se ha alcanzado el limite de usuarios para el plan ${subscription.plan.name}`);

        // 2. Normalizar y validar email
        const normalizedEmail: string = normalizeEmail(email);
        if (!isEmailValid(normalizedEmail)) throw BadRequest("Formato de email no válido");

        // 3. Verificar que el email no esté ya registrado
        const existingUser: UserPg | null = await userRepositoryPg.getUserByEmail(normalizedEmail);
        if (existingUser) throw BadRequest("El email ya está registrado");

        // 4. El servidor generara una temporal
        const passwordDemo: string = "Gosyt@123";

        if (!validatePasswordDemo(passwordDemo)) throw BadRequest("La contraseña debe tener almenos 6 caracteres, una mayuscula, un numero y un simbolo");

        // 5. Encriptar contraseña
        //    Nunca se guarda en texto plano. El campo en PG es "passwordHash".
        const passwordHash: string = await bcrypt.hash(passwordDemo, 10);

        // 6. Subir avatar a Cloudinary si viene archivo
        let avatarUrl: string | null = null;
        let avatarPublicId: string | null = null;
        if (file && file.avatar) {
            const cloudinaryResult: any = await sendFileToCloudinary(file);
            avatarUrl = cloudinaryResult?.secure_url ?? null;
            avatarPublicId = cloudinaryResult?.public_id ?? null;
        }

        // 7. Validar rol: solo "jefe" o "tecnico" están permitidos aquí
        const normalizedRole = role.toLowerCase() as "jefe" | "tecnico" | "owner";
        if (normalizedRole === "owner") throw BadRequest("No se puede crear un usuario con rol 'owner' desde aquí");
        if (!isRoleJefeOrTecnico(normalizedRole)) throw BadRequest("No tienes permiso para crear usuarios");

        // 8. Crear usuario en PostgreSQL via repositorio
        const newUser: UserPg = await userRepositoryPg.createUser({
            firstName,
            secondName,
            firstLastName,
            secondLastName,
            cedula: cedula ? String(cedula).trim() : null,
            tipoDocumento: tipoDocumento ? String(tipoDocumento).trim() : null,
            email: normalizedEmail,
            telefono,
            passwordHash,
            role: normalizedRole,
            mustChangePassword: true,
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

        return responseBuilder(
            true,
            "Usuario creado correctamente",
            {
                user: newUser,
                accessToken: token
            }
        );
    }

    // Obtener todos los empleados de una empresa
    async getAllEmployees(companyId: number) {
        const employees = await userRepositoryPg.getAllByCompany(companyId);

        if (!employees || employees.length === 0) {
            throw NotFound("No se encontraron empleados para esta empresa");
        }

        return responseBuilder(
            true,
            "Empleados obtenidos correctamente",
            {
                user: employees
            }
        );
    }

    // Actualizar datos de un empleado 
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

        // Si viene archivo de imagen
        if (file) {
            //console.log("Archivo recibido", file);
            const result = await sendFileToCloudinary(file);
            //console.log("Resultado cloudinary", result);
            data.avatar = result?.secure_url ?? null;
            data.avatarPublicId = result?.public_id ?? null;
        }

        // if (Object.keys(data).length === 0) throw BadRequest("No se proporcionaron campos para actualizar");

        const updatedUser = await userRepositoryPg.updateUser(id, data);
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

        return responseBuilder(
            true,
            "Usuario actualizado exitosamente",
            { user: updatedUser }
        );
    }

    // Eliminar un empleado 
    async deleteEmployee(id: number) {
        // Verificar que el usuario exista antes de intentar eliminar
        const user = await userRepositoryPg.getUserById(id);
        if (!user) throw NotFound("No se encontró el usuario");

        await userRepositoryPg.deleteUser(id);

        return responseBuilder(
            true,
            "Empleado dado de baja exitosamente",
            { id } as any
        );
    }
}
export const userServicePg = new UserServicePg(); 