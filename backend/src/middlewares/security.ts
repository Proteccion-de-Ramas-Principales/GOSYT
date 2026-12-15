import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';

/**
 * Cabeceras de seguridad HTTP estándar con Helmet.
 */
export const helmetMiddleware = helmet();

/**
 * Limitador para endpoints de autenticación y registro público (fuerza bruta / spam).
 */
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Demasiados intentos. Por favor intenta nuevamente en 15 minutos.',
    },
});

/**
 * Limitador para renovación silenciosa de sesión (/refresh).
 */
export const refreshLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 40,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Demasiadas solicitudes de renovación de sesión. Intenta más tarde.',
    },
});

/**
 * Limitador para captación y verificación OTP de leads públicos.
 */
export const leadsLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Demasiadas solicitudes. Por favor espera unos minutos.',
    },
});
