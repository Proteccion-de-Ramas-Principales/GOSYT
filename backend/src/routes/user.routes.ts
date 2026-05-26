import express, { NextFunction } from "express";
import multer from "multer";
import { Request, Response } from "express";
import { AuthenticateToken, VerifyRole } from "../middlewares/authMiddleware";
import { checkSubscription } from "../middlewares/checkSubscription";
import { userController } from "../controllers/user.controller";



const routerUser = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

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
 * @route POST /gosyt/users/bulk-upload
 * @desc El owner o jefe crea una carga masiva de usuarios mediante un archivo excel
 * @acces Private (owner, jefe)
 */
routerUser.post(
    "/bulk-upload",
    AuthenticateToken,
    checkSubscription,
    VerifyRole("owner", "supervisor"),
    upload.single("file"),
    (req: Request, res: Response, next: NextFunction) => userController.createBulkUsers(req, res, next)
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
    VerifyRole("owner", "supervisor", "tecnico"),
    upload.single("avatar"),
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
    VerifyRole("owner", "supervisor"),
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
