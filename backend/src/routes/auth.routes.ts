import express from "express";
import { Request, Response } from "express";
import { AuthenticateToken } from "../middlewares/authMiddleware";
import { authController } from "../controllers/auth.Controller";

const routeAuth = express.Router();

//Registro de administrador owner con empresa y suscripcion
routeAuth.post("/register-owner", (req: Request, res: Response, next) => authController.registerOwnerAndCompany(req, res, next));

//Validar token de invitacion
routeAuth.get("/validate-token", (req: Request, res: Response, next) => authController.validateInvitationToken(req, res, next)); 

// Inicio de sesion (Adm owner, jefes, tecnicos)
routeAuth.post("/login-users", (req: Request, res: Response, next) => authController.login(req, res, next));

// Refrescar token
routeAuth.post("/refresh", (req: Request, res: Response, next) => authController.refresh(req, res, next));

// Cerrar sesión (limpia cookie httpOnly de refreshToken)
routeAuth.post("/logout", (req: Request, res: Response, next) => authController.logout(req, res, next));

// Obtener mi perfil (para refrescar datos)
routeAuth.get("/me", AuthenticateToken, (req: Request, res: Response, next) => authController.getMe(req, res, next));

export default routeAuth;