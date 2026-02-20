
import { CompanyPg } from '../models/pg/Company.pg';
import { UserPg } from '../models/pg/User.pg';
import sequelize from '../config/dbPostgres';
import { responseBuilder } from '../utils/response-builder';
import { validateRequiredFields, isEmailValid, normalizeEmail, validatePasswordDemo, generateToken} from '../utils/validators';
import { BadRequest } from '../utils/httpError';
import bcrypt from 'bcryptjs';


// AuthService registro de administrador, login de usuarios
class AuthService {

    //Registro de administrador
    async registerOwner(data: any) {

        const {
            nameCompany,
            firstName,
            secondName,
            firstLastName,
            secondLastName,
            email,
            password,
        } = data;

        //validacion de campos
        validateRequiredFields(data, ["nameCompany", "firstName", "firstLastName", "email", "password"]);

        //Normalizar email y validar email formato correcto
        const normalizedEmail = normalizeEmail(email);
        if (!isEmailValid(normalizedEmail)) throw BadRequest("Email invalido");

        // Validar si ya exite compañia
        const companyExists = await CompanyPg.findOne({ where: { nameCompany}});
         if (companyExists) throw BadRequest("La empresa ya existe");

        // validar si correo electronico  ya esta registrado
        const emailExists = await UserPg.findOne({ where: {email}});
        if (emailExists) throw BadRequest("El correo ya esta registrado");

        // validar longitud de contraseña
        if (!validatePasswordDemo(password)) throw BadRequest("Contraseña debil");

        // seguir a haseas la contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Iniciar transaccion
        const t = await sequelize.transaction();

        try {

            // 1.Crear empresa
            const company = await CompanyPg.create(
                {nameCompany},
                {transaction: t}
            );

            // 2. Crear Usuario (Como es el dueño de la empresa con el id de la empresa)
            const user = await UserPg.create({
                firstName,
                secondName,
                firstLastName,
                secondLastName,
                email: normalizedEmail,
                passwordHash: hashedPassword,
                role: "owner",
                companyId: company.id,
            }, {transaction: t});

            await t.commit(); // confirma la transaccion


            // Generar token
            const token = generateToken(
                user.id.toString(),
                user.role,
                company.id.toString()
            )

            return responseBuilder(
                "Empresa registrada exitosamente",
                user,
                token
            );
            
        } catch (error) {

            await t.rollback();
            throw error;
            
        }       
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