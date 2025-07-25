import express from 'express';
import authenticateToken from '../routes/authMiddleware.js';
import ordenesTareas from '../controllers/orden.Tarea.js';



const routerOrdenesTareas = express.Router();


// Ruta para crear una nueva orden de tarea
routerOrdenesTareas.post('/create',  ordenesTareas.createOrdenTarea);




export default routerOrdenesTareas;
