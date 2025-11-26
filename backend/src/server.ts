import express, { Application } from 'express';
// import routerRegisterLoginDemo from './routes/registre.login.demo.routes.js';
// import routeOrdenesTareasDemo from './routes/orden.Tarea.routes.js';
// import routeEmpleado from './routes/empleado.routes.js';
// import routeEvidence from './routes/evidence.routes.js';
// import routeMessage from './routes/message.routes.js';
import routeAuth from './routes/auth.routes';
import bodyParser from 'body-parser';
import cors from 'cors';
import dbClient from './config/dbClient';
import dotenv from 'dotenv';
import fileUpload from 'express-fileupload';
import { errorHandler } from './middlewares/errorHandler';


console.log("recargando servidor")

dotenv.config();
const app: Application = express();
app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: "./uploads",
}));

app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());



// registro de admin y inicios de sesion usu 
app.use('/gosyt', routeAuth);

// registro e inicio de sesion Demo
//app.use('/usuario', routerRegisterLoginDemo );

// // rutas del jefe
// app.use('/orden-tarea', routeOrdenesTareasDemo);
// // Rutas de empleado
// app.use('/empleado', routeEmpleado);
// // Rutas de evidencia y mensajes
// app.use('/evidence', routeEvidence);
// app.use('/message', routeMessage);

app.use(errorHandler)

const PORT = parseInt(process.env.PORT || '4000', 10);

app.listen(PORT, "0.0.0.0", () => {
    console.log(`✅ Server is running on port ${PORT}`);

}).on("error", (err) => {
    console.error('❌ Error starting server:', err);
    process.exit(1);
})


process.on("SIGINT", async () => {
    try {
        await dbClient.cerrandoBD();
        console.log("🧩 Conexión a la BD cerrada correctamente");
        process.exit(0);

    } catch (err) {
        console.error("❌ Error al cerrar BD:", err);
        process.exit();
    }
})




// process.on('SIGINT', async()=>{
//     dbClient.cerrandoBD();
//     process.exit(0);
// })