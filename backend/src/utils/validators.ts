import dotenv from "dotenv";
import Jwt  from "jsonwebtoken";
import { BadRequest } from "./httpError";
import { uploadImage } from "../services/cloudinay";


dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "";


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


// Generar token JWT
export const generateToken = (id: string, role: string, company: string): string => {

    return Jwt.sign({id, role, company}, JWT_SECRET as string, { expiresIn: "1d"}); 

}

// validar rol
export const isRoleValid = (role: string): boolean => {
    const validRoles = ["administrador", "jefe", "tecnico"];
    return validRoles.includes(role.toLowerCase());
}


const validExtensions = ["jpg", "jpeg", "png", "gif", "webp"];

export const isValidFileExtension = (fileName: string): boolean => {
    const ex = fileName.split(".").pop()?.toLowerCase();
    return validExtensions.includes(ex || "");
}

export const sendFileToCloudinary = async (files: any | undefined) => {

    if (!files || !files.avatar) return null;

    try {
        // si hay archivos y es un array toma el primer archivo
        const fileImage = Array.isArray(files.avatar) ? files.avatar : [files.avatar];
        const file = fileImage[0];

        // validar extension de la imagen
        if (!isValidFileExtension(file.name)) throw BadRequest("Extension de archivo no valida");
        const filePath = file.tempFilePath || file.path;
        // test
        console.log("Archivo a subir: ", filePath);

        if(!filePath) throw BadRequest("No se encontro el archivo");

        const result = await uploadImage(filePath);

        // test 
        console.log("Resultado de la subida: ", result);

        return { secure_url: result.secure_url, public_id: result.public_id };
        
    } catch (error) {
        console.log("Error al subir la imagen a cloudinary: ", error);
        throw BadRequest("Error al subir la imagen a cloudinary")
        
    }
}




