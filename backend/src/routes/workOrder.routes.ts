import express from 'express';
import { AuthenticateToken, VerifyRole } from '../middlewares/authMiddleware';
import checkSubscription from '../middlewares/checkSubscription';
import { workOrderController } from '../controllers/workOrder.controller';
import chatMessageController from '../controllers/mongoDB/chatMessage.controller';


const routerOrders = express.Router();
//  Rutas de Órdenes de Trabajo

// 1: POST /gosyt/orders → crear orden
routerOrders.post("/create", AuthenticateToken, checkSubscription, VerifyRole("owner", "supervisor"), (req, res, next) => workOrderController.createOrder(req, res, next));

// 2: GET /gosyt/orders/my → técnico ve sus órdenes
routerOrders.get("/my", AuthenticateToken, checkSubscription, VerifyRole("tecnico"), (req, res, next) => workOrderController.getMyOrders(req, res, next));

// 3: GET /gosyt/orders/company/:companyId → owner/jefe ve todas las ordenes de su empresa
routerOrders.get("/company/:companyId", AuthenticateToken, checkSubscription, VerifyRole("owner", "supervisor"), (req, res, next) => workOrderController.getCompanyOrders(req, res, next));

// 4: PATCH /gosyt/orders/:id/assign → asignar técnico (Múltiples)
routerOrders.patch("/:id/assign", AuthenticateToken, checkSubscription, VerifyRole("owner", "supervisor"), (req, res, next) => workOrderController.assignTechnicians(req, res, next));

// 5: PATCH /gosyt/orders/:id/status → cambiar estado 
routerOrders.patch("/:id/status", AuthenticateToken, checkSubscription, VerifyRole("owner", "supervisor", "tecnico"), (req, res, next) => workOrderController.updateStatus(req, res, next));

// 6: DELETE /gosyt/orders/:id → eliminar orden
routerOrders.delete("/delete/:id", AuthenticateToken, checkSubscription, VerifyRole("owner", "supervisor"), (req, res, next) => workOrderController.deleteOrder(req, res, next));

// ---Rutas de chat en tiempo real ..

// 7: GET /gosyt/orders/:id/messages → obtener todos los mensajes
routerOrders.get("/:id/messages", AuthenticateToken, checkSubscription, VerifyRole("supervisor", "owner", "tecnico"), (req, res, next) => chatMessageController.getOrderMessages(req, res, next) );

//8: POST /gosyt/orders/:id/messages → enviar mensaje
routerOrders.post("/:id/messages", AuthenticateToken, checkSubscription, VerifyRole("supervisor", "owner", "tecnico"), (req, res, next) => chatMessageController.sendMessage(req, res, next));

// 9: POST /gosyt/orders/:id/messages/read → marcar mensajes como leídos
routerOrders.post("/:id/messages/read", AuthenticateToken, checkSubscription, VerifyRole("supervisor", "owner", "tecnico"), (req, res, next) => chatMessageController.markMessagesAsRead(req, res, next));



export default routerOrders;
