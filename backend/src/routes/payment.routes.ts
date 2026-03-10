import express, { Request, Response, NextFunction } from "express";
import { AuthenticateToken, VerifyRole } from "../middlewares/authMiddleware";


import PaymentControllerpg from "../controllers/payment.controller";


const routerPayment = express.Router();

//Crear session de checkout-pago
routerPayment.post("/create-checkout-session", AuthenticateToken, VerifyRole("owner"), (req:Request, res:Response, next:NextFunction) => PaymentControllerpg.createCheckoutSession(req, res, next));

//Crear webhook
routerPayment.post("/webhook", express.raw({type: 'application/json'}), (req: Request, res: Response, next: NextFunction) => PaymentControllerpg.webhook(req, res, next));


export default routerPayment;