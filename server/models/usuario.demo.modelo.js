
import UsuariosDemoShema from "../shemas/usuariosDemoShema.js";


class UsuarioDemoModelo {
    async create(usuario) {
        return await UsuariosDemoShema.create(usuario);
    }

    async login(email) {
        return await UsuariosDemoShema.findOne({emailNormalizado: email});
    }

    // busqueda de ususarios para ordenes
    async buscarUsuario(email) {
        return await UsuariosDemoShema.findOne({emailNormalizado: email});
    }

    // busqueda de usuarios para obtener perfil
    async buscarPerfil(id) {
        return  await UsuariosDemoShema.findById(id);
    }

    // Actualizar perfil
    async actualizarPerfil (id, datosActualizados) {
        return await UsuariosDemoShema.findByIdAndUpdate(id, datosActualizados, {new: true});
    }
}

export default new UsuarioDemoModelo();