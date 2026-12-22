import mongoose, { Document, Schema } from "mongoose";

export type FeedbackCategory = "nueva_funcion" | "mejora" | "error" | "otro";
export type FeedbackStatus = "pendiente" | "en_revision" | "implementado" | "descartado";

export interface IFeedback extends Document {
    companyId: number;
    companyName: string;
    userId: number;
    userName: string;
    userEmail: string;
    category: FeedbackCategory;
    subject: string;
    message: string;
    status: FeedbackStatus;
    superAdminReply?: string | null;
    repliedAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const FeedbackSchema = new Schema<IFeedback>(
    {
        companyId: { type: Number, required: true, index: true },
        companyName: { type: String, required: true, trim: true },
        userId: { type: Number, required: true },
        userName: { type: String, required: true, trim: true },
        userEmail: { type: String, required: true, trim: true, lowercase: true },
        category: {
            type: String,
            enum: ["nueva_funcion", "mejora", "error", "otro"],
            default: "nueva_funcion",
            required: true,
        },
        subject: { type: String, required: true, trim: true, maxlength: 120 },
        message: { type: String, required: true, trim: true, maxlength: 2000 },
        status: {
            type: String,
            enum: ["pendiente", "en_revision", "implementado", "descartado"],
            default: "pendiente",
            required: true,
        },
        superAdminReply: { type: String, default: null },
        repliedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

FeedbackSchema.index({ status: 1, createdAt: -1 });
FeedbackSchema.index({ companyId: 1, createdAt: -1 });

export const FeedbackModel = mongoose.model<IFeedback>("Feedback", FeedbackSchema);
