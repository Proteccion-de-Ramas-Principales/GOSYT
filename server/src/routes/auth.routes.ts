import express  from "express";
import { authController} from "../controllers/authController";


const routeAuth = express.Router();

//Registro de administrador
routeAuth.post("/register-admin", (req, res, next) => authController.registerAdmin(req, res, next))

// Inicio de sesion (Adm, jefes, tecnicos)
routeAuth.post("/login-users", (req, res, next) => authController.login(req, res, next) );


export default routeAuth;