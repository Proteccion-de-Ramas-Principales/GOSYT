// Capa API pura del SuperAdmin.
// Regla Fase 0: estas funciones NO usan useApiExecutor, NO muestran toasts
// y NO guardan estado. Solo hablan HTTP con request(), normalizan y
// lanzan Error si el backend responde success:false.
// Los toasts/loading viven en los hooks de TanStack y en la página.
import { request } from "@/services/http/request";
import type { LeadItems } from "../types/lead.types";

interface RawLeadItem {
    id?: string | number;
    _id?: string;
    name: string;
    company?: string;
    email: string;
    phoneNumber?: string;
    codeCountry?: string;
    status: LeadItems["status"];
    isRegistered?: boolean;
    createdAt?: string;
    created_at?: string;
    rejectionReason?: string | null;
    correctionComment?: string | null;
    correctionRequired?: boolean;
    correctionDocumentUrl?: string | null;
}

function normalizeLead(item: RawLeadItem): LeadItems {
    return {
        ...item,
        id: item.id ?? item._id,
        createdAt: item.createdAt ?? item.created_at,
    };
}

export async function getAllLeads(): Promise<LeadItems[]> {
    const res = await request('superadmin/leads', null, { method: 'GET' });

    if (!res?.success) {
        throw new Error(res?.message || 'Error al cargar clientes');
    }

    const raw: RawLeadItem[] = Array.isArray(res?.data?.lead) ? res.data.lead : [];
    return raw.map(normalizeLead);
}

export async function approveLeadApi(email: string): Promise<string> {
    const res = await request('superadmin/leads/approve', { email }, { method: 'POST' });

    if (!res?.success) {
        throw new Error(res?.message || 'Error al aprobar');
    }

    return res?.message as string;
}

export async function rejectLeadApi(email: string, reason: string): Promise<string> {
    const res = await request('superadmin/leads/reject', { email, reason }, { method: 'POST' });

    if (!res?.success) {
        throw new Error(res?.message || 'Error al rechazar');
    }

    return res?.message as string;
}

export interface LeadCorrectionRequestResult {
    message: string;
    correctionUrl: string | null;
    whatsappUrl: string | null;
}

export async function requestLeadCorrectionApi(
    email: string,
    comment: string
): Promise<LeadCorrectionRequestResult> {
    const res = await request(
        'superadmin/leads/request-correction',
        { email, comment },
        { method: 'POST' }
    );

    if (!res?.success) {
        throw new Error(res?.message || 'Error al solicitar corrección');
    }

    return {
        message: (res?.message as string) || 'Solicitud de corrección enviada.',
        correctionUrl: (res?.data?.lead?.correctionUrl as string | null) ?? null,
        whatsappUrl: (res?.data?.lead?.whatsappUrl as string | null) ?? null,
    };
}

export async function deleteLeadApi(id: string | number): Promise<string> {
    const res = await request(`superadmin/leads/deleted/${id}`, null, { method: 'DELETE' });

    if (!res?.success) {
        throw new Error(res?.message || 'Error al eliminar');
    }

    return res?.message as string;
}
