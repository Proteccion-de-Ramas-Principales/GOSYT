import { UserPg } from "../models/pg/User.pg";
import { CompanyPg } from "../models/pg/Company.pg";
import { where } from "sequelize";


// ─────────────────────────────────────────────────────────
//  UserRepositoryPg
//
//  Capa de acceso a datos para PostgreSQL (Sequelize).
//  Responsabilidad única: ejecutar consultas SQL.
//  NO contiene lógica de negocio.
//
//  Arquitectura:
//    Controller → Service → [este archivo] → UserPg (modelo)
// ─────────────────────────────────────────────────────────

class UserRepositoryPg {

    // ── Buscar usuario por email ──────────────────────────
    // Útil para verificar si el correo ya está registrado
    // antes de crear un nuevo usuario.
    async getUserByEmail(email: string): Promise<UserPg | null> {
        return await UserPg.findOne({
            where: { email },
            include: [{ model: CompanyPg, attributes: ["id", "companyName"] }],
        });
    }

    // ── Buscar usuario por id ──────────────────────────────
    // Usado para verificar existencia antes de editar/eliminar.
    async getUserById(id: number): Promise<UserPg | null> {
        return await UserPg.findByPk(id, {
            include: [{ model: CompanyPg, attributes: ["id", "companyName"] }],
        });
    }

    // ── Obtener todos los empleados de una empresa ─────────
    // Filtra por companyId para aislar datos entre empresas
    // (multitenancy: cada empresa solo ve sus empleados).
    async getAllByCompany(companyId: number): Promise<UserPg[]> {
        return await UserPg.findAll({
            where: { companyId },
            include: [{ model: CompanyPg, attributes: ["id", "companyName"] }],
        });
    }

    // ── Crear usuario ─────────────────────────────────────
    // Recibe el objeto ya validado y con passwordHash.
    // El servicio es responsable de hashear antes de llamar aquí.
    async createUser(data: any): Promise<UserPg> {
        return await UserPg.create(data as any);
    }

    // --Crear usuarios en bloque --
    async createBulkUsers(users: UserPg[]): Promise<UserPg[]> {
        const createUsers = await UserPg.bulkCreate(users as any, {
            validate: true,
            ignoreDuplicates: true,
            fields: ["firstName", "secondName", "firstLastName", "secondLastName", "email", "passwordHash", "role", "telefono", "avatar", "avatarPublicId", "isActive", "mustChangePassword", "companyId"],
            returning: true,
        });
        return createUsers;
    }

    // ── Actualizar usuario ────────────────────────────────
    // Recibe campos parciales. Devuelve el usuario actualizado.
    async updateUser(id: number, data: UserPg): Promise<UserPg | null> {
        await UserPg.update(data, { where: { id } });
        return await this.getUserById(id);
    }

    // ── Eliminar usuario ──────────────────────────────────
    // Devuelve true si se eliminó, false si el id no existía.
    async deleteUser(id: number): Promise<boolean> {
        const deleted = await UserPg.destroy({ where: { id } });
        // destroy() devuelve el número de filas eliminadas (0 o 1)
        return deleted > 0;
    }
}

const userRepositoryPg = new UserRepositoryPg();
export default userRepositoryPg;
