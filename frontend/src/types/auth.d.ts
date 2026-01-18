export interface Iuser {
    _id: string;
    firstName: string;
    secondName?: string | null;
    firstLastName: string;
    secondLastName?: string;
    email: string;
    role: "administrador" | "JEFE" | "TECNICO";
    company: {
        _id: string,
        name: string,
    }
    codigoPais?: string;
    telefono?: string;
    avatar?: string;
}

export interface ILoginResponse {
    token: string;
    user: Iuser;
}