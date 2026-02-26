import { BadRequest, NotFound } from "../utils/httpError";
import UserRepository from "../repositories/UserRepository";
import { generateToken, isEmailValid, isRoleValid, normalizeEmail, sendFileToCloudinary, validatePasswordDemo } from "../utils/validators";
import bcrypt from "bcryptjs";
import { responseBuilder } from "../utils/response-builder";
import { IUser } from "../models/user.model";


// UserServices creacion de usuarios por el admin
// update de usuarios por el admin
// eliminar usuarios por el admin
// traer todos los usuarios de una empresa
// traer un usuario por id
class UserServices {

     // Creacion de empleados por el admin (Jefes,Tecnicos)
    async createUserByAdmin(data: any, adminId: any, companyId: any, file: any) {

        // desectructuracion de parametro data
        const {
            firstName,
            secondName,
            firstLastName,
            secondLastName,
            role,
            telefono,
            email,
            password,
        } = data;

        console.log("datos recibidos: ", data);

        // Validaciones de campos obligatorios
        if (!firstName || !firstLastName || !role || !telefono || !email || !password) throw BadRequest("Faltan campos por llenar");

        // Normalizar email
        const normalizedEmail = normalizeEmail(email);
        // validar email
        if (!isEmailValid(normalizedEmail)) throw BadRequest("Email no valido");

        // validar si el mismo ususario correo esta registrado
        const existEmail = await UserRepository.getUserByEmail(normalizedEmail);
        if (existEmail) throw BadRequest("Email ya esta registrado");

        // validar longitud de password
        if (!validatePasswordDemo(password)) throw BadRequest("Contraseña debil");

        // encriptar contraseña
        const hasdhedPassword = await bcrypt.hash(password, 10);

        // validar avatar
        if(file && file.avatar){
            const result = await sendFileToCloudinary(file.avatar);
            data.avatar = result?.secure_url;
            data.avatarPublicId = result?.public_id;
        }

        // validar rol
        if (!isRoleValid(role.toUpperCase())) throw BadRequest("Rol no permitido");

        const newUser: Partial<IUser> = {
            firstName,
            secondName,
            firstLastName,
            secondLastName,
            role,
            email: normalizedEmail,
            telefono,
            avatar: data.avatar,
            avatarPublicId: data.avatarPublicId,
            password: hasdhedPassword,
            company: companyId,
            createBy: adminId,
        };

        const user = await UserRepository.createUser(newUser);

        // crear Token
        const token = generateToken(user._id.toString(), user.role, user.company._id.toString());

        return responseBuilder(
            "Usuario creado correctamenete",
            user,
            token
        );
    };

   // Actualizacion de usuarios de la empresa (admin. jefes, tecnicos) 
       
       async updateUser(idUser: string, data: any, files: any) {
   
           console.log("Datos recibidos: ", data)
           console.log("Archivo recibido: ", files)
   
           //Validar si el rol es valido (Jefe, Tecnico)
           const upperCaseRole = data.role.toUpperCase();
            
           if (data.role && !isRoleValid(upperCaseRole)) throw BadRequest("El rol debe ser Jefe O Tecnico");
   
           // si viene el email verificar que sea valido y normalizarlo
           if (typeof data.email == "string" && data.email.trim() != "") {
               if (!isEmailValid(data.email)) throw BadRequest("Email invalido");
               const normalizedEmail = normalizeEmail(data.email)
               data.email = normalizedEmail;
           }
   
           // si viene la contraseña hacemos hasd si no se elimina del objecto
           if (typeof data.password == "string" && data.password.trim() != "") {
               const hasdhedPassword = await bcrypt.hash(data.password, 10);
               data.password = hasdhedPassword
               //test
               console.log("Contraseña cambiada y encriptada:", hasdhedPassword);   
           } else {
               // test 
               console.log("no se cambio contraseña:")
               delete data.password
           }
   
           // si viene el archivo de la imagen
           if(files && files.avatar){
               const result = await sendFileToCloudinary(files.avatar);
               data.avatar = result?.secure_url;
               data.avatarPublicId = result?.public_id;
           }
   
           // si no viene ningun campo 
           if (Object.keys(data).length == 0) throw BadRequest("No se proporcionaron campos");
   
           // enviando los datos actualizar
           const user = await UserRepository.updateUser(idUser, data);
           console.log("resultado de la actualizacion: ", user);
           return responseBuilder(
               "Usuario actualizado exitosamente",
               user
           );
       };


    // Traer todos los usuarios de una empresa
    async getAllUsersByCompany(companyId: string) {

        const users = await UserRepository.getAllUserByCompany(companyId);

        if (!users || users.length === 0) throw NotFound("No se encontraton usuarios en esta empresa.");
        
        

        return users;
    }

    // buscar usuario por filtro
    async getUserByFilter(filter: string){
        const users = await UserRepository.getUserByFilter(filter);
        if (!users || users.length === 0) throw NotFound("No se encontraron usuarios");
        return users;
    };

    // Eliminar usuario (empleados: jefe, tecnico)
    async deleteUser(id: string) {
        const user = await UserRepository.deleteUser(id);
        if (!user) throw NotFound("No se encontro el usuario.");
        return user;
    }
}

export default new UserServices();