import { UserPg } from "../models/pg/User.pg"
import { CompanyPg } from "../models/pg/Company.pg"



export const responseBuilder = (
    message?: string,
    user?: UserPg | null,
    token?: string | null,
    company?: CompanyPg | null,

) => {

    return {
        message,
        user,
        token,
        company,
    }

}