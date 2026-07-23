import { Request, Response, NextFunction  } from "express";
import { leadService } from "../../services/mongoDB/lead.service";

class LeadController {

    async registerLead(req:Request, res:Response, next: NextFunction){
        const {
            nombre,
            correo,
            codigoPais,
            celular,
            empresa, 
        } = req.body;
        try {
            const result = await leadService.registerLead({
                nombre,
                correo,
                codigoPais,
                celular,
                empresa
            });
            res.status(201).json(result);
        } catch (error) {
            next(error); 
        }
    }
    
    async verifyLead(req: Request, res: Response, next:NextFunction){
        const {
            correo,
            codigo,
        } = req.body;
        try {
            const result = await leadService.verifyLead({
                correoDestino: correo,
                codigo,
            });
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async resendVerificationCode(req: Request, res: Response, next: NextFunction){
        const {
            correo
        } = req.body;

        try {
            const result = await leadService.resendVerificationCode({
                correoDestino: correo
            });
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }
}

export  const leadController = new LeadController();