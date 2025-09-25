import express from 'express';
import UsuarioDemoControllers from '../controllers/regis.log.demo.Controllers.js';
import fileUpload from 'express-fileupload';

const routerRegisterLoginDemo = express.Router();




// Ruta para registrar un nuevo usuarioDEmo
routerRegisterLoginDemo.post('/registrodemo', fileUpload({
    useTempFiles:true,
    tempFileDir:'./uploads',
}), UsuarioDemoControllers.registrar);
// Ruta para iniciar sesión
routerRegisterLoginDemo.post('/logindemo', UsuarioDemoControllers.login);


export default routerRegisterLoginDemo;