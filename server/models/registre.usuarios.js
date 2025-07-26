
import Usuario from "../shemas/usuario.js";


class UsuarioModelo {
    async create(usuario) {
        return await Usuario.create(usuario);
    }

    async login(email) {
        return await Usuario.findOne({email});
    }

    // busqueda de ususarios
    async buscarUsuario(email) {
        return await Usuario.find({email});
    }
}

export default new UsuarioModelo();