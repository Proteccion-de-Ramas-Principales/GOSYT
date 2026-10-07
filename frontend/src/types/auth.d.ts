import { Iplan } from "./plan";
import { Isubscription } from "./subcription";

export type UserRole = "owner" | "jefe" | "tecnico" | "superadmin";
export interface Iuser {
    id: number;
    firstName: string;
    secondName?: string | null;
    firstLastName: string;
    secondLastName?: string;
    cedula?: string | null;
    tipoDocumento?: string | null;
    email: string;
    role: UserRole;
    codigoPais?: string;
    telefono?: string;
    avatar?: string;
    companyId?: number;
}



