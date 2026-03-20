import { UserPg } from "../models/pg/User.pg"
import { CompanyPg } from "../models/pg/Company.pg"
import { SubscriptionPg } from "../models/pg/Subscription.pg"
import { WorkOrderPg } from "../models/pg/WorkOrder.pg"


export const responseBuilder = (
    message?: string,
    user?: UserPg | UserPg[] | null,
    token?: string | null,
    company?: CompanyPg | null,
    subscription?: SubscriptionPg | null,
    workOrder?: WorkOrderPg | WorkOrderPg[] | null,

) => {

    return {
        message,
        user,
        token,
        company,
        subscription,
        workOrder,
    }

}