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
import { BadRequest, Forbidden, NotFound } from "../../utils/httpError";
import { IFeedbackResponse, responseBuilder } from "../../utils/responseBuilder";
import { getIO } from "../../sockets/socketServer";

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

function emitFeedbackEvent(room: string, event: string, payload: Record<string, unknown>) {
    try {
        getIO().to(room).emit(event, payload);
    } catch {
        // Socket.io puede no estar inicializado en pruebas unitarias
    }
}

function buildFullUserName(user: UserPg): string {
    return (
        [user.firstName, user.firstLastName]
            .filter(Boolean)
            .join(" ")
            .trim() || user.email
    );
}

function mapFeedback(item: IFeedback): IFeedbackResponse {
    const messages =
        Array.isArray(item.messages) && item.messages.length > 0
            ? item.messages.map((m) => ({
                  senderRole: m.senderRole,
                  senderName: m.senderName,
                  message: m.message,
                  createdAt: m.createdAt,
              }))
            : [
                  {
                      senderRole: "client" as const,
                      senderName: item.userName,
                      message: item.message,
                      createdAt: item.createdAt,
                  },
                  ...(item.superAdminReply
                      ? [
                            {
                                senderRole: "superadmin" as const,
                                senderName: "Soporte GOSYT",
                                message: item.superAdminReply,
                                createdAt: item.repliedAt ?? item.updatedAt ?? item.createdAt,
                            },
                        ]
                      : []),
              ];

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
        messages,
        unreadByClient: Boolean(item.unreadByClient),
        unreadBySuperAdmin: Boolean(item.unreadBySuperAdmin),
        superAdminReply: item.superAdminReply ?? null,
        repliedAt: item.repliedAt ?? null,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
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
        const userName = buildFullUserName(params.user);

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

        emitFeedbackEvent("superadmin_global", "feedback:superadmin_updated", {
            feedbackId: created._id.toString(),
        });

        return responseBuilder(
            true,
            "¡Gracias! Tu feedback fue enviado al equipo de GOSYT.",
            { feedback: mapFeedback(created) }
        );
    }

    async listMyFeedback(user: UserPg) {
        const items = await feedbackRepository.findByUser(user.companyId, user.id);
        const unreadCount = items.filter((item) => Boolean(item.unreadByClient)).length;

        return responseBuilder(true, "Tus solicitudes de soporte cargadas.", {
            feedback: items.map(mapFeedback),
            unreadCount,
        });
    }

    async replyAsClient(params: { id: string; user: UserPg; message?: string }) {
        if (!params.id || !isValidObjectId(params.id)) {
            throw BadRequest("ID de feedback inválido.");
        }

        const trimmed = params.message?.trim() || "";
        if (!trimmed) throw BadRequest("Debes escribir un mensaje para responder.");
        if (trimmed.length > 2000) {
            throw BadRequest("El mensaje no puede superar los 2000 caracteres.");
        }

        const existing = await feedbackRepository.findById(params.id);
        if (!existing) throw NotFound("Solicitud no encontrada.");

        if (
            Number(existing.companyId) !== Number(params.user.companyId) ||
            Number(existing.userId) !== Number(params.user.id)
        ) {
            throw Forbidden("No tienes permiso para responder en esta solicitud.");
        }

        const updated = await feedbackRepository.appendClientReply(
            params.id,
            buildFullUserName(params.user),
            trimmed
        );

        emitFeedbackEvent("superadmin_global", "feedback:superadmin_updated", {
            feedbackId: params.id,
        });

        return responseBuilder(true, "Respuesta enviada al equipo de soporte.", {
            feedback: updated ? mapFeedback(updated) : mapFeedback(existing),
        });
    }

    async markMyFeedbackAsRead(user: UserPg) {
        const modifiedCount = await feedbackRepository.markAllReadByClient(
            user.companyId,
            user.id
        );
        return responseBuilder(true, "Solicitudes marcadas como leídas.", {
            modifiedCount,
        });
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

        if (trimmedReply) {
            emitFeedbackEvent(`user-socket-${existing.userId}`, "feedback:client_updated", {
                feedbackId: params.id,
            });
        }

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
