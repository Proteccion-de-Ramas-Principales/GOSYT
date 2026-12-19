import { Request, Response, NextFunction  } from "express";
import { leadService } from "../../services/mongoDB/lead.service";

class LeadController {

    async registerLead(req:Request, res:Response, next: NextFunction){
        const {
            company,
            email,
            name,
            codeCountry,
            phoneNumber, 
        } = req.body;
        try {
            const result = await leadService.registerLead({
                company,
                email,
                name,
                codeCountry,
                phoneNumber,
            });
            res.status(201).json(result);
        } catch (error) {
            next(error); 
        }
    }
    
    async verifyLead(req: Request, res: Response, next:NextFunction){
        const {
            email,
            verificationCode,
        } = req.body;
        console.log("llego al controlador: ", req.body);
        try {
            const result = await leadService.verifyLead({
                destinationEmail: email,
                verificationCode,
            });
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async resendVerificationCode(req: Request, res: Response, next: NextFunction){
        const {
            email
        } = req.body;

        try {
            const result = await leadService.resendVerificationCode({
                destinationEmail: email,
            });
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async getCorrectionInfo(req: Request, res: Response, next: NextFunction) {
        try {
            const token = typeof req.query.token === 'string' ? req.query.token : '';
            const result = await leadService.validateCorrectionToken(token);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async submitCorrection(req: Request, res: Response, next: NextFunction) {
        try {
            const { token, name, company, codeCountry, phoneNumber } = req.body;
            const result = await leadService.submitLeadCorrection({
                token,
                name,
                company,
                codeCountry,
                phoneNumber,
                fileBuffer: req.file?.buffer,
            });
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

}

export  const leadController = new LeadController();