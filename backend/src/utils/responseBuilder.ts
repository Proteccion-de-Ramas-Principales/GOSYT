import { UserPg } from "../models/postgreSQL/User.pg"
import { CompanyPg } from "../models/postgreSQL/Company.pg"
import { SubscriptionPg } from "../models/postgreSQL/Subscription.pg"
import { WorkOrderPg } from "../models/postgreSQL/WorkOrder.pg"
import { IChatMessage } from "../models/mongoDB/message";
import { PlanPg } from "../models/postgreSQL/Plan.pg";
import type {
    CompanyDetailResult,
    CompanySummaryRow,
    SuperAdminGlobalMetrics,
} from "../repositories/postgreSQL/superAdmin.repository.pg";


interface IResponseWebhooks {
    url?: string,
    status?: string,
    companyId?: number,
    planId?: number,
    days?: number,
    paidAt?: string,
}

export interface DestroyCompanySummary {
    companyId: number;
    companyName: string;
    deletedOrders: number;
    deletedCloudAssets: number;
    warnings: string[];
}

export interface INotificationResponse {
    title?: string,
    message?: string,
    type?: string,
    link?: string,
    number?: number | null,
}


export interface IMarkedNotificationResponse {
    notificationId?: number | number[] | null,
}

interface IresponseLead {
    id?: string;
    company?: string;
    email?: string;
    name?: string;
    phoneNumber?: number | string;
    codeCountry?: number | string;
    status?: string;
    isRegistered?: boolean;
    createdAt?: Date;
    rejectionReason?: string | null;
    correctionComment?: string | null;
    correctionRequired?: boolean;
    correctionDocumentUrl?: string | null;
    correctionUrl?: string | null;
    whatsappUrl?: string | null;
}

export interface IFeedbackThreadMessageResponse {
    senderRole: "client" | "superadmin";
    senderName: string;
    message: string;
    createdAt: Date;
}

export interface IFeedbackResponse {
    id: string;
    companyId: number;
    companyName: string;
    userId: number;
    userName: string;
    userEmail: string;
    category: string;
    subject: string;
    message: string;
    status: string;
    messages: IFeedbackThreadMessageResponse[];
    unreadByClient: boolean;
    unreadBySuperAdmin: boolean;
    superAdminReply: string | null;
    repliedAt: Date | null;
    createdAt: Date;
    updatedAt?: Date;
}


export interface IEvidenceResponse {
    id: number;
    companyId: number;
    workOrderId: number;
    uploadedBy: number;
    uploaderName: string;
    uploaderRole?: string;
    url: string;
    publicId: string;
    tipo: 'foto' | 'video' | 'documento';
    etapa: 'acta_vecindad' | 'antes' | 'durante' | 'despues' | 'general';
    comentario: string | null;
    evidenceDate: string;
    fileName: string | null;
    mimeType: string;
    sizeBytes: number;
    createdAt: Date;
}

export interface IEvidenceSummaryResponse {
    total: number;
    byEtapa: Record<'acta_vecindad' | 'antes' | 'durante' | 'despues' | 'general', number>;
    byDay: Array<{ date: string; count: number }>;
    byWeek: Array<{ week: string; count: number }>;
    byMonth: Array<{ month: string; count: number }>;
}

export const responseBuilder = (
    success: boolean,
    message: string,
    data?: {
        user?: UserPg | UserPg[] | null,
        accessToken?: string | null,
        refreshToken?: string | null,
        company?: CompanyPg | null,
        subscription?: SubscriptionPg | null,
        workOrder?: WorkOrderPg | WorkOrderPg[] | null,
        webhooks?: IResponseWebhooks | IResponseWebhooks[] | null,
        lead?: IresponseLead | IresponseLead[] | null,
        notification?: INotificationResponse | INotificationResponse[] | null,
        notificationMarked?: IMarkedNotificationResponse | IMarkedNotificationResponse[] | null,
        chatMessage?: IChatMessage | IChatMessage[] | null,
        modifiedCount?: number | null,
        plan?: PlanPg | PlanPg[] | null,
        companies?: CompanySummaryRow[] | null,
        companyDetail?: CompanyDetailResult | null,
        companyMetrics?: SuperAdminGlobalMetrics | null,
        destroySummary?: DestroyCompanySummary | null,
        feedback?: IFeedbackResponse | IFeedbackResponse[] | null,
        unreadCount?: number | null,
        evidences?: IEvidenceResponse[] | null,
        evidenceSummary?: IEvidenceSummaryResponse | null,
        pagination?: { total: number; page: number; limit: number; totalPages: number } | null
    } | null,
    // user?: UserPg | UserPg[] | null,
    // accessToken?: string | null,
    // refreshToken?: string | null,
    // company?: CompanyPg | null,
    // subscription?: SubscriptionPg | null,
    // workOrder?: WorkOrderPg | WorkOrderPg[] | null,
    // data?: any | any[] | null,

) => {

    return {
        success,
        message,
        // user,
        // accessToken,
        // refreshToken,
        // company,
        // subscription,
        // workOrder,
        data,
    }

}