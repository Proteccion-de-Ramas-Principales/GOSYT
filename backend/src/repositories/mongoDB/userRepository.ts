
// import { User, IUser } from "../../models/mongoDB/";



// class UserRepository {
//     //Crear ususario (ADM, JEFE, TECNICO)
//     async createUser(data: Partial<IUser>): Promise<IUser> {
//         const user = new User(data);
//         const savedUser = await user.save();
//         return savedUser.populate("company", "name");
//     }

//     // obtener usuario por id
//     async getUserById(id: string): Promise<IUser | null> {
//         return await User.findById(id).populate("company", "name");
//     }

//     // obtener todos los usuarios de una empresa
//     async getAllUserByCompany(companyId: string): Promise<IUser[]> {
//         return await User.find({ company: companyId }).populate("company", "name");
//     }

//     // Buscar Usuario por correo
//     async getUserByEmail(email: string): Promise<IUser | null> {
//         return await User.findOne({ email }).populate("company", "name");
//     }

//     // Buscar Usuario por filtro
//     async  getUserByFilter(filter: string): Promise<IUser[]>{
//         return await User.find({firstName: filter}).populate("company", "name")
//     }

//     // Buscar Usuario por telefono
//     async getUserByTelofono(telefono: string): Promise<IUser | null> {
//         return await User.findOne({ telefono }).populate("company", "name");
//     }

//     // Actualizar Usuario 

//     async updateUser(id: string, data: Partial<IUser>): Promise<IUser | null> {
//         return await User.findByIdAndUpdate(id, data, { new: true }).populate("company", "name");
//     }

//     // Eliminar usuario
//     async deleteUser(id: string): Promise<IUser | null> {
//         return await User.findByIdAndDelete(id).populate("company", "name");
//     }
// }

// export default new UserRepository();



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