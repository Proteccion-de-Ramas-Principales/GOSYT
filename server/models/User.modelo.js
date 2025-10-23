
import User from "../shemas/User.js";



class UserModelo {
    //Crear ususario (ADM, JEFE, TECNICO)
    async createUser(data) {
        return await User.create(data)
    }

    // obtener usuario por id
    async getUserById(id){
        return await User.findById(id).populate("company", "name");
    }

    // obtener todos los usuarios de una empresa
    async getAllUserByCompany(companyId){
        return await User.find({company: companyId}).select("-password");
    }

    // Buscar por correo
    async getUserByEmail(email){
        return await User.findOne({email})
    }

    // Actualizar Usuario 

    async updateUser(id, data){
        return await User.findByIdAndUpdate(id, data, {new: true});
    }

    // Eliminar usuario
    async deleteUser(id) {
    return await User.findByIdAndDelete(id);
    }
}

export default new UserModelo();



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