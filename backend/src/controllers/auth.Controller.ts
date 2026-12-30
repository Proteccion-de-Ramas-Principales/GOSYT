
// Reglas:
// Solo se registra un administrador la primera vez.
// Cuando se crea un administrador, también se crea una nueva empresa.
// Los demás usuarios (jefe, técnico) serán creados desde el panel del admin.
// Cada usuario pertenece a una sola empresa (company).

import { Request, Response, NextFunction } from "express";
import authServices from "../services/postgreSQL/auth.service";
import { leadService } from "../services/mongoDB/lead.service";
import { Unauthorized } from "../utils/httpError";
import { responseBuilder } from "../utils/responseBuilder";

export const getRefreshCookieOptions = (
    nodeEnv: string | undefined = process.env.NODE_ENV,
    frontendUrl: string | undefined = process.env.FRONTEND_URL
) => {
    const normalizedEnv = (nodeEnv || "").trim().toLowerCase();
    const isProd = normalizedEnv === "production";
    const isStagingHttps =
        normalizedEnv === "staging" &&
        (frontendUrl || "").trim().toLowerCase().startsWith("https://");
    const useCrossSiteHttps = isProd || isStagingHttps;

    return {
        httpOnly: true,
        secure: useCrossSiteHttps, // Obligatorio con sameSite: "none" en HTTPS (Vercel + Railway/Staging)
        sameSite: (useCrossSiteHttps ? "none" : "lax") as "none" | "lax",
        path: "/gosyt/refresh",
    };
};

// Controlador de registro y login
class AuthController {
    // Registro de administrador y empresa
    async registerOwnerAndCompany(req: Request, res: Response, next: NextFunction) {
        try {

            const result = await authServices.registerOwnerAndCompany(req.body);

            // devuelve el mensaje más los campos de resultado del servicio
            res.status(201).json(result);

        } catch (error: any) {

            next(error);
        }
    };
    // Login de todos los usuarios
    async login(req: Request, res: Response, next: NextFunction) {
        try {

            const { email, password } = req.body;

            const result = await authServices.login({ email, password });

            const refreshToken = result?.data?.refreshToken;

            if (!refreshToken) throw new Error("No se pudo generar el refresh token.");

                res.cookie("refreshToken", refreshToken, {
                    ...getRefreshCookieOptions(),
                    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
                });
            delete result.data?.refreshToken;   
            // devuelve el mensaje más los campos de resultado del servicio
            res.status(200).json(result);
        } catch (error: any) {

            next(error);

        }
    };
    // Obtener perfil actual
    async getMe(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).user.id;
            const result = await authServices.getMe(userId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
    // Refrescar token
    async refresh(req: Request, res: Response, next: NextFunction) {
        try {
            const refreshToken = req.cookies.refreshToken;

            if (!refreshToken) {
                    throw Unauthorized("Refresh token no proporcionado");
            }

            const result = await authServices.refreshToken(refreshToken);
            
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // Cerrar sesión y limpiar cookie httpOnly de refreshToken
    async logout(_req: Request, res: Response, next: NextFunction) {
        try {
            res.clearCookie("refreshToken", getRefreshCookieOptions());
            res.status(200).json(
                responseBuilder(true, "Sesión cerrada exitosamente", null)
            );
        } catch (error) {
            next(error);
        }
    }

    async validateInvitationToken(req: Request, res: Response, next: NextFunction) {
        try {
            const { token } = req.query as { token: string };
            const result = await leadService.validateInvitationToken(token);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
};
export const authController = new AuthController();
