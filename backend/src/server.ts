import dotenv from 'dotenv';
dotenv.config();

import express, { Application } from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dbClient from './config/dbClient';
import { connectPostgres } from './config/dbPostgres';
import fileUpload from 'express-fileupload';
import { errorHandler } from './middlewares/errorHandler';
import routerSubscription from './routes/subscription.routes';
import routeAuth from './routes/auth.routes';
import routerPayment from './routes/payment.routes';
import routerUser from './routes/user.routes';
import { seedPlans } from './seeds/plans.seed'; // Corregido el path



// inicializacion de express
const app: Application = express();

app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: "./uploads",
}));

// ─── CORS: permite el frontend según el entorno ───
const allowedOrigins = [
    process.env.FRONTEND_URL?.trim()|| "",     // URL de Vercel en producción
    "http://localhost:5173",             // Desarrollo local con Vite
    "http://localhost:4000",
].filter(Boolean) as string[];
 
app.use(cors({
    origin: (origin, callback) => {
        // Sin origin = requests del mismo servidor o herramientas como Postman
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS bloqueado para: ${origin}`));
        }
    },
    credentials: true,
}));

// Middleware para parsear JSON (Debe estar antes de las rutas que lo usan)
app.use(express.json());

//Ruta de payment (El webhook usa su propio raw parser internamente)
app.use('/gosyt', routerPayment);

//Rutas de admin y inicios de sesion usuarios 
app.use('/gosyt', routeAuth);

//Rutas de suscripcion
app.use('/gosyt', routerSubscription);

//Rutas de usuarios
app.use('/gosyt/users', routerUser);

//Middleware de error
app.use(errorHandler)

//Puerto
const PORT = parseInt(process.env.PORT || '4000', 10);

//Funcion para iniciar postgres
const startPostgres = async () => {
    try {
        await connectPostgres();
        await seedPlans();
    } catch (error) {
        console.error('⚠️ PostgreSQL no disponible:', error);
        // No crashear — el servidor sigue funcionando sin PG por ahora
    }
}    

startPostgres();

//Funcion para iniciar el servidor
app.listen(PORT, "0.0.0.0", () => {

    
    console.log(`✅ Server is running on port ${PORT}`);

}).on("error", (err) => {
    console.error('❌ Error starting server:', err);
    process.exit(1);
})

//Funcion para cerrar la base de datos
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
