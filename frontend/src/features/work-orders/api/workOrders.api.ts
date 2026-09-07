import { request } from "@/services/http/request";

export function getCompanyWorkOrders () {
    return request(
        '/',
        null,
        {
            method: 'GET'
        }
    )
}