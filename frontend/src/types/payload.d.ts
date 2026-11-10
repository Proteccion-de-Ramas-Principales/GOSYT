import { Iuser } from "./auth";

// Payloads para  login 
export interface ILoginPayload {
  email: string,
  password: string,
};


// Payload para registros de usuarios como admin, jefes, técnicos o demo
export interface IRegisterPayload extends Omit<Iuser, "id"> {
  id?: number;
  token?: string;
}