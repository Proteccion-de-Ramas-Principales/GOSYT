import express from 'express';
import usersController from '../controllers/user.Controllers.js';
import fileUpload from 'express-fileupload';
import { authenticateToken } from './authMiddleware.js';

// Crear una instancia de Router
const routeUsers = express.Router();

// Rutas de usuarios
routeUsers.post('/create',  fileUpload({
    useTempFiles:true,
    tempFileDir:'./uploads',
    }), usersController.create);

// Ruta de login
routeUsers.post('/login', usersController.login);  

routeUsers.get('/perfil', authenticateToken,  usersController.getPerfil);

routeUsers.get('/', usersController.getAll);

routeUsers.get('/:id', usersController.getOne);

routeUsers.get('/filter/:nombre', usersController.getFilter)

routeUsers.put('/:id', fileUpload({
    useTempFiles:true,
    tempFileDir:'./uploads',
    }), usersController.update);

routeUsers.delete('/:id', usersController.delete);

export default routeUsers;

