import express from 'express';
import UsuarioControllers from '../controllers/registrer.login.Controllers.js';
import fileUpload from 'express-fileupload';

const routerRegisterLogin = express.Router();




// Ruta para registrar un nuevo usuario
routerRegisterLogin.post('/register', fileUpload({
    useTempFiles:true,
    tempFileDir:'./uploads',
}), UsuarioControllers.registrar);
// Ruta para iniciar sesión
routerRegisterLogin.post('/login', UsuarioControllers.login);


export default routerRegisterLogin;