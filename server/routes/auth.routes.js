import express  from "express";
import { check } from "express-validator";
import { registerAdmin } from "../controllers/authController.js";

const routeAuth = express.Router();

//Registro de administrador

routeAuth.post("/register-admin", registerAdmin)


export default routeAuth;