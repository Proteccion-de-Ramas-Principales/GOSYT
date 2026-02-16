
import { IUser } from "../models/user.model"
import { ICompany } from "../models/company.model"
export const responseBuilder = (
    message?: string,
    user?: IUser | null,
    token?: string | null,
    company?: ICompany | null,

) => {

    return {
        message,
        user,
        token,
        company,
    }

}