import express from 'express';
import 'dotenv/config';
import multer from 'multer';
// import routerRegisterLoginDemo from './routes/registre.login.demo.routes.js';
// import routeOrdenesTareasDemo from './routes/orden.Tarea.routes.js';
// import routeEmpleado from './routes/empleado.routes.js';
// import routeEvidence from './routes/evidence.routes.js';
// import routeMessage from './routes/message.routes.js';
import routeAuth from './routes/auth.routes.js';
import bodyParser from 'body-parser';
import cors from 'cors';
import dbClient from './config/dbClient.js';
import dotenv from 'dotenv';



dotenv.config();
const app = express();
const uploadMulter = multer();
app.use(express.json());
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// registro de admin y inicios de sesion usuarios 
app.use('/gosyt', uploadMulter.none(), routeAuth);

// registro e inicio de sesion Demo
//app.use('/usuario', routerRegisterLoginDemo );

// // rutas del jefe
// app.use('/orden-tarea', routeOrdenesTareasDemo);
// // Rutas de empleado
// app.use('/empleado', routeEmpleado);
// // Rutas de evidencia y mensajes
// app.use('/evidence', routeEvidence);
// app.use('/message', routeMessage);

try{
    const PORT = process.env.PORT || 4000;
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server is running on port ${PORT}`);
    });
}catch(err){
    console.log(err);
}

process.on('SIGINT', async()=>{
    dbClient.cerrandoBD();
    process.exit(0);
})