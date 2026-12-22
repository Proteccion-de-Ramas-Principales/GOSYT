import { isValidObjectId } from "mongoose";
import {
    FeedbackCategory,
    FeedbackStatus,
    IFeedback,
} from "../../models/mongoDB/feedback.model";
import { feedbackRepository } from "../../repositories/mongoDB/feedback.repository";
import { CompanyPg } from "../../models/postgreSQL/Company.pg";
import { UserPg } from "../../models/postgreSQL/User.pg";
import { emailService } from "../email.service";
import { BadRequest, NotFound } from "../../utils/httpError";
import { IFeedbackResponse, responseBuilder } from "../../utils/responseBuilder";

const ALLOWED_CATEGORIES: FeedbackCategory[] = [
    "nueva_funcion",
    "mejora",
    "error",
    "otro",
];
const ALLOWED_STATUSES: FeedbackStatus[] = [
    "pendiente",
    "en_revision",
    "implementado",
    "descartado",
];

const STATUS_LABELS: Record<FeedbackStatus, string> = {
    pendiente: "Pendiente",
    en_revision: "En revisión",
    implementado: "Implementado",
    descartado: "Descartado",
};

function mapFeedback(item: IFeedback): IFeedbackResponse {
    return {
        id: item._id.toString(),
        companyId: item.companyId,
        companyName: item.companyName,
        userId: item.userId,
        userName: item.userName,
        userEmail: item.userEmail,
        category: item.category,
        subject: item.subject,
        message: item.message,
        status: item.status,
        superAdminReply: item.superAdminReply ?? null,
        repliedAt: item.repliedAt ?? null,
        createdAt: item.createdAt,
    };
}

class FeedbackService {
    async createFeedback(params: {
        user: UserPg;
        category?: string;
        subject?: string;
        message?: string;
    }) {
        const subject = params.subject?.trim() || "";
        const message = params.message?.trim() || "";
        const category = (params.category?.trim() || "nueva_funcion") as FeedbackCategory;

        if (!subject) throw BadRequest("El asunto es obligatorio.");
        if (subject.length > 120) throw BadRequest("El asunto no puede superar los 120 caracteres.");
        if (!message) throw BadRequest("El mensaje es obligatorio.");
        if (message.length > 2000) throw BadRequest("El mensaje no puede superar los 2000 caracteres.");
        if (!ALLOWED_CATEGORIES.includes(category)) {
            throw BadRequest("Categoría de feedback inválida.");
        }

        const company = await CompanyPg.findByPk(params.user.companyId);
        const userName = [
            params.user.firstName,
            params.user.firstLastName,
        ]
            .filter(Boolean)
            .join(" ")
            .trim() || params.user.email;

        const created = await feedbackRepository.create({
            companyId: params.user.companyId,
            companyName: company?.companyName || `Empresa #${params.user.companyId}`,
            userId: params.user.id,
            userName,
            userEmail: params.user.email,
            category,
            subject,
            message,
        });

        return responseBuilder(
            true,
            "¡Gracias! Tu feedback fue enviado al equipo de GOSYT.",
            { feedback: mapFeedback(created) }
        );
    }

    async listAllFeedback(filters?: { status?: string; category?: string }) {
        const status =
            filters?.status && ALLOWED_STATUSES.includes(filters.status as FeedbackStatus)
                ? (filters.status as FeedbackStatus)
                : "all";
        const category =
            filters?.category && ALLOWED_CATEGORIES.includes(filters.category as FeedbackCategory)
                ? (filters.category as FeedbackCategory)
                : "all";

        const items = await feedbackRepository.findAll({ status, category });
        return responseBuilder(true, "Feedback cargado correctamente.", {
            feedback: items.map(mapFeedback),
        });
    }

    async replyFeedback(params: {
        id: string;
        status?: string;
        reply?: string;
        sendEmail?: boolean;
    }) {
        if (!params.id || !isValidObjectId(params.id)) {
            throw BadRequest("ID de feedback inválido.");
        }

        const existing = await feedbackRepository.findById(params.id);
        if (!existing) throw NotFound("Feedback no encontrado.");

        const nextStatus = (params.status || existing.status) as FeedbackStatus;
        if (!ALLOWED_STATUSES.includes(nextStatus)) {
            throw BadRequest("Estado inválido.");
        }

        const trimmedReply = params.reply?.trim() || null;
        if (params.sendEmail && !trimmedReply) {
            throw BadRequest("Debes escribir una respuesta para enviarla por correo.");
        }

        const updated = await feedbackRepository.replyAndUpdateStatus(
            params.id,
            nextStatus,
            trimmedReply
        );

        let emailSent = false;
        if (params.sendEmail && trimmedReply) {
            try {
                emailSent = await emailService.sendFeedbackReply({
                    destinationEmail: existing.userEmail,
                    userName: existing.userName,
                    originalSubject: existing.subject,
                    reply: trimmedReply,
                    statusLabel: STATUS_LABELS[nextStatus],
                });
            } catch (err) {
                console.warn("No se pudo enviar correo de respuesta de feedback:", err);
            }
        }

        const msg = params.sendEmail
            ? emailSent
                ? `Respuesta enviada por correo a ${existing.userEmail}.`
                : "Estado guardado, pero no se pudo enviar el correo."
            : "Estado del feedback actualizado.";

        return responseBuilder(true, msg, {
            feedback: updated ? mapFeedback(updated) : mapFeedback(existing),
        });
    }

    async deleteFeedback(id: string) {
        if (!id || !isValidObjectId(id)) {
            throw BadRequest("ID de feedback inválido.");
        }

        const existing = await feedbackRepository.findById(id);
        if (!existing) throw NotFound("Feedback no encontrado.");

        await feedbackRepository.deleteById(id);
        return responseBuilder(true, "Feedback eliminado correctamente.");
    }
}

export const feedbackService = new FeedbackService();
