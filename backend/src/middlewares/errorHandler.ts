import { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError";
import dotenv from "dotenv";

dotenv.config();


// Middleware Global de manejo de errores
export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
    // Si el error es de tipo AppError (error controlado), usa su statusCode y message
    // Si no lo es, usa 500 y un mensaje genérico
    let statusCode = err.statusCode || 500;
    let message = err.message || "Error de servidor";

    // Errores de moongose (castError) -> cuando un objectId no es valido 
    if (err.name == "CastError") {
        statusCode = 400;
        message = `ID invalido: ${err.value}`;
    }

    // Errores de moongose validacion de Schemas 
    else if (err.name == "ValidationError") {

        const errors = Object.values(err.errors).map((el: any) => el.message);
        statusCode = 400;
        message = `Error de validacion: ${errors.join(".")}`;

    }

    // Error de duplicado (código MongoDB: 11000)
    else if (err.code === 11000) {
        const field = Object.keys(err.keyValue);
        statusCode = 400;
        message = `Ya existe un registro con ese ${field}`;
    }

    //JWT inválido o expirado
    else if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Token inválido o corrupto. Por favor inicia sesión nuevamente.";
    }

    else if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Token expirado. Inicia sesión otra vez.";
    }

    // Error de conexión con MongoDB
    else if (err.name === "MongoNetworkError") {
        statusCode = 503;
        message = "No se puede conectar con la base de datos.";
    }

    //Error personalizado (AppError)
    else if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
    }

    // Cualquier otro error no controlado
    else {
        console.error("🔥 Error no controlado:", err);
    }



    //Log detallado en consola (solo en desarrollo)
    if (process.env.NODE_ENV == "development") {
        console.error("📍 Ruta:", req.path);
        console.error("🧩 Método:", req.method);
        console.error("🧠 Stack:", err.stack);
    }

    // Log interno del servidor (para test)
    console.log("🔥 Error capturado", {
        message: err.message,
        stack: err.stack,
        path: req.path, // para saber qué ruta falló
        method: req.method,
    });

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV == "development" && {
            stack: err.stack,
            path: req.path,
            method: req.method,
        })
    });

};