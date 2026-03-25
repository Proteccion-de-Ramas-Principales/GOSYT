import express from 'express';
import { AuthenticateToken, VerifyRole } from '../middlewares/authMiddleware';
import { checkSubscription } from '../middlewares/checkSubsCription';
import { workOrderController } from '../controllers/workOrder.controller';


const routerOrders = express.Router();

// ─────────────────────────────────────────────────────────
//  Rutas de Órdenes de Trabajo
//
//  TODO: para cada ruta debes decidir:
//    1. ¿Qué método HTTP corresponde? (GET, POST, PATCH, DELETE)
//    2. ¿Qué roles tienen acceso?
//
//  Pattern de cada ruta (mira user.routes.ts como referencia):
//    router.METHOD("/ruta", AuthenticateToken, checkSubscription, VerifyRole("rol1","rol2"), controller)
//
//  IMPORTANTE: En Express el ORDER de las rutas importa.
//  La ruta /my debe ir ANTES de /:id porque Express las evalúa de arriba a abajo.
//  Si /:id va primero, Express interpretará "my" como un id y fallará.
// ─────────────────────────────────────────────────────────

// 1: POST /gosyt/orders → crear orden (¿quién puede crear? ¿el técnico también?)
routerOrders.post("/create", AuthenticateToken, checkSubscription, VerifyRole("owner", "jefe"), (req, res, next) => workOrderController.createOrder(req, res, next));

// 2: GET /gosyt/orders/my → técnico ve sus órdenes
// ← Esta debe ir ANTES de /:id (explica por qué en tu examen)
routerOrders.get("/my", AuthenticateToken, checkSubscription, VerifyRole("tecnico"), (req, res, next) => workOrderController.getMyOrders(req, res, next));

// 3: GET /gosyt/orders/company/:companyId → owner/jefe ve todas las ordenes de su empresa
routerOrders.get("/company/:companyId", AuthenticateToken, checkSubscription, VerifyRole("owner", "jefe"), (req, res, next) => workOrderController.getCompanyOrders(req, res, next));

// 4: PATCH /gosyt/orders/:id/assign → asignar técnico (¿quién asigna?)
routerOrders.patch("/:id/assign", AuthenticateToken, checkSubscription, VerifyRole("owner", "jefe"), (req, res, next) => workOrderController.assignTechnician(req, res, next));

// 5: PATCH /gosyt/orders/:id/status → cambiar estado (¿todos los roles?)
routerOrders.patch("/:id/status", AuthenticateToken, checkSubscription, VerifyRole("owner", "jefe", "tecnico"), (req, res, next) => workOrderController.updateStatus(req, res, next));

// 6: DELETE /gosyt/orders/:id → eliminar orden (¿solo owner?)
routerOrders.delete("/delete/:id", AuthenticateToken, checkSubscription, VerifyRole("owner", "jefe"), (req, res, next) => workOrderController.deleteOrder(req, res, next));

export default routerOrders;
