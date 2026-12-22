import express from "express";
import { Request, Response, NextFunction } from "express";
import { AuthenticateToken, VerifyRole } from "../middlewares/authMiddleware";
import { superAdminController } from "../controllers/superAdmin.controller";
import { feedbackController } from "../controllers/mongoDB/feedback.controller";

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

// POST /gosyt/superadmin/leads/request-correction — Solicitar corrección (subsanación)
routerSuperAdmin.post(
    "/leads/request-correction",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.requestLeadCorrection(req, res, next)
);

//DELETE /gosyt/superadmin/leads/delete/:id
routerSuperAdmin.delete(
    "/leads/deleted/:id",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.deletedLead(req, res, next)

)

// ── Gestión de Empresas (MVP-F12) ─────────────────────────────────

// GET /gosyt/superadmin/metrics — KPIs globales y MRR estimado
routerSuperAdmin.get(
    "/metrics",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.getMetrics(req, res, next)
);

// GET /gosyt/superadmin/companies — Listado de empresas con búsqueda y paginación
routerSuperAdmin.get(
    "/companies",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.listCompanies(req, res, next)
);

// GET /gosyt/superadmin/companies/:id — Detalle de empresa
routerSuperAdmin.get(
    "/companies/:id",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.getCompanyDetail(req, res, next)
);

// PATCH /gosyt/superadmin/companies/:id/subscription — Asignar plan o extender vigencia manualmente
routerSuperAdmin.patch(
    "/companies/:id/subscription",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.updateCompanySubscription(req, res, next)
);

// PATCH /gosyt/superadmin/companies/:id/status — Suspender o reactivar empresa
routerSuperAdmin.patch(
    "/companies/:id/status",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.toggleCompanyStatus(req, res, next)
);

// DELETE /gosyt/superadmin/companies/:id — Destrucción total en cascada (PG + Mongo + Cloudinary)
routerSuperAdmin.delete(
    "/companies/:id",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        superAdminController.destroyCompany(req, res, next)
);

// ── Gestión de Feedback de Clientes ─────────────────────────────────

// GET /gosyt/superadmin/feedback — Listar sugerencias y reportes
routerSuperAdmin.get(
    "/feedback",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        feedbackController.listAllFeedback(req, res, next)
);

// PATCH /gosyt/superadmin/feedback/:id/reply — Actualizar estado y responder por correo
routerSuperAdmin.patch(
    "/feedback/:id/reply",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        feedbackController.replyFeedback(req, res, next)
);

// DELETE /gosyt/superadmin/feedback/:id — Eliminar feedback
routerSuperAdmin.delete(
    "/feedback/:id",
    AuthenticateToken,
    VerifyRole("superadmin"),
    (req: Request, res: Response, next: NextFunction) =>
        feedbackController.deleteFeedback(req, res, next)
);

export default routerSuperAdmin;
