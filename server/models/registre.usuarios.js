
import Usuario from "../shemas/usuario.js";


class UsuarioModelo {
    async create(usuario) {
        return await Usuario.create(usuario);
    }

    async login(email) {
        return await Usuario.findOne({email});
    }

    // busqueda de ususarios para ordenes
    async buscarUsuario(email) {
        return await Usuario.find({email});
    }

    // busqueda de usuarios para obtener perfil
    async buscarPerfil(id) {
        return  await Usuario.findById(id);
    }
}

export default new UsuarioModelo();