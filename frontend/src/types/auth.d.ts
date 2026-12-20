import { Iplan } from "./plan";
import { Isubscription } from "./subcription";

export type UserRole = "owner" | "jefe" | "tecnico" | "superadmin";
export interface Iuser {
    id: number;
    firstName: string;
    secondName?: string;
    firstLastName: string;
    secondLastName?: string;
    cedula?: string;
    tipoDocumento?: string;
    email: string;
    role?: UserRole;
    codigoPais?: string;
    telefono?: string;
    avatar?: string;
    companyName?: string;
    companyId?: number;
    password?: string;
    confirmPassword?: string;
    isActive?: boolean;
}



