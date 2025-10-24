import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import  Jwt  from 'jsonwebtoken';
import UserRepository from '../repositories/UserRepository';
import CompanyRepository from '../repositories/CompanyRepository';
import { IUser } from '../models/user.model';
import { BadRequest, Nofound } from '../utils/httpError';



dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;

class AuthService{
/* 
 * Contiene toda la lógica de autenticación, registro de administrador,
 * creación de empresa y manejo de usuarios.
 */

 //Generar token JWT para el usuario
    private generarToken(id:string, role:string, company:string): string{

        return Jwt.sign({id, role, company}, JWT_SECRET as string, {expiresIn: "7d"});
    };

    // Normazilar el crreo electronico (trim y minusculas)

    private normalizarEmail(email:string): string{

        return (email || "").trim().toLowerCase();

    };

    // Validar que el correo tenga el formato correcti
    private esEmailValido(email: string): boolean{

        const re =  /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
        return re.test(email);

    };

    // =============================
    // 🔓 Métodos públicos (accesibles desde controllers)
    // =============================

    //Registro de administrador
    async registerAdmin (data: any){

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
        if(!firstName || !firstLastName || !companyName || !email || !password) throw BadRequest("Faltan campos por llenar.");

        //Normalizar email
        const normalizedEmail = this.normalizarEmail(email);
        if(!this.esEmailValido(normalizedEmail)) throw  BadRequest("Email invalido");

        // Validar si ya exite compañia
        const existeCompany = await CompanyRepository.getCompanyByName(companyName);
        if(existeCompany) throw BadRequest("La empresa ya existe");

        // validar si correo electronico  ya esta registrado
        const exiteEmail = await UserRepository.getUserByEmail(normalizedEmail);
        if(exiteEmail) throw BadRequest("El correo ya esta registrado");

        // validar longitud de contraseña
        if(password.length < 6) throw BadRequest("Contraseña debe tener minimo 6 caracteres");

        // seguir a haseas la contraseña
        const hashed = await bcrypt.hash(password, 10);

        // crear empresa
        const company = await CompanyRepository.createCompany(companyName);

        // Crear usuario admin
        const userData: Partial<IUser> = {
            firstName,
            secondName,
            firstLastName,
            secondLastName,
            email: normalizedEmail,
            password: hashed,
            role: "admin",
            company: company._id,
        };

        // crear el usuario admin
        const user = await UserRepository.createUser(userData);

        const token = this.generarToken(user._id.toString(), user.role, user.company._id.toString());

        return {company, user, token};

    };

    // login 

    async login (email: string, password:string){
        const normalizedEmail = this.normalizarEmail(email);
        const user = await UserRepository.getUserByEmail(normalizedEmail);
        if(!user) throw Nofound("Email o contraseña incorrecta.");

        const validPassword = await bcrypt.compare(password, user.password);
        if(!validPassword) throw Nofound("Email o contraseña incorrecta");

        const token = this.generarToken(user._id.toString(), user.role, user.company._id.toString());

        return {token, user: user}
    };


};


export default new AuthService();