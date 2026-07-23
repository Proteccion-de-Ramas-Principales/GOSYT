import  express  from "express";
import { leadController } from "../controllers/mongoDB/lead.controller";

const routerLead = express.Router();

routerLead.post('/register', leadController.registerLead.bind(leadController));

routerLead.post('/verify', leadController.verifyLead.bind(leadController));

routerLead.post('/resend-code', leadController.resendVerificationCode.bind(leadController));

export default routerLead;