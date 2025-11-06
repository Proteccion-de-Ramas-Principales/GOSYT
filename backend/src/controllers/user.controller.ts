// contollers se creara usuarios de empleados

import { Request, Response, NextFunction } from "express";
import authServices from "../services/auth.services";


class UserController {

    async createUserByAdmin (req: Request, res:Response, nex: NextFunction){

        try {
            const adminId = (req as any).user._id;
            const companyId = (req as any).user.company._id;

            const result = await authServices.createUserByAdmin(req.body, adminId, companyId);
            res.status(201).json({result});
            console.log("dastos recibidos del servidor: ", result)
        } catch (error: any) {
            nex(error);
        }

    }
}

export const userController = new UserController();