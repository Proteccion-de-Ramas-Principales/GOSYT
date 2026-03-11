// contollers se creara usuarios de empleados

import { Request, Response, NextFunction } from "express";
import userServicePg from "../services/user.services.postg";


class UserController {

    // Crear empleado por admin
    async createUserByAdmin(req: Request, res: Response, next: NextFunction) {

        try {
            const data = req.body;
            const companyId = Number((req as any).user.companyId);
            const file = req.files;

            const result = await userServicePg.createEmployee(data, companyId, file);
            res.status(201).json(result);
        } catch (error: any) {
            next(error);
        }

    }

    // Actualizar usuario - PUT /update-user/:id
    async updateUser(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const data = req.body;
            const files = req.files;
            const currentUser = (req as any).user;

            const result = await userServicePg.updateEmployee(id, data, files, currentUser);
            res.status(200).json(result);
        } catch (error: any) {
            next(error);
        }
    }

    // Obtener todos los empleados de una empresa - GET /users-company/:companyId
    async getAllUserByCompany(req: Request, res: Response, next: NextFunction) {
        try {
            const companyId = Number(req.params.companyId);
            const result = await userServicePg.getAllEmployees(companyId);
            res.status(200).json(result);
            
        } catch (error: any) {
            next(error);
        }
    }

    // Eliminar usuario (empleado: jefe, tecnico) - DELETE /delete-user/:id
    async deleteUser(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const result = await userServicePg.deleteEmployee(id);
            res.status(200).json(result);
        } catch (error: any) {
            next(error);
        }
    }
}

export const userController = new UserController();