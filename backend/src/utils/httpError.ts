import AppError from "./AppError";

//Solicitud incorrecta
export const BadRequest = (msg: string) => new AppError(msg, 400);
// No autorizado
export const Unauthorized = (msg: string) => new AppError(msg, 401);
//prohibido
export const Forbidden = (msg: string) => new AppError(msg, 403);
// no encontrado
export const NotFound = (msg: string) => new AppError(msg, 404);
// conflicto
export const Conflict = (msg: string) => new AppError(msg, 409);
// error servidor interno
export const InternalError = (msg: string) => new AppError(msg, 500);