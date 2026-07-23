import { NextFunction, Response, Request } from "express";
import { SubscriptionPg } from "../models/postgreSQL/Subscription.pg";
import { BadRequest, Forbidden} from "../utils/httpError";

//Middleware para verificar si una empresa tiene una suscripcion valida activa.
export const checkSubscription = async (req: Request, _res: Response, next: NextFunction) => {

    try {

        const companyId = Number((req as any).user?.companyId);

        if(!companyId) throw BadRequest("No se encontro la empresa");

        const subscription = await SubscriptionPg.findOne({where: {companyId}});

        if(!subscription) throw BadRequest("No se encontro la suscripcion");

        const currentDate = new Date();
        const endDate = new Date(subscription.expiresAt!);

        if(currentDate > endDate){
            subscription.status = "expired";
            await subscription.save();
        }

        if(subscription.status === "expired" || subscription.status === "canceled")  throw Forbidden("La suscripcion ha expirado, por favor renueve su suscripcion");

        return next();
        
    } catch (error) {
        return next(error);
    }
}
export default checkSubscription;
