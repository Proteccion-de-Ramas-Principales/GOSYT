

export type UserRole = "administrador" | "jefe" | "tecnico";
export interface Iuser {
    _id: string;
    firstName: string;
    secondName?: string | null;
    firstLastName: string;
    secondLastName?: string;
    email: string;
    role: UserRole;
    company: {
        _id: string,
        name: string,
    }
    codigoPais?: string;
    telefono?: string;
    avatar?: string;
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
  user?:Iuser,
  token?: string,
  company?:{
    _id: string,
    name: string,
  },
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
};


