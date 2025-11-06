import { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv'
import { User } from '../models/user.model';
import jwt, { JwtPayload } from 'jsonwebtoken';




dotenv.config();

interface CustomJwtPayload extends JwtPayload {
    id: String;
    role:String;
    company: string;
}

interface AuthenticatedRequest extends Request {
    user?: any
}


const JWT_SECRET = process.env.JWT_SECRET;

export  const   AuthenticateToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {


    try {
        const authHeaders = req.header("Authorization");
        console.log("headers", authHeaders)
        
        //Verificar si viene token el el header
        if(!authHeaders ) return res.status(401).json({message: "Token no proporcionado"});

        // limpiar espacio en blanco seprar beare y token
        const part = authHeaders.split(" ");
        
        // Verififacar formato correcto -> que venga dos partes y que comeince con Beare
        if(part.length != 2 || part[0] != 'Bearer') return res.status(401).json({message: "Formato de Token invalido."});

        // Obtener el token real
        const token = part[1];

        // Verificar el token y extraer los datos (id, role, company)
        const decode = jwt.verify(token, JWT_SECRET as string) as CustomJwtPayload; // forzar el tipo 

        // Busqueda de ususario en la base de datos sin la (contraseña)
        const user = await User.findById(decode.id).select("-password");

        if(!user) res.status(404).json({message:"Usuario no encontrado"});
        
        //Asignando ese usuasrio a la request
        req.user = user;

        // Pasar al sigguiente midelware o controlador
        next();
        
    } catch (error) {
        console.error('Error in authenticateToken:', error);
        return res.status(500).json({ message: 'Token expirado o invalido' });
        
    }
}


// verificar Roles = (...rolesPermitidos)

export const VerifyRole = (...rolesPermitidos: string[]) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        if(!req.user){
            res.status(401).json({messsage: "No hay usuario autenticado"});
        };

        if(!rolesPermitidos.includes(req.user.role)){
            res.status(401).json({messsage: "Acceso denegado no tienes permisos"});
        };

        next();
    };

};


 // middleware para  verifical rol 
    export  const soloJefes = (req: AuthenticatedRequest, res: Response, next: NextFunction) =>{
        if (req.user.role !== 'admin'){
            return res.status(403).json({mmesage: 'Acesso denegado, solo administradores pueden acceder a esta ruta'});
        }
        next();
    }

    export const soloEmpleados = (req: AuthenticatedRequest, res: Response, next: NextFunction) =>{
        if (req.user.role !== 'tecnico'){    
            return res.status(403).json({mmesage: 'Acesso denegado, solo administradores pueden acceder a esta ruta'});
        }       
        next();
    }
  