import { UserPg } from "../models/pg/User.pg"
import { CompanyPg } from "../models/pg/Company.pg"
import { SubscriptionPg } from "../models/pg/Subscription.pg"


export const responseBuilder = (
    message?: string,
    user?: UserPg | UserPg[] | null,
    token?: string | null,
    company?: CompanyPg | null,
    subscription?: SubscriptionPg | null,
    
    
   

) => {

    return {
        message,
        user,
        token,
        company,
        subscription,
    }

}