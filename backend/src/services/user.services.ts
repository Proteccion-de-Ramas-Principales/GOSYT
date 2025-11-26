import { Nofound } from "../utils/httpError";
import UserRepository from "../repositories/UserRepository";


class UserSevices {
    // Traer todos los usuarios de una empresa
    async getAllUsersByCompnay(companyId: string) {

        const users = await UserRepository.getAllUserByCompany(companyId);

        if (!users || users.length === 0) throw Nofound("No se encontraton usuarios en esta empresa.");
        return users;
    }
}

export default new UserSevices();