import { UserPg } from "../models/postgreSQL/User.pg"
import { CompanyPg } from "../models/postgreSQL/Company.pg"
import { SubscriptionPg } from "../models/postgreSQL/Subscription.pg"
import { WorkOrderPg } from "../models/postgreSQL/WorkOrder.pg"


export const responseBuilder = (
    message?: string,
    user?: UserPg | UserPg[] | null,
    token?: string | null,
    company?: CompanyPg | null,
    subscription?: SubscriptionPg | null,
    workOrder?: WorkOrderPg | WorkOrderPg[] | null,
    data?: any | any[] | null,

) => {

    return {
        message,
        user,
        token,
        company,
        subscription,
        workOrder,
        data,
    }

}