import { Iuser } from "./auth";

// Payloads para  login 
export interface ILoginPayload {
  email: string,
  password: string,
};


//Payload para rgistros de usuarion como admn,jefes, tecnicos
export interface IRegisterPayload extends Iuser { };