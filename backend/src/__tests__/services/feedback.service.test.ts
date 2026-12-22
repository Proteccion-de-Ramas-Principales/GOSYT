import { feedbackService } from "../../services/mongoDB/feedback.service";
import { feedbackRepository } from "../../repositories/mongoDB/feedback.repository";
import { CompanyPg } from "../../models/postgreSQL/Company.pg";
import { emailService } from "../../services/email.service";
import { UserPg } from "../../models/postgreSQL/User.pg";

jest.mock("../../repositories/mongoDB/feedback.repository", () => ({
    feedbackRepository: {
        create: jest.fn(),
        findAll: jest.fn(),
        findById: jest.fn(),
        replyAndUpdateStatus: jest.fn(),
        deleteById: jest.fn(),
    },
}));

jest.mock("../../models/postgreSQL/Company.pg", () => ({
    CompanyPg: {
        findByPk: jest.fn(),
    },
}));

jest.mock("../../services/email.service", () => ({
    emailService: {
        sendFeedbackReply: jest.fn().mockResolvedValue(true),
    },
}));

describe("FeedbackService — Módulo de Feedback de Clientes", () => {
    const mockUser = {
        id: 10,
        companyId: 3,
        firstName: "Carlos",
        firstLastName: "Ruiz",
        email: "carlos@maderas.com",
    } as unknown as UserPg;

    const baseFeedbackDoc = {
        _id: "507f1f77bcf86cd799439022",
        companyId: 3,
        companyName: "Maderas S.A.S.",
        userId: 10,
        userName: "Carlos Ruiz",
        userEmail: "carlos@maderas.com",
        category: "nueva_funcion",
        subject: "Exportar órdenes a PDF",
        message: "Sería muy útil exportar cada orden terminada en PDF.",
        status: "pendiente",
        superAdminReply: null,
        repliedAt: null,
        createdAt: new Date(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("createFeedback guarda la sugerencia tomando empresa y usuario desde el servidor", async () => {
        (CompanyPg.findByPk as jest.Mock).mockResolvedValue({ companyName: "Maderas S.A.S." });
        (feedbackRepository.create as jest.Mock).mockResolvedValue(baseFeedbackDoc);

        const result = await feedbackService.createFeedback({
            user: mockUser,
            category: "nueva_funcion",
            subject: "Exportar órdenes a PDF",
            message: "Sería muy útil exportar cada orden terminada en PDF.",
        });

        expect(result.success).toBe(true);
        expect(feedbackRepository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                companyId: 3,
                companyName: "Maderas S.A.S.",
                userEmail: "carlos@maderas.com",
                category: "nueva_funcion",
            })
        );
    });

    it("createFeedback rechaza asunto o mensaje vacío", async () => {
        await expect(
            feedbackService.createFeedback({
                user: mockUser,
                category: "mejora",
                subject: "  ",
                message: "Algo",
            })
        ).rejects.toThrow("El asunto es obligatorio");
    });

    it("replyFeedback actualiza estado y envía correo al cliente cuando sendEmail=true", async () => {
        (feedbackRepository.findById as jest.Mock).mockResolvedValue(baseFeedbackDoc);
        (feedbackRepository.replyAndUpdateStatus as jest.Mock).mockResolvedValue({
            ...baseFeedbackDoc,
            status: "implementado",
            superAdminReply: "¡Ya lanzamos la exportación a PDF!",
            repliedAt: new Date(),
        });

        const result = await feedbackService.replyFeedback({
            id: baseFeedbackDoc._id,
            status: "implementado",
            reply: "¡Ya lanzamos la exportación a PDF!",
            sendEmail: true,
        });

        expect(result.success).toBe(true);
        expect(emailService.sendFeedbackReply).toHaveBeenCalledWith(
            expect.objectContaining({
                destinationEmail: "carlos@maderas.com",
                statusLabel: "Implementado",
            })
        );
    });

    it("deleteFeedback elimina el registro si el ID es válido y existe", async () => {
        (feedbackRepository.findById as jest.Mock).mockResolvedValue(baseFeedbackDoc);
        (feedbackRepository.deleteById as jest.Mock).mockResolvedValue({ deletedCount: 1 });

        const result = await feedbackService.deleteFeedback(baseFeedbackDoc._id);

        expect(result.success).toBe(true);
        expect(feedbackRepository.deleteById).toHaveBeenCalledWith(baseFeedbackDoc._id);
    });
});
