import express from 'express';
import JefeController from '../controllers/jefe.Controllers.js';
import fileUpload from 'express-fileupload';
import { authenticateToken } from './authMiddleware.js';

// Crear una instancia de Router
const routeJefe = express.Router();

// Rutas de jefe
routeJefe.post('/create', fileUpload({
    useTempFiles: true,
    tempFileDir: './uploads',
}), JefeController.create);





export default routeJefe;