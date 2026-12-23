import {
    FeedbackModel,
    IFeedback,
    FeedbackCategory,
    FeedbackStatus,
    IFeedbackThreadMessage,
} from "../../models/mongoDB/feedback.model";

export interface CreateFeedbackInput {
    companyId: number;
    companyName: string;
    userId: number;
    userName: string;
    userEmail: string;
    category: FeedbackCategory;
    subject: string;
    message: string;
}

class FeedbackRepository {
    async create(data: CreateFeedbackInput): Promise<IFeedback> {
        const initialMessage: IFeedbackThreadMessage = {
            senderRole: "client",
            senderName: data.userName,
            message: data.message,
            createdAt: new Date(),
        };

        return await FeedbackModel.create({
            ...data,
            messages: [initialMessage],
            unreadByClient: false,
            unreadBySuperAdmin: true,
        });
    }

    async findAll(filters?: {
        status?: FeedbackStatus | "all";
        category?: FeedbackCategory | "all";
    }): Promise<IFeedback[]> {
        const query: Record<string, string> = {};
        if (filters?.status && filters.status !== "all") {
            query.status = filters.status;
        }
        if (filters?.category && filters.category !== "all") {
            query.category = filters.category;
        }

        return await FeedbackModel.find(query).sort({ updatedAt: -1, createdAt: -1 });
    }

    async findByUser(companyId: number, userId: number): Promise<IFeedback[]> {
        return await FeedbackModel.find({ companyId, userId }).sort({
            updatedAt: -1,
            createdAt: -1,
        });
    }

    async findById(id: string): Promise<IFeedback | null> {
        return await FeedbackModel.findById(id);
    }

    async replyAndUpdateStatus(
        id: string,
        status: FeedbackStatus,
        superAdminReply: string | null,
        senderName = "Soporte GOSYT"
    ): Promise<IFeedback | null> {
        const updateQuery: Record<string, unknown> = {
            $set: {
                status,
                unreadBySuperAdmin: false,
            },
        };

        if (superAdminReply !== null) {
            const now = new Date();
            (updateQuery.$set as Record<string, unknown>).superAdminReply = superAdminReply;
            (updateQuery.$set as Record<string, unknown>).repliedAt = now;
            (updateQuery.$set as Record<string, unknown>).unreadByClient = true;
            updateQuery.$push = {
                messages: {
                    senderRole: "superadmin",
                    senderName,
                    message: superAdminReply,
                    createdAt: now,
                },
            };
        }

        return await FeedbackModel.findByIdAndUpdate(id, updateQuery, { new: true });
    }

    async appendClientReply(
        id: string,
        senderName: string,
        message: string
    ): Promise<IFeedback | null> {
        return await FeedbackModel.findByIdAndUpdate(
            id,
            {
                $push: {
                    messages: {
                        senderRole: "client",
                        senderName,
                        message,
                        createdAt: new Date(),
                    },
                },
                $set: {
                    unreadBySuperAdmin: true,
                    unreadByClient: false,
                },
            },
            { new: true }
        );
    }

    async markAllReadByClient(companyId: number, userId: number): Promise<number> {
        const result = await FeedbackModel.updateMany(
            { companyId, userId, unreadByClient: true },
            { $set: { unreadByClient: false } }
        );
        return result.modifiedCount ?? 0;
    }

    async deleteById(id: string) {
        return await FeedbackModel.deleteOne({ _id: id });
    }
}

export const feedbackRepository = new FeedbackRepository();
