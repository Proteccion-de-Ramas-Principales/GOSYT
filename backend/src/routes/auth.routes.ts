import express from "express";
import { Request, Response } from "express";
import { AuthenticateToken, VerifyRole } from "../middlewares/authMiddleware";
import { checkSubscription } from "../middlewares/checkSubsCription";
import { authController } from "../controllers/auth.Controller";
import { userController } from "../controllers/user.controller";





const routeAuth = express.Router();

//Registro de administrador owner con empresa y suscripcion
routeAuth.post("/register-owner", (req: Request, res: Response, next) => authController.registerOwnerAndCompany(req, res, next));

// Inicio de sesion (Adm owner, jefes, tecnicos)
routeAuth.post("/login-users", (req: Request, res: Response, next) => authController.login(req, res, next));


// Rutas con verificacion de roles y authenticacion jwt

// Ruta Admin Crea Usuarios(empleados: Jefes, Tecnicos)
routeAuth.post("/register-user", AuthenticateToken, checkSubscription, VerifyRole("owner"), (req: Request, res: Response, next) => userController.createUserByAdmin(req, res, next));

// Update de user
routeAuth.put("/update-user/:id", AuthenticateToken, checkSubscription, VerifyRole("owner", "jefe"), (req: Request, res: Response, next) => userController.updateUser(req, res, next));


// Ruta para obtener todos los empleados de una empresa
routeAuth.get("/users-company/:companyId", AuthenticateToken, checkSubscription, VerifyRole("owner"), (req: Request, res: Response, next) => userController.getAllUserByCompany(req, res, next));

// Ruta para eliminar un usuario (Empleado: Jefe, Tecnico)
routeAuth.delete("/delete-user/:id", AuthenticateToken, checkSubscription, VerifyRole("owner"), (req: Request, res: Response, next) => userController.deleteUser(req, res, next))

// Rutas con verificacion de roles y authenticacion jwt
routeAuth.get("/jefe", VerifyRole("jefe"), (_req: Request, res: Response) => {
    res.json({ message: "binevenido jefe" })
});

// Rutas con verificacion de roles y authenticacion jwt
routeAuth.get("/adm", VerifyRole("tecnico"), (_req: Request, res: Response) => {
    res.json({ message: "binevenido tecnico" })
})






export default routeAuth;