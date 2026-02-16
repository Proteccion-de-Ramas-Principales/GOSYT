// importamos las librerias necesarias
import bcrypt from 'bcryptjs';
// importamos los respositorios
import UserRepository from '../repositories/UserRepository';
import CompanyRepository from '../repositories/CompanyRepository';
// importamos los modelos
import { IUser } from '../models/user.model';
// importamos los errores
import { BadRequest } from '../utils/httpError';
// importamos los utils
import { responseBuilder } from '../utils/response-builder';
import { validateRequiredFields, isEmailValid, normalizeEmail, validatePasswordDemo, generateToken} from '../utils/validators';



// AuthService registro de administrador, login de usuarios
class AuthService {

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
        validateRequiredFields(data, ["companyName", "firstName", "firstLastName", "email", "password"]);

        //Normalizar email y validar email formato correcto
        const normalizedEmail = normalizeEmail(email);
        if (!isEmailValid(normalizedEmail)) throw BadRequest("Email invalido");

        // Validar si ya exite compañia
        const companyExists = await CompanyRepository.getCompanyByName(companyName);
        if (companyExists) throw BadRequest("La empresa ya existe");

        // validar si correo electronico  ya esta registrado
        const emailExists = await UserRepository.getUserByEmail(normalizedEmail);
        if (emailExists) throw BadRequest("El correo ya esta registrado");

        // validar longitud de contraseña
        if (!validatePasswordDemo(password)) throw BadRequest("Contraseña debil");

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
            role: "administrador", 
            company: company._id,
        };

        // crear el usuario admin
        const user = await UserRepository.createUser(userData);

        const token = generateToken(user._id.toString(), user.role, user.company?._id.toString());

        return responseBuilder(
            "Usuario administrador creado exitosamente",
            user,
            token
        );
    };

    // Login de usuarios (admin, jefe, tecnico)
    async login(email: string, password: string) {

        // validar campos requeridos
        validateRequiredFields({email, password}, ["email", "password"]);

        // Normalizar email y buscar si el email Y password esta en la BD
        const normalizedEmail = normalizeEmail(email);
        const user = await UserRepository.getUserByEmail(normalizedEmail);
        if (!user) throw BadRequest("Email o contraseña incorrecta.");

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) throw BadRequest("Email o contraseña incorrecta");

        const token = generateToken(user._id.toString(), user.role, user.company?._id.toString() as string);
        
        return responseBuilder(
            "Inicio de sesion exitoso",
            user,
            token
        );
    }; 
    
    

   
};

export default new AuthService();