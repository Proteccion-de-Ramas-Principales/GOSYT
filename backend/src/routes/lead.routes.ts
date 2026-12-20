import express from "express";
import multer from "multer";
import { leadController } from "../controllers/mongoDB/lead.controller";
import { BadRequest } from "../utils/httpError";

const routerLead = express.Router();

const uploadLeadDocument = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB máximo
    fileFilter: (_req, file, cb) => {
        const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
        if (allowedMimeTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(BadRequest('Formato inválido. Solo se permiten imágenes (JPG, PNG, WEBP) o PDF.'));
        }
    },
});

routerLead.post('/register', leadController.registerLead.bind(leadController));

routerLead.post('/verify', leadController.verifyLead.bind(leadController));

routerLead.post('/resend-code', leadController.resendVerificationCode.bind(leadController));

routerLead.get('/correction', leadController.getCorrectionInfo.bind(leadController));

routerLead.post(
    '/correction',
    uploadLeadDocument.single('document'),
    leadController.submitCorrection.bind(leadController)
);

export default routerLead;