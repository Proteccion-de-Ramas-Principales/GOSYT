import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import Jwt from 'jsonwebtoken';
import UserRepository from '../repositories/UserRepository';
import CompanyRepository from '../repositories/CompanyRepository';
import { uploadImage, deleteImage } from './cloudinay'
import { IUser } from '../models/user.model';
import { BadRequest, Nofound } from '../utils/httpError';
import message from '../models/message';



dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;

class AuthService {
    /* 
    * Contiene toda la lógica de autenticación, registro de administrador,
    * creación de empresa y manejo de usuarios.
    */

    //Generar token JWT para el usuario
    private generarToken(id: string, role: string, company: string): string {

        return Jwt.sign({ id, role, company }, JWT_SECRET as string, { expiresIn: "7d" });
    };

    // Normazilar el crreo electronico (trim y minusculas)

    private normalizarEmail(email: string): string {

        return (email || "").trim().toLowerCase();

    };

    // Validar que el correo tenga el formato correcti
    private esEmailValido(email: string): boolean {

        const re = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
        return re.test(email);

    };

    // =============================
    // 🔓 Métodos públicos (accesibles desde controllers)
    // =============================



    //Registro de administrador
    async registerAdmin(data: any) {

        const {
            companyName,
            firstName,
            secondName,
            firstLastName,
            secondLastName,
            email,
            password,
        } = data;

        //validacion de campos 
        if (!firstName || !firstLastName || !companyName || !email || !password) throw BadRequest("Faltan campos por llenar.");

        //Normalizar email
        const normalizedEmail = this.normalizarEmail(email);
        if (!this.esEmailValido(normalizedEmail)) throw BadRequest("Email invalido");

        // Validar si ya exite compañia
        const existeCompany = await CompanyRepository.getCompanyByName(companyName);
        if (existeCompany) throw BadRequest("La empresa ya existe");

        // validar si correo electronico  ya esta registrado
        const existeEmail = await UserRepository.getUserByEmail(normalizedEmail);
        if (existeEmail) throw BadRequest("El correo ya esta registrado");

        // validar longitud de contraseña
        if (password.length < 6) throw BadRequest("Contraseña debe tener minimo 6 caracteres");

        // seguir a haseas la contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // crear empresa
        const company = await CompanyRepository.createCompany(companyName);

        // Crear usuario admin
        const userData: Partial<IUser> = {
            firstName,
            secondName,
            firstLastName,
            secondLastName,
            email: normalizedEmail,
            password: hashedPassword,
            role: "admin",
            company: company._id,
        };

        // crear el usuario admin
        const user = await UserRepository.createUser(userData);

        const token = this.generarToken(user._id.toString(), user.role, user.company?._id.toString());

        return { company, user, token };

    };

    // login de usuario (admin, jefe, tecnico)
    async login(email: string, password: string) {
        const normalizedEmail = this.normalizarEmail(email);
        const user = await UserRepository.getUserByEmail(normalizedEmail);
        if (!user) throw Nofound("Email o contraseña incorrecta.");

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) throw Nofound("Email o contraseña incorrecta");

        const token = this.generarToken(user._id.toString(), user.role, user.company?._id.toString());

        return {
            message: "Incio de sesion exitoso",
            user,
            token
        }
    };

    // Update Users Company (admin. jefes, tecnicos) 
    async updateUser(idUser: string, data: any, files: any) {

        console.log("Datos rebidos: ", data)
        console.log("Archivo recibido: ", files)

        // validar si viene el correo y si existe se envia error
        const existEmail = await UserRepository.getUserByEmail(data.email);
        if (existEmail) throw BadRequest("El correo ya esta registrado");

        // validar si viene el telefono y si existe se envia error
        const existTelefono = await UserRepository.getUserByTelofono(data.telefono);
        if (existTelefono) throw BadRequest("El telefono ya esta registrado");

        //Validar si el rol es valido (Jefe, Tecnico)
        const upperCaseRole = data.role.toUpperCase();
        if (data.role && !["JEFE", "TECNICO", "ADMINISTRADOR"].includes(upperCaseRole)) throw BadRequest("El rol debe ser Jefe O Tecnico");

        // Normalizar si viene el email
        if (typeof data.email == "string" && data.email.trim() != "") {
            if (!this.esEmailValido(data.email)) throw BadRequest("Email invalido")
            const normalizarEmail = this.normalizarEmail(data.email)
            data.email = normalizarEmail;
        }

        // Validaciones si viene la contraseña hacemos hasd 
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



        // Mantener nombre como viene del cliente-frotend
        if (files && files.avatar) {

            const archivos = Array.isArray(files.avatar) ? files.avatar : [files.avatar];

            const archivo = archivos[0];
            const filePath = archivo.tempFilePath || archivo.path;
            // test 
            console.log("Ruta del avatar para subir;", filePath);

            if (filePath) {
                const result = await uploadImage(filePath);
                //test
                console.log("Resultado de cloudinary: ", result)
                if (result && result.secure_url) {
                    data.avatar = result.secure_url;
                    data.avatarPublicId = result.public_id;

                };
            };
        };



        // si no viene ningun campo 
        if (Object.keys(data).length == 0) throw BadRequest("No se proporcionaron campos")

        // creacion del objecto con los campos ya actaulizados

        // enviando los datos actualizar
        const dataUpdate = await UserRepository.updateUser(idUser, data);
        console.log("resultado de la actualizacion: ", dataUpdate)
        return dataUpdate
    }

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

        console.log("datos recibidos: ", data)

        // Validaciones de campos obligatorios
        if (!firstName || !firstLastName || !role || !telefono || !email || !password) throw BadRequest("Faltan campos por llenar")

        // Normalizar email
        const emailNormalizado = this.normalizarEmail(email);
        // validar email
        if (!this.esEmailValido(emailNormalizado)) throw BadRequest("Email no valido");

        // validar si el mismo ususario correo esta registrado
        const existeEmail = await UserRepository.getUserByEmail(emailNormalizado);
        if (existeEmail) throw BadRequest("Email ya esta registrado");

        // validar longitud de password
        if (password.length < 6) throw BadRequest("Contraseña mimino 6 caracteres")

        // encriptar contraseña
        const hasdhedPassword = await bcrypt.hash(password, 10);

        // validar avatar
        if (file && file.avatar) {
            const archivos = Array.isArray(file.avatar) ? file.avatar : [file.avatar];
            const archivo = archivos[0];
            const filePath = archivo.tempFilePath || archivo.path;
            if (filePath) {
                const result = await uploadImage(filePath);
                if (result && result.secure_url) {
                    data.avatar = result.secure_url;
                    data.avatarPublicId = result.public_id;
                }
            }
        }

        // validar rol
        if (!["jefe", "tecnico"].includes(role)) BadRequest("Rol no permitido");

        const newUser: Partial<IUser> = {
            firstName,
            secondName,
            firstLastName,
            secondLastName,
            role,
            email: emailNormalizado,
            telefono,
            avatar: data.avatar,
            avatarPublicId: data.avatarPublicId,
            password: hasdhedPassword,
            company: companyId,
            createBy: adminId,
        };

        const user = await UserRepository.createUser(newUser);

        // crear Token
        const token = this.generarToken(user._id.toString(), user.role, user.company._id.toString());

        return { message: "Usuario creado correctamenete", user, token }
    }

};


export default new AuthService();