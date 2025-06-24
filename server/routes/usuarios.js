import express from 'express';
import usersController from '../controllers/user.js';
import { controllerEvidence } from '../controllers/EvidenciaControllers.js';

const route = express.Router();
import fileUpload from 'express-fileupload';
import { authenticateToken } from './authMiddleware.js';


route.post('/create',  fileUpload({
    useTempFiles:true,
    tempFileDir:'./uploads',
    }), usersController.create);

//authMiddleware    

route.post('/login', usersController.login);  

route.post('/evidence',authenticateToken, fileUpload({
    useTempFiles:true,
    tempFileDir:'./uploads',
    }), controllerEvidence);


route.get('/perfil',  authenticateToken, usersController.getPerfil);

route.get('/', usersController.getAll);

route.get('/:id', usersController.getOne);

route.get('/filter/:nombre', usersController.getFilter)

route.put('/:id', fileUpload({
    useTempFiles:true,
    tempFileDir:'./uploads',
    }), usersController.update);

route.delete('/:id', usersController.delete);

export default route;

