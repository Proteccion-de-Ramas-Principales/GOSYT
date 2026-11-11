import { UserPg } from "../../models/postgreSQL/User.pg";
import { CompanyPg } from "../../models/postgreSQL/Company.pg";
import { Transaction } from "sequelize";

//Repository para la tabla de usuarios (PostgreSQL).
class UserRepositoryPg {
    //Crear usuario
    async createUser(
        data: Partial<UserPg>,
        transaction?: Transaction
    ): Promise<UserPg> {

        return UserPg.create(
            data,
            { transaction }
        );
    };
    //Crear o Actualizar usuarios en bloque (Upsert)
    async createBulkUsers(users: (Partial<UserPg>)[]): Promise<UserPg[]> {
        const createdUsers = await UserPg.bulkCreate(users, {
            validate: true,
            // Si el correo ya existe, actualiza estos campos (evitamos sobreescribir la contraseña)
            updateOnDuplicate: [
                "firstName",
                "secondName",
                "firstLastName",
                "secondLastName",
                "cedula",
                "tipoDocumento",
                "role",
                "telefono",
                "isActive",
                "avatar",
                "avatarPublicId",
            ],
            conflictAttributes: ['email'],
            returning: true,
        });
        return createdUsers;
    };
    //Actualizar usuario
    // Recibe campos parciales. Devuelve el usuario actualizado.
    async updateUser(id: number, data: Partial<UserPg>): Promise<UserPg | null> {
        await UserPg.update(
            data,
            { where: { id } }
        );
        return await this.getUserById(id);
    };
    //Buscar usuario por email
    async getUserByEmail(email: string): Promise<UserPg | null> {
        return await UserPg.findOne({
            where: { email },
            include: [
                {
                    model: CompanyPg,
                    attributes: ["id", "companyName"]
                }
            ],
        });
    };
    //Buscar usuario por id 
    //Usado para verificar existencia antes de editar/eliminar.
    async getUserById(id: number): Promise<UserPg | null> {
        return await UserPg.findByPk(
            id,
            {
                include: [
                    {
                        model: CompanyPg,
                        attributes: ["id", "companyName"]
                    }
                ],
            }
        );
    };
    //Obtener todos los empleados de una empresa
    //Filtra por companyId para aislar datos entre empresas
    //(multitenancy: cada empresa solo ve sus empleados).
    async getAllByCompany(companyId: number): Promise<UserPg[]> {
        return await UserPg.findAll(
            {
                where: { companyId, isActive: true },
                include: [
                    {
                        model: CompanyPg,
                        attributes: ["id", "companyName"]
                    }
                ],
            }
        );
    };
    //Contar usuarios por empesa.
    async countUsersByCompany(companyId: number): Promise<number> {
        return await UserPg.count(
            {
                where: { companyId, isActive: true }
            }
        );
    };

    //Eliminar usuario
    // Devuelve true si se eliminó, false si el id no existía.
    async deleteUser(id: number): Promise<boolean> {
        const [affectedRows] = await UserPg.update(
            { isActive: false },
            {
                where: { id }
            }
        );

        return affectedRows > 0;
    };
    //Buscar usuario por empresa especifica que tenga ciertos roles
    async getUsersByRoles(companyId: number, roles: string[]): Promise<UserPg[]> {
        return await UserPg.findAll(
            {
                where: {
                    companyId,
                    role: roles,
                    isActive: true
                }
            }
        );
    }
}
export const userRepositoryPg = new UserRepositoryPg();

