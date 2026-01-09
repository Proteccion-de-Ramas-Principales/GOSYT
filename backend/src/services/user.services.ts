import { Nofound } from "../utils/httpError";
import UserRepository from "../repositories/UserRepository";


class UserSevices {
    // Traer todos los usuarios de una empresa
    async getAllUsersByCompany(companyId: string) {

        const users = await UserRepository.getAllUserByCompany(companyId);

        if (!users || users.length === 0) throw Nofound("No se encontraton usuarios en esta empresa.");
        return users;
    }

    // Eliminar usuario (empleados: jefe, tecnico)
    async deleteUser(id: string) {
        const user = await UserRepository.deleteUser(id);
        if (!user) throw Nofound("No se encontro el usuario.");
        return user;
    }
}

export default new UserSevices();