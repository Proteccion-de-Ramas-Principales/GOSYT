import express from "express";
import { Request, Response } from "express";
import { AuthenticateToken, VerifyRole } from "../middlewares/authMiddleware";
import { authController } from "../controllers/auth.Controller";
import { userController } from "../controllers/user.controller";





const routeAuth = express.Router();

//Registro de administrador
routeAuth.post("/register-owner", (req, res, next) => authController.registerOwner(req, res, next))

// Inicio de sesion (Adm, jefes, tecnicos)
routeAuth.post("/login-users", (req, res, next) => authController.login(req, res, next));

// Update de user
routeAuth.put("/update-user/:id", (req, res, next) => userController.updateUser(req, res, next))

// Rutas con verificacion de roles y authenticacion jwt

// Ruta Admin Crea Usuarios(empleados: Jefes, Tecnicos)
routeAuth.post("/register-user", AuthenticateToken, VerifyRole("administrador"), (req, res, next) => userController.createUserByAdmin(req, res, next));

// Ruta para obtener todos los empleados de una empresa
routeAuth.get("/users-company/:companyId", AuthenticateToken, VerifyRole("administrador"), (req: Request, res: Response, next) => userController.getAllUserByCompany(req, res, next));

// Ruta para eliminar un usuario (Empleado: Jefe, Tecnico)
routeAuth.delete("/delete-user/:id", AuthenticateToken, VerifyRole("administrador"), (req, res, next) => userController.deleteUser(req, res, next))

// Rutas con verificacion de roles y authenticacion jwt
routeAuth.get("/jefe", VerifyRole("jefe"), (_req: Request, res: Response) => {
    res.json({ message: "binevenido jefe" })
});

// Rutas con verificacion de roles y authenticacion jwt
routeAuth.get("/adm", VerifyRole("tecnico"), (_req: Request, res: Response) => {
    res.json({ message: "binevenido tecnico" })
})






export default routeAuth;