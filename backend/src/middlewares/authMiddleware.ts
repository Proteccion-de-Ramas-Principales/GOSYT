import dotenv from 'dotenv'
import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { UserPg } from '../models/postgreSQL/User.pg';

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;
// Estructura de los roles y sus permisos.
const ROLE_PERMISSIONS = {
    "superadmin":                         ["superadmin"],          // Rol interno GOSYT (panel de leads)
    "owner":                              ["owner"],
    "auditor":                            ["auditor"],
    "administrador":                      ["administrador"],
    "tecnico":                            ["tecnico"],
    "supervisor":                         ["supervisor", "jefe"],
    "administrador-supervisor":           ["administrador", "supervisor"],
    "administrador-auditor":              ["administrador", "auditor"],
    "administrador-supervisor-auditor":   ["administrador", "supervisor", "auditor"],
} as const;
//Definimos que "RolePermissionKey" solo puede ser una de las claves del objeto anterior.
type RolePermissionKey = keyof typeof ROLE_PERMISSIONS;
//Extendemos JwtPayLoad para agregar los datos que necesitamos del token.
interface CustomJwtPayload extends JwtPayload {
    id: string;
    role: string;
    companyId: string;
}
//Extendemos Request para poder pasar el objeto user por toda la request y sea solo ese user y no toda la request. 
export interface AuthenticatedRequest extends Request {
    user?: UserPg;
}
//Funcion para verificar que el token sea valido y que el usuario exista.
export const AuthenticateToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const authHeaders = req.header("Authorization");
        //Verificar si viene token en el header
        if (!authHeaders) return res.status(401).json({ message: "Token no proporcionado" });
        // limpiar espacio en blanco separar beare y token
        const part = authHeaders.split(" ");
        // Verificar formato correcto -> que venga dos partes y que comience con Beare
        if (part.length != 2 || part[0] != 'Bearer') return res.status(401).json({ message: "Formato de Token invalido." });
        // Obtener el token real
        const token = part[1];
        // Verificar el token y extraer los datos (id, role, companyId)
        const decode = jwt.verify(token, JWT_SECRET as string) as CustomJwtPayload; // forzar el tipo 
        // Busqueda de usuario en la base de datos sin la (contraseña)
        const user = await UserPg.findOne({ where: { id: decode.id } });
        if (!user) return res.status(404).json({ message: "Usuario no encontrado" });
        //Asignando ese usuario a la request
        req.user = user;
        // Pasar al siguiente middleware o controlador
        return next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) return res.status(401).json({ message: "Token expirado o invalido" });
        if (error instanceof jwt.JsonWebTokenError) return res.status(401).json({ message: "Token invalido" });
        console.error('Error in authenticateToken:', error);
        return res.status(500).json({ message: "Error de auntenticacion" });
    }
}

// verificar Roles = (...rolesPermitidos)
export const VerifyRole = (...rolesPermitidos: RolePermissionKey[]) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        if (!req.user) return res.status(401).json({ message: "No hay usuario autenticado" });
        // Expande cada clave a su array de roles reales y los aplana
        const allowedRoles = rolesPermitidos.flatMap(key => [...ROLE_PERMISSIONS[key]]);
        if (!allowedRoles.includes(req.user.role)) return res.status(403).json({ message: "Acceso denegado no tienes permisos" });
        return next();
    };
};
// middleware para  verifical rol de los empleados (owner)
export const soloAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (req?.user?.role !== 'owner') return res.status(403).json({ message: 'Acesso denegado, solo el dueño puede acceder' });
    return next();
}
//middleware para verificar rol de los empleados (tecnicos)
export const soloEmpleados = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (req?.user?.role !== 'tecnico') return res.status(403).json({ message: 'Acesso denegado, solo tecnicos pueden acceder a esta ruta' });
    return next();
}
