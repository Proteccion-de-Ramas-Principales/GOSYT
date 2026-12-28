import dotenv from 'dotenv';
dotenv.config();

console.log('ℹ️ [Info] NODE_OPTIONS is:', process.env.NODE_OPTIONS || 'Not Defined (Local OS Default)');

import dns from 'node:dns';
if (dns && typeof dns.setDefaultResultOrder === 'function') {
    dns.setDefaultResultOrder('ipv4first');
}

import cookieParser from 'cookie-parser';
import http from 'http';
import express, { Application } from 'express';
import cors from 'cors';
import dbClient from './config/dbClient';
import { connectPostgres } from './config/dbPostgres';
import { errorHandler } from './utils/errorHandler';
import routerSubscription from './routes/subscription.routes';
import routerLead from './routes/lead.routes';
import routeAuth from './routes/auth.routes';
import routerPayment from './routes/payment.routes';
import routerUser from './routes/user.routes';
import routerOrders from './routes/workOrder.routes';
import routerNotifications from './routes/notification.routes';
import routerSuperAdmin from './routes/superAdmin.routes';
import routerFeedback from './routes/feedback.routes';
import { seedPlans } from './seeds/plans.seed';
import { seedDemoData, shouldRunDemoSeed } from './seeds/demo.seed';
import { initSocketServer } from './sockets/socketServer';
import { helmetMiddleware, authLimiter, refreshLimiter, leadsLimiter } from './middlewares/security';



// inicializacion de express.
const app: Application = express();

// Confiar en el primer proxy (Nginx / Railway / Cloudflare) para obtener la IP real en rate-limit
app.set('trust proxy', 1);

// Cabeceras HTTP de seguridad
app.use(helmetMiddleware);

// Configurar cookie-parser
app.use(cookieParser());

// Servidor HTTP (necesario para que Socket.io comparta el mismo puerto que Express)
const httpServer = http.createServer(app);

// ─── CORS: permite el frontend según el entorno ───
const allowedOrigins = [
    (process.env.FRONTEND_URL?.trim().endsWith('/') ? process.env.FRONTEND_URL.trim().slice(0, -1) : process.env.FRONTEND_URL?.trim()) || "",     // URL de Vercel en producción
    "https://torreserver-1.tail336f63.ts.net",
    "https://gosyt.vercel.app",
    "http://localhost:5173",             // Desarrollo local con Vite
    "http://localhost:4000",
    // La Torre (192.168.40.150) — servidor de staging/desarrollo
    "http://192.168.40.150",
    "http://192.168.40.150:5173",   // Frontend dev en La Torre
    "http://192.168.40.150:4000",
    "http://192.168.40.150:4000",   // Backend directo en La Torre // Backend staging en La Torre
    // Tailscale
    "http://100.102.36.67",
    "http://100.102.36.67:4000",
    "http://100.102.36.67:5173",
].filter(Boolean) as string[];

console.log("hola")


app.use(cors({
    origin: (origin, callback) => {
        console.log("CORS Check - Origin:", origin, "Allowed:", allowedOrigins);
        // Sin origin = requests del mismo servidor o herramientas como Postman
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS bloqueado para: ${origin}`));
        }
    },
    credentials: true,
}));

//Ruta de payment (El webhook usa su propio raw parser internamente)
app.use('/gosyt', routerPayment);

// Middleware para parsear JSON (Importante: después del webhook para no interferir con el raw body)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

//Rutas de Leads (protegidas con rate limit)
app.use('/gosyt/leads', leadsLimiter, routerLead);

// Rate limit en rutas de autenticación y registro
app.use('/gosyt/login-users', authLimiter);
app.use('/gosyt/register-owner', authLimiter);
app.use('/gosyt/refresh', refreshLimiter);

//Rutas de admin y inicios de sesion usuarios 
app.use('/gosyt', routeAuth);

//Rutas de suscripcion
app.use('/gosyt', routerSubscription);

//Rutas de usuarios
app.use('/gosyt/users', routerUser);

//Rutas de órdenes de trabajo
app.use('/gosyt/orders', routerOrders);

//Rutas de notificaciones
app.use('/gosyt/notifications', routerNotifications);

//Rutas de SuperAdmin GOSYT (Panel Interno - requiere rol superadmin)
app.use('/gosyt/superadmin', routerSuperAdmin);

//Rutas de Feedback de Clientes (protegidas con rate limit)
app.use('/gosyt/feedback', leadsLimiter, routerFeedback);

//Middleware de error
app.use(errorHandler)

//Puerto
const PORT = parseInt(process.env.PORT || '4000', 10);

//Funcion para iniciar postgres
const startPostgres = async () => {
    try {
        await connectPostgres();
        await seedPlans();
        if (shouldRunDemoSeed()) {
            await seedDemoData();
        }
    } catch (error) {
        console.error('⚠️ PostgreSQL no disponible:', error);
        // No crashear — el servidor sigue funcionando sin PG por ahora
    }
}

startPostgres();

// Inicializar WebSockets (debe ir antes de httpServer.listen)
initSocketServer(httpServer);

// Iniciar servidor (HTTP + WebSocket en el mismo puerto)
httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`✅ Server is running on port ${PORT}`);
    console.log(`🔌 WebSocket server ready on ws://0.0.0.0:${PORT}`);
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
