// contollers se creara usuarios de empleados

import { Request, Response, NextFunction } from "express";
import authServices from "../services/auth.services";
import userServices from "../services/user.services";


class UserController {

    // Crear empleado por admin
    async createUserByAdmin(req: Request, res: Response, next: NextFunction) {

        try {
            const adminId = (req as any).user._id;
            const companyId = (req as any).user.company._id;
            const file = req.files;

            const result = await authServices.createUserByAdmin(req.body, adminId, companyId, file);
            res.status(201).json(result);
            console.log("dastos recibidos del servidor: ", result)
        } catch (error: any) {
            next(error);
        }

    }

    // obtener todos los empleados de una empresa
    async getAllUserByCompany(req: Request, res: Response, next: NextFunction) {
        try {
            const companyId = (req as any).params.companyId;
            console.log("id de la empresa desde el controller:", companyId)
            const result = await userServices.getAllUsersByCompany(companyId);
            res.status(200).json({ result });
            console.log("resultado", result);
        } catch (error: any) {
            next(error);
        }
    }

    // Eliminar usuario (empleado: jefe, tecnico)
    async deleteUser(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).params.id;
            const result = await userServices.deleteUser(userId);
            res.status(200).json({ result });
            console.log("usuario eliminado:", result)
        } catch (error: any) {
            next(error);
        }
    }
}

export const userController = new UserController();