# 01 — Backend: Notificaciones y WhatsApp API (Fase 6B)

## 1. El Modelo de Base de Datos para el Historial (La Campanita)

Guardamos las notificaciones en PostgreSQL porque están vinculadas a `User` (a quién le enviamos) y quizás a un refId (Id de orden de trabajo).

### 📄 `backend/src/models/pg/Notification.pg.ts` (NUEVO)

```typescript
// TODO: Implementar usando Sequelize
// Campos principales:
// - userId: FK del usuario que recibe la noti
// - title: string ("Nueva Orden Asignada")
// - message: string ("Tienes la orden #45 asignada...")
// - type: string enum ('ORDER_ASSIGNED', 'ORDER_CREATED', 'SYSTEM')
// - read: boolean (default false)
// - refId: number (Opcional, para saber a qué URL llevarlo al darle clic, ej. /orders/45)
```
*No olvides registrarlo en `dbPostgres.ts`.*

---

## 2. El Servicio de WhatsApp (Twilio)

### Requisitos Previos (Para probar):
1. Regístrate en Twilio.com
2. Activa el "WhatsApp Sandbox". Te dará 3 cosas:
   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_PHONE_NUMBER` (Ej: whatsapp:+14155238886)

### 📄 .env

```env
TWILIO_ACCOUNT_SID=AC12345...
TWILIO_AUTH_TOKEN=09876...
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

### 📄 `backend/src/services/whatsapp.service.ts` (NUEVO)

```typescript
import twilio from 'twilio';

// TODO: Crear cliente de Twilio
// export class WhatsAppService {
//     private client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
//     private fromNumber = process.env.TWILIO_WHATSAPP_NUMBER;
//
//     async sendWhatsApp(toPhone: string, message: string) {
//         try {
//             const res = await this.client.messages.create({
//                 body: message,
//                 from: this.fromNumber,
//                 to: `whatsapp:${toPhone}` // Formato estricto: whatsapp:+573001234567
//             });
//             console.log(`✅ WhatsApp enviado a ${toPhone}: ${res.sid}`);
//         } catch (error) {
//             console.error(`❌ Falló WhatsApp a ${toPhone}:`, error.message);
//         }
//     }
// }
```

---

## 3. El Servicio Principal de Notificaciones

Aquí es donde unimos todo: la base de datos + Socket.io + WhatsApp.

### 📄 `backend/src/services/notification.service.ts` (NUEVO)

```typescript
export class NotificationService {
    // TODO: Constructor con userRepository, notificación model, y whatsappService

    // Método principal universal
    async notifyUser(userId: number, title: string, message: string, type: string, refId?: number) {
        // 1. Obtener al usuario (para saber su teléfono)
        // const user = await userRepository.findById(userId);

        // 2. Guardar en PostgreSQL para el historial de la Campanita
        // const noti = await Notification.create({ userId, title, message, type, refId, read: false });

        // 3. Emitir el websocket en tiempo real para que brinque la campana roja
        // io.to(`user_${userId}`).emit('notification:new', noti);

        // 4. (Opcional) Enviar WhatsApp según el tipo / urgencia
        // if (type === 'ORDER_ASSIGNED' && user.phone) {
        //     await whatsappService.sendWhatsApp(user.phone, `${title}: ${message}`);
        // }
    }
    
    // TODO: Método para marcar como leída
    // async markAsRead(notificationId: number, userId: number) { ... }
    
    // TODO: Método para traer notificaciones NO leídas de un usuario
    // async getUnread(userId: number) { ... }
}
```

---

## 4. Invocando la Notificación desde otros Servicios

El poder de esto es que tus servicios antiguos solo tienen que agregar **una línea de código** para disparar WhatsApp y WebSockets:

### 📄 `backend/src/services/workOrder.service.ts` (Actualización en la Fase 6 actual)

```typescript
// Al asignar una orden a un técnico:
async assignOrder(orderId: number, technicianId: number, reqUser: any) {
    const order = await workOrderRepo.assign(orderId, technicianId);
    
    // 🔔 NUEVO: Disparamos notificación In-App y WhatsApp automáticamente
    await notificationService.notifyUser(
        technicianId,
        "Nueva Orden Asignada",
        `Te asignaron la orden #${orderId}. Por favor revísala lo antes posible.`,
        "ORDER_ASSIGNED",
        orderId // Para el link en el frontend
    );

    return order;
}
```

---

## 5. Modificando Sockets (Room por Usuario)

### 📄 `backend/src/sockets/socketServer.ts`

```typescript
io.on('connection', (socket) => {
    // Cuando el frontend se conecta, debe decirnos QUIÉN es el usuario global
    socket.on('usuario:conectado', (userId) => {
        // 🔔 Unirse a la sala privada Específica de ese usuario para la Campanita
        socket.join(`user_${userId}`);
    });
});
```

*(Esto requiere que vayamos a modificar el hook de Auth en Frontend, ver Guía 02).*
