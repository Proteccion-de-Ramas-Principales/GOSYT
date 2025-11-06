export default class AppError extends Error {
    public readonly statusCode: number;
    public readonly isOperational: boolean;

    constructor(message: string, statusCode: number){
        super(message); // Heredando el mensaje del padre Error
        this.statusCode = statusCode;
        this.isOperational =  true;

        //Capturando la traza del error (sin incluir este constructor)
        Error.captureStackTrace(this, this.constructor)
    }
}