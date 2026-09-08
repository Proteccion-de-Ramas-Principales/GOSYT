import { request } from "@/services/http/request";

export function getCompanyWorkOrders (companyId: number) {
    return request(
        `/orders/company/${companyId}`,
        null,
        {
            method: 'GET'
        }
    )
}