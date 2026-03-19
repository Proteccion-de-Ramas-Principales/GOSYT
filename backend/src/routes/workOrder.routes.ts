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

// TODO: POST /gosyt/orders → crear orden (¿quién puede crear? ¿el técnico también?)
// routerOrders.post("/", AuthenticateToken, checkSubscription, VerifyRole(...), ...)

// TODO: GET /gosyt/orders/my → técnico ve sus órdenes
// ← Esta debe ir ANTES de /:id (explica por qué en tu examen)
// routerOrders.get("/my", ...)

// TODO: GET /gosyt/orders/company/:companyId → owner/jefe ve todas
// routerOrders.get("/company/:companyId", ...)

// TODO: PATCH /gosyt/orders/:id/assign → asignar técnico (¿quién asigna?)
// routerOrders.patch("/:id/assign", ...)

// TODO: PATCH /gosyt/orders/:id/status → cambiar estado (¿todos los roles?)
// routerOrders.patch("/:id/status", ...)

// TODO: DELETE /gosyt/orders/:id → eliminar orden (¿solo owner?)
// routerOrders.delete("/:id", ...)

export default routerOrders;
