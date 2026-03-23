


export type UserRole = "owner" | "jefe" | "tecnico";
export interface Iuser {
    id: number;
    firstName: string;
    secondName?: string | null;
    firstLastName: string;
    secondLastName?: string;
    email: string;
    role: UserRole;
    codigoPais?: string;
    telefono?: string;
    avatar?: string;
}

export interface Icompany {
  id: number,
  companyName: string,
}

export interface Isubscription {
  id: number;
  companyId: number;
  planId: number;
  plan: {
    id: number;
    name: string;
    description: string;
    maxUsers: number;
    priceMonthly: number;
    status: string;
    createdAt: string;
    updatedAt: string;
  }
  status: 'trial' | 'active' | 'expired' | 'canceled';
  expiresAt: string;
}

/**
 * Respuesta estándar de la API
 * @property {string} [message] - Mensaje de éxito/error
 * @property {Iuser} [user] - Datos del usuario
 * @property {string} [token] - Token JWT
 * @property {Object} [company] - Datos de la empresa
 * @property {boolean} ok - Estado de la operación
 */

export interface ApiResponse{
  message?: string,
  user?:Iuser | Iuser[],
  token?: string,
  company?: Icompany,
  subscription?: Isubscription, // Añadido
  ok:boolean,
}

// Payloads para  login 
export interface LoginPayload {
  email: string,
  password: string,
}

//Payload para rgistros de usuarion como admn,jefes, tecnicos
export interface RegisterPayload extends Iuser { };


// respuesta esparada para crear y  actualizar perfil
export interface RegisterUpdateResponse {
  user?: Iuser,
  company?: Icompany,
};


