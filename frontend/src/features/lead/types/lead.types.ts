export interface ICreateLeadPayLoad{
    nombre: string;
    correo: string;
    celular: string;
    empresa: string;
    codigoPais: string;
}

export interface IConfirmLeadPayload{
    correo: string;
    codigo: string;
}

export interface IResendCodePayload{
    correo: string;
}