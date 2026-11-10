import { UserPg } from "../models/postgreSQL/User.pg"
import { CompanyPg } from "../models/postgreSQL/Company.pg"
import { SubscriptionPg } from "../models/postgreSQL/Subscription.pg"
import { WorkOrderPg } from "../models/postgreSQL/WorkOrder.pg"
import { IChatMessage } from "../models/mongoDB/message";
import { PlanPg } from "../models/postgreSQL/Plan.pg";


interface IResponseWebhooks {
    url?: string,
    status?: string,
    companyId?: number,
    planId?: number,
    days?: number,
    paidAt?: string,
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
        plan?: PlanPg | PlanPg[] | null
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