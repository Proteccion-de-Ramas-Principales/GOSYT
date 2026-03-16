import express, { Request, Response, NextFunction } from "express";
import { AuthenticateToken, VerifyRole } from "../middlewares/authMiddleware";


import PaymentControllerpg from "../controllers/payment.controller";


const routerPayment = express.Router();

//Crear session de checkout-pago
routerPayment.post("/payments/create-checkout-session", express.json(), AuthenticateToken, VerifyRole("owner"), (req:Request, res:Response, next:NextFunction) => PaymentControllerpg.createCheckoutSession(req, res, next));

//Crear webhook
routerPayment.post("/payments/webhook", express.raw({type: 'application/json'}), (req: Request, res: Response, next: NextFunction) => PaymentControllerpg.webhook(req, res, next));

// Obtener historial de pagos
routerPayment.get("/payments/history", AuthenticateToken, VerifyRole("owner"), (req: Request, res: Response, next: NextFunction) => PaymentControllerpg.getHistory(req, res, next));

// Obtener planes disponibles (público o autenticado)
routerPayment.get("/payments/plans", AuthenticateToken, (req: Request, res: Response, next: NextFunction) => PaymentControllerpg.getAllPlans(req, res, next));


export default routerPayment;