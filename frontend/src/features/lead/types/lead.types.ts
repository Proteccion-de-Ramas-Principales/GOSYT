export interface ICreateLeadPayLoad{
    name: string;
    email: string;
    codeCountry: string;
    phoneNumber: string;
    company: string;
}

export interface IConfirmLeadPayload{
    email: string;
    verificationCode: string;
}

export interface IResendCodePayload{
    email: string;
}

export interface IValidatedLead {
    email: string;
    company?: string;
}