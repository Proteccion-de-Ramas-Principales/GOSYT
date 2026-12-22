import {
    FeedbackModel,
    IFeedback,
    FeedbackCategory,
    FeedbackStatus,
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
        return await FeedbackModel.create(data);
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

        return await FeedbackModel.find(query).sort({ createdAt: -1 });
    }

    async findById(id: string): Promise<IFeedback | null> {
        return await FeedbackModel.findById(id);
    }

    async replyAndUpdateStatus(
        id: string,
        status: FeedbackStatus,
        superAdminReply: string | null
    ): Promise<IFeedback | null> {
        const updateFields: Record<string, unknown> = { status };
        if (superAdminReply !== null) {
            updateFields.superAdminReply = superAdminReply;
            updateFields.repliedAt = new Date();
        }

        return await FeedbackModel.findByIdAndUpdate(
            id,
            { $set: updateFields },
            { new: true }
        );
    }

    async deleteById(id: string) {
        return await FeedbackModel.deleteOne({ _id: id });
    }
}

export const feedbackRepository = new FeedbackRepository();
