import { Request, Response, NextFunction } from "express";
import subscriptionServicePg from "../services/subscription.service.postg";


class SubcriptionControllerPg {

    //Obtener suscripcion por id de empresa
    async getSubcriptionByCompanyId(req: Request, res:Response, next: NextFunction){
        try {
            const companyId = Number((req as any).user.companyId);

            const result = await subscriptionServicePg.getSubscriptionByCompanyId(companyId);
            res.status(200).json(result);
            
        } catch (error) {
            next(error);
        }
    }
}

const subscriptionControllerPg = new SubcriptionControllerPg();
export default subscriptionControllerPg;