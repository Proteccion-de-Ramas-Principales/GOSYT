import express from "express";
import { Request, Response, NextFunction } from "express";
import { AuthenticateToken, VerifyRole } from "../middlewares/authMiddleware";
import { superAdminController } from "../controllers/superAdmin.controller";

const routerSuperAdmin = express.Router();

// Todas las rutas del SuperAdmin requieren:
// 1. AuthenticateToken  → JWT válido
// 2. VerifyRole('superadmin') → Solo el rol superadmin puede entrar

// GET /gosyt/superadmin/leads — Ver todos los leads verificados
routerSuperAdmin.get(
    "/leads",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.getLeads(req, res, next)
);

// POST /gosyt/superadmin/leads/approve — Aprobar lead y enviar Magic Link
routerSuperAdmin.post(
    "/leads/approve",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.approveLead(req, res, next)
);

// POST /gosyt/superadmin/leads/reject — Rechazar lead
routerSuperAdmin.post(
    "/leads/reject",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.rejectLead(req, res, next)
);

//DELETE /gosyt/superadmin/leads/delete/:id
routerSuperAdmin.delete(
    "/leads/deleted/:id",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.deletedLead(req, res, next)

)

export default routerSuperAdmin;
