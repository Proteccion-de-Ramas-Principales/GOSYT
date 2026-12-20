import { request } from "@/services/http/request";

export interface LeadCorrectionInfo {
    id: string;
    company: string;
    email: string;
    name: string;
    phoneNumber: string | number;
    codeCountry: string | number;
    status: string;
    correctionComment: string | null;
    correctionDocumentUrl: string | null;
}

export async function getLeadCorrectionInfoApi(token: string): Promise<LeadCorrectionInfo> {
    const res = await request(
        `leads/correction?token=${encodeURIComponent(token)}`,
        null,
        { method: "GET" }
    );

    if (!res?.success || !res?.data?.lead) {
        throw new Error(res?.message || "El enlace de corrección es inválido o ha expirado.");
    }

    return res.data.lead as LeadCorrectionInfo;
}

export async function submitLeadCorrectionApi(params: {
    token: string;
    name: string;
    company: string;
    codeCountry: string;
    phoneNumber: string;
    file?: File | null;
}): Promise<string> {
    const formData = new FormData();
    formData.append("token", params.token);
    formData.append("name", params.name);
    formData.append("company", params.company);
    formData.append("codeCountry", params.codeCountry);
    formData.append("phoneNumber", params.phoneNumber);

    if (params.file) {
        formData.append("document", params.file);
    }

    const res = await request("leads/correction", formData, { method: "POST" });

    if (!res?.success) {
        throw new Error(res?.message || "No se pudo enviar la corrección.");
    }

    return (res?.message as string) || "Corrección enviada correctamente.";
}
