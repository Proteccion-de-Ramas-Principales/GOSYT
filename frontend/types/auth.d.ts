export interface Iuser{
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: "admin" | "jefe" | "tecnico";
    company: string;
};

export interface ILoginResponse {
    token: string;
    user: Iuser;
};