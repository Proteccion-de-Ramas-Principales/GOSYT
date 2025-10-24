import express  from "express";
import { registerAdmin, login } from "../controllers/authController.js";

const routeAuth = express.Router();

//Registro de administrador
routeAuth.post("/register-admin", registerAdmin)

// Inicio de sesion (Adm, jefes, tecnicos)
routeAuth.post("/login-users", login );


export default routeAuth;