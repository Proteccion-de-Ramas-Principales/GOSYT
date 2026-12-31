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
import sequelize, { connectPostgres, shouldRunPostgresSync } from './config/dbPostgres';
import { validateEnvironmentOnStartup } from './config/envValidation';
import { verifyMigrationsOnStartup } from './migrations/startupCheck';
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
import routerHealth from './routes/health.routes';
import { seedPlans } from './seeds/plans.seed';
import { seedDemoData, shouldRunDemoSeed } from './seeds/demo.seed';
import { initSocketServer } from './sockets/socketServer';
import { helmetMiddleware, authLimiter, refreshLimiter, leadsLimiter } from './middlewares/security';
import { corsOriginValidator } from './config/cors';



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

app.use(cors({
    origin: corsOriginValidator,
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

//Healthcheck para Railway y monitoreo de servicios
app.use('/gosyt/health', routerHealth);

//Middleware de error
app.use(errorHandler)

//Puerto
const PORT = parseInt(process.env.PORT || '4000', 10);

export const closeResources = async (): Promise<void> => {
    try {
        if (httpServer.listening) {
            await new Promise<void>((resolve) => {
                httpServer.close(() => resolve());
            });
        }
    } catch (err) {
        console.error('❌ Error al cerrar servidor HTTP:', err);
    }

    try {
        await sequelize.close();
    } catch (err) {
        console.error('❌ Error al cerrar PostgreSQL:', err);
    }

    try {
        await dbClient.cerrandoBD();
        console.log('🧩 Conexión a la BD cerrada correctamente');
    } catch (err) {
        console.error('❌ Error al cerrar BD:', err);
    }
};

export const bootstrap = async (): Promise<void> => {
    const envResult = validateEnvironmentOnStartup();
    for (const warning of envResult.warnings) {
        console.warn(`⚠️ ${warning}`);
    }

    if (shouldRunPostgresSync()) {
        try {
            await connectPostgres();
            await seedPlans();
            if (shouldRunDemoSeed()) {
                await seedDemoData();
            }
        } catch (error) {
            console.error('⚠️ PostgreSQL no disponible:', error);
            // En desarrollo local se conserva la tolerancia para trabajo sin PG
        }
    } else {
        await connectPostgres();
        await verifyMigrationsOnStartup();
        await seedPlans();
    }

    // Inicializar WebSockets (debe ir antes de httpServer.listen)
    initSocketServer(httpServer);

    // Iniciar servidor (HTTP + WebSocket en el mismo puerto)
    await new Promise<void>((resolve, reject) => {
        const onError = (err: Error) => {
            httpServer.off('listening', onListening);
            reject(err);
        };
        const onListening = () => {
            httpServer.off('error', onError);
            console.log(`✅ Server is running on port ${PORT}`);
            console.log(`🔌 WebSocket server ready on ws://0.0.0.0:${PORT}`);
            resolve();
        };
        httpServer.once('error', onError);
        httpServer.once('listening', onListening);
        httpServer.listen(PORT, '0.0.0.0');
    });
};

if (require.main === module) {
    bootstrap().catch(async (error) => {
        console.error('❌ Error fatal iniciando el servidor:', error);
        await closeResources();
        process.exitCode = 1;
    });

    //Funcion para cerrar la base de datos
    process.on('SIGINT', async () => {
        await closeResources();
        process.exitCode = 0;
    });
}

export { app, httpServer };
