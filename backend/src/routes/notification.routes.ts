import express from "express";
import { AuthenticateToken, VerifyRole } from "../middlewares/authMiddleware";
import { notificationController } from "../controllers/notification.controller";
import checkSubscription from "../middlewares/checkSubscription";


const routerNotifications = express.Router();

//Rutas para envio de notificaciones y lecturas

//1:POST /gosyt/notifications/notifyUsers enviar notificaciones
routerNotifications.post("/notifyUsers", AuthenticateToken, checkSubscription, VerifyRole('owner', 'supervisor', 'tecnico'), (req, res, next) => notificationController.notifyUsers(req, res, next));

//2: GET /gosyt/notifications/my  obtener notificaciones del usuario
routerNotifications.get("/my", AuthenticateToken, checkSubscription, VerifyRole("owner", "supervisor", "tecnico"), (req, res, next) => notificationController.getByUserId(req, res, next));


//3: PATCH /gosyt/notifications/read-all marca todas las notificaciones del usuario como leidas
routerNotifications.patch("/read-all", AuthenticateToken, checkSubscription, VerifyRole("owner", "supervisor", "tecnico"), (req, res, next) => notificationController.markAllAsRead(req, res, next));

//4: PATCH /gosyt/notifications/read/:notificationId marca una notificacion como leida
routerNotifications.patch("/read/:notificationId", AuthenticateToken, checkSubscription, VerifyRole("owner", "supervisor", "tecnico"), (req, res, next) => notificationController.markAsRead(req, res, next));

//5: DELETE /gosyt/notifications/clear elimina todas las notificaciones del usuario
routerNotifications.delete("/clear", AuthenticateToken, checkSubscription, VerifyRole("owner", "supervisor", "tecnico"), (req, res, next) => notificationController.clearAll(req, res, next));

export default routerNotifications;