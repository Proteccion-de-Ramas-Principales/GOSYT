    import express  from "express";
    import { authController} from "../controllers/authController";
    import {uploadImage} from '../services/cloudinay'
    import fileUpload from 'express-fileupload'


    const routeAuth = express.Router();

    //Registro de administrador
    routeAuth.post("/register-admin", (req, res, next) => authController.registerAdmin(req, res, next))

    // Inicio de sesion (Adm, jefes, tecnicos)
    routeAuth.post("/login-users", (req, res, next) => authController.login(req, res, next) );

    // Update de user
    routeAuth.put("/update-user/:id", (req, res, next) => authController.updateUser(req, res, next) )



    export default routeAuth;