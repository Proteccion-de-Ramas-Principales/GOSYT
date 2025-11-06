
import {User, IUser} from "../models/user.model";



class UserRepository {
    //Crear ususario (ADM, JEFE, TECNICO)
    async createUser(data: Partial<IUser>): Promise<IUser> {
        const user = new User(data);
        return await user.save();
    }

    // obtener usuario por id
    async getUserById(id: string): Promise<IUser | null>  {
        return await User.findById(id);
    }

    // obtener todos los usuarios de una empresa
    async getAllUserByCompany(companyId: string): Promise<IUser[]>{
        return await User.find({company: companyId});
    }

    // Buscar por correo
    async getUserByEmail(email: string): Promise<IUser | null>{
        return await User.findOne({email})
    }

    // Actualizar Usuario 

    async updateUser(id: string, data: Partial<IUser>): Promise<IUser | null>{
        return await User.findByIdAndUpdate(id, data, {new: true});
    }

    // Eliminar usuario
    async deleteUser(id: string): Promise<IUser | null>{
    return await User.findByIdAndDelete(id);
    }
}

export default new UserRepository();



// import UsuarioDemo from "../shemas/User.js";


// class UsuarioDemoModelo {
//     async create(usuario) {
//         return await UsuarioDemo.create(usuario);
//     }

//     async login(email) {
//         return await UsuarioDemo.findOne({emailNormalizado: email});
//     }

//     // busqueda de ususarios para ordenes
//     async buscarUsuario(email) {
//         return await UsuarioDemo.findOne({emailNormalizado: email});
//     }

//     // busqueda de usuarios para obtener perfil
//     async buscarPerfil(id) {
//         return  await UsuarioDemo.findById(id);
//     }

//     // Actualizar perfil
//     async actualizarPerfil (id, datosActualizados) {
//         return await UsuarioDemo.findByIdAndUpdate(id, datosActualizados, {new: true});
//     }
// }

// export default new UsuarioDemoModelo();