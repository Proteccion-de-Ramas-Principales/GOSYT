// import  express from "express";
// import { controllerEvidence, getEvidence } from "../controllers/evidencia.Controllers.js";
// import fileUpload from "express-fileupload";
// import authenticateToken  from "./authMiddleware.js";

// // Crear una instancia de Router
// const routeEvidence = express.Router();

// //configuración de fileUpload
// routeEvidence.use(fileUpload({
//     useTempFiles: true,
//     tempFileDir: './uploads',
// }));


// //Rutas de evidencia
// routeEvidence.post('/postevidence', authenticateToken, controllerEvidence);
// // Ruta para obtener evidencia
// routeEvidence.get('/getevidence', authenticateToken, getEvidence);


// // Exportar la ruta
// export default routeEvidence;