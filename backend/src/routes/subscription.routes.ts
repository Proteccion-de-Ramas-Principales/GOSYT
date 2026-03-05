import express from "express";
import { Request, Response } from "express";
import { AuthenticateToken } from "../middlewares/authMiddleware";
import { VerifyRole } from "../middlewares/authMiddleware";

import subscriptionControllerPg from "../controllers/subscription.Controllers";

const routerSubscription = express.Router();

//Obtener suscripcion por id de empresa
routerSubscription.get("/get-subscription", AuthenticateToken, VerifyRole("owner", "jefe"), (req: Request, res: Response, next) => subscriptionControllerPg.getSubcriptionByCompanyId(req, res, next));



export default routerSubscription;