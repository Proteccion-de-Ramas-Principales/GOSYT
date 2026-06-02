import { Iuser } from "./auth";
import { Icompany } from "./company";
import { Isubscription } from "./subcription";

/**
 *
 * Respuesta estándar de la API
 * @property {string} [message] - Mensaje de éxito/error
 * @property {Iuser} [user] - Datos del usuario
 * @property {string} [token] - Token JWT
 * @property {Object} [company] - Datos de la empresa
 * @property {boolean} ok - Estado de la operación
 */

// respuesta esperada para login y registro
export interface IApiResponse{
  message?: string,
  user?:Iuser | Iuser[],
  accessToken?: string,
  refreshToken?: string,
  company?: Icompany,
  subscription?: Isubscription,
  ok:boolean,
}

// respuesta esperada para crear y actualizat perfil
export interface IRegisterUpdateResponse {
  user?: Iuser,
  company?: Icompany,
};
