// import express from 'express';
// import EmpleadoController from '../controllers/empleado.Controllers.js';
// import fileUpload from 'express-fileupload';
// import authenticateToken  from './authMiddleware.js';
// import empleadoControllers from '../controllers/empleado.Controllers.js';

// // Crear una instancia de Router
// const routeEmpleado = express.Router();

// // Rutas de usuarios
// routeEmpleado.post('/create',  fileUpload({
//     useTempFiles:true,
//     tempFileDir:'./uploads',
//     }), EmpleadoController.create);

// // Ruta de login
// routeEmpleado.post('/login', EmpleadoController.login);  

// routeEmpleado.get('/perfil', authenticateToken,  EmpleadoController.getPerfil);

// routeEmpleado.get('/', EmpleadoController.getAll);

// routeEmpleado.get('/:id', EmpleadoController.getOne);

// routeEmpleado.get('/filter/:nombre', EmpleadoController.getFilter)

// routeEmpleado.put('/:id', fileUpload({
//     useTempFiles:true,
//     tempFileDir:'./uploads',
//     }), EmpleadoController.update);

// routeEmpleado.delete('/:id', EmpleadoController.delete);


// // Ruta para obtener las órdenes de tarea asignadas al empleado autenticado
// routeEmpleado.get('/ordenes/:email',  EmpleadoController.getOrdenesTareas);



// export default routeEmpleado;