export interface LeadItems {
    id?: string | number;
    _id?: string;
    name: string;
    company?: string;
    email: string;
    phoneNumber?: string;
    codeCountry?: string;
    status: "Pendiente" | "Aprobado" | "Rechazado";
    isRegistered?: boolean;
    createdAt?: string;
}