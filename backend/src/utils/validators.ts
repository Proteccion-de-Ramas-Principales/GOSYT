import dotenv from "dotenv";
import crypto from "crypto";
import Jwt  from "jsonwebtoken";
import { BadRequest } from "./httpError";
import { uploadImageFromBuffer } from "../services/postgreSQL/cloudinay.service";


dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "default_refresh_secret";


// validar campos requeridos
export const validateRequiredFields = (
    fields: Record<string, any>,
    fieldNames: string[],
): void => {

    const missingFields: string[] = [];

    for ( const fieldName of fieldNames){
        const value = fields[fieldName];
        
        if(!value || (typeof value === 'string' && value.trim() === '')){

            missingFields.push(fieldName);
        }
    }

    if(missingFields.length > 0){
        throw BadRequest(`Faltan campos por llenar: ${missingFields.join(", ")}`)
    }
}

// normalizar email
export const normalizeEmail = (email: string): string => {
    return (email || "").trim().toLocaleLowerCase();
}

// validar email
export const isEmailValid = (email: string): boolean => {
    const re = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
    return re.test(email);
}

// validar password metodo muy fuerte
export const validatePasswordStrong = (password: string): boolean => {
    const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return re.test(password);
}

// validar passwor metodo facil demo
export const validatePasswordDemo = (password: string): boolean => {
   return password.length >= 6;
}


// Generar Access Token JWT (1 hora de duración)
export const generateAccessToken = (id: string, role: string, companyId: string): string => {

    return Jwt.sign({id, role, companyId}, JWT_SECRET as string, { expiresIn: "1h"}); 

}

// Generar Refresh Token JWT (7 días de duración)
export const generateRefreshToken = (id: string, role: string, companyId: string): string => {

    return Jwt.sign({id, role, companyId}, JWT_REFRESH_SECRET as string, { expiresIn: "7d"}); 

}

//Generar token de invitacion para el registro
export const generateInvitationToken = () => crypto.randomBytes(32).toString('hex');

//Generar fecha de expiracion token de invitacion
export const generateInvitationExpirationDate = () => new Date(Date.now() + 24 * 60 * 60 * 1000);

// validar rol para jefe y tecnico 
export const isRoleJefeOrTecnico = (role: string): boolean => {
    const validRoles = ["jefe", "tecnico"];
    return validRoles.includes(role.toLowerCase()); 
}

// validar solo rol owner y jefe 
export const isRoleJefeOrOwner = (role: string): boolean => {
    const validRoles = ["owner", "jefe"];
    return validRoles.includes(role.toLowerCase());
}


// validar solo rol owner 
export const isRoleOwner = (role: string): boolean => {
    const validRoles = ["owner"];
    return validRoles.includes(role.toLowerCase());
}

// validar solo rol tecnico
export const isRoleTecnico = (role: string): boolean => {
    const validRoles = ["tecnico"];
    return validRoles.includes(role.toLowerCase());
}

// validar solo rol jefe
export const isRoleJefe = (role: string): boolean => {
    const validRoles = ["jefe"];
    return validRoles.includes(role.toLowerCase());
}



const validExtensions = ["jpg", "jpeg", "png", "gif", "webp"];

export const isValidFileExtension = (fileName: string): boolean => {
    const ex = fileName.split(".").pop()?.toLowerCase();
    return validExtensions.includes(ex || "");
}

export const sendFileToCloudinary = async (file: Express.Multer.File | undefined) => {

    if (!file ) return null;

    try {
        // si hay archivos y es un array toma el primer archivo
        const fileImage = file;

        // validar extension de la imagen
        if (!isValidFileExtension(fileImage.originalname)) throw BadRequest("Extension de archivo no valida");

        if(!fileImage.buffer) throw BadRequest("No se encontro el archivo en memoria");

        //console.log("🚀 ~ sendFileToCloudinary ~ fileImage.buffer:", fileImage.buffer); 

        const result = await uploadImageFromBuffer(fileImage.buffer);
        //console.log(" result", result);
        return { secure_url: result.secure_url, public_id: result.public_id };
        
    } catch (error) {
        console.error("Error al subir la imagen a cloudinary: ", error);
        throw BadRequest("Error al subir la imagen a cloudinary")
        
    }
}

// Validar si el rol es válido (usado en tests)
export const isRoleValid = (role: string): boolean => {
    const validRoles = ["owner", "jefe", "tecnico"];
    return validRoles.includes(role.toLowerCase());
};
