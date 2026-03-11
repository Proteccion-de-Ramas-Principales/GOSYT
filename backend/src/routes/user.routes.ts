import express from "express";
import { Request, Response } from "express";
import { AuthenticateToken, VerifyRole } from "../middlewares/authMiddleware";
import { checkSubscription } from "../middlewares/checkSubsCription";
import { userController } from "../controllers/user.controller";

const routerUser = express.Router();

/**
 * @route POST /gosyt/users/register-employee
 * @desc El Owner crea un nuevo empleado (Jefe o Técnico)
 * @access Private (Owner)
 */
routerUser.post(
    "/register-employee", 
    AuthenticateToken, 
    checkSubscription, 
    VerifyRole("owner"), 
    (req: Request, res: Response, next) => userController.createUserByAdmin(req, res, next)
);

/**
 * @route PUT /gosyt/users/:id
 * @desc Actualizar perfil (Owner/Jefe a cualquiera, Empleado a sí mismo)
 * @access Private
 */
routerUser.put(
    "/:id", 
    AuthenticateToken, 
    checkSubscription, 
    (req: Request, res: Response, next) => userController.updateUser(req, res, next)
);

/**
 * @route GET /gosyt/users/company/:companyId
 * @desc Obtener empleados de la empresa
 * @access Private (Owner/Jefe)
 */
routerUser.get(
    "/company/:companyId", 
    AuthenticateToken, 
    checkSubscription, 
    VerifyRole("owner", "jefe"), 
    (req: Request, res: Response, next) => userController.getAllUserByCompany(req, res, next)
);

/**
 * @route DELETE /gosyt/users/:id
 * @desc Eliminar empleado
 * @access Private (Owner)
 */
routerUser.delete(
    "/:id", 
    AuthenticateToken, 
    checkSubscription, 
    VerifyRole("owner"), 
    (req: Request, res: Response, next) => userController.deleteUser(req, res, next)
);

export default routerUser;
