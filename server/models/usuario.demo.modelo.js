
import UsuarioDemo from "../shemas/usuariosDemoShema.js";


class UsuarioDemoModelo {
    async create(usuario) {
        return await UsuarioDemo.create(usuario);
    }

    async login(email) {
        return await UsuarioDemo.findOne({emailNormalizado: email});
    }

    // busqueda de ususarios para ordenes
    async buscarUsuario(email) {
        return await UsuarioDemo.findOne({emailNormalizado: email});
    }

    // busqueda de usuarios para obtener perfil
    async buscarPerfil(id) {
        return  await UsuarioDemo.findById(id);
    }

    // Actualizar perfil
    async actualizarPerfil (id, datosActualizados) {
        return await UsuarioDemo.findByIdAndUpdate(id, datosActualizados, {new: true});
    }
}

export default new UsuarioDemoModelo();