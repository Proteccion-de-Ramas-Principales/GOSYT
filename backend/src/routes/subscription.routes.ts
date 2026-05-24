import express from "express";
import { Request, Response } from "express";
import { AuthenticateToken, VerifyRole } from "../middlewares/authMiddleware";


import subscriptionControllerPg from "../controllers/subscription.Controllers";

const routerSubscription = express.Router();

//Obtener suscripcion por id de empresa
routerSubscription.get("/get-subscription", AuthenticateToken, VerifyRole("owner", "supervisor"), (req: Request, res: Response, next) => subscriptionControllerPg.getSubcriptionByCompanyId(req, res, next));



export default routerSubscription;