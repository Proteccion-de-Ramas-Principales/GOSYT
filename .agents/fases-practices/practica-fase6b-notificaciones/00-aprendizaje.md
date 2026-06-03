# 📚 Fase 6B — Sistema de Notificaciones (In-App + WhatsApp/SMS)

## ¿Qué vamos a construir?

El usuario necesita enterarse cuando le asignan una orden o cuando se completa, **sin tener que estar mirando la pantalla todo el día**.

Vamos a construir un sistema híbrido:
1. **Notificaciones In-App (La Campanita):** Un historial persistente dentro de la plataforma (ej. "Tienes 3 notificaciones sin leer").
2. **Notificaciones Push (WhatsApp/SMS):** Un mensaje directo a su celular para obligarlo a entrar a GOSYT.

---

## 🧱 Arquitectura: ¿Cómo funciona?

Cuando ocurre un evento importante (ej. `OrderService.createOrder` o `OrderService.assignTechnician`), el backend hace **3 cosas al mismo tiempo**:

```
[ Evento: Orden Asignada ]
         │
         ├─ 1. Guarda en BD (PostgreSQL) tabla `Notification`
         │     (Para mantener el historial de la campanita)
         │
         ├─ 2. Emite webSocket: io.to(`user_${userId}`).emit('notification:new')
         │     (Para que la campanita brinque a rojo en tiempo real)
         │
         └─ 3. Llama a Twilio/Meta API para enviar WhatsApp/SMS
               (Para que el celular suene)
```

### Importante: Rooms de Socket.io por usuario
En sesiones anteriores usamos rooms por `company_X` y por `order_X`.
Para notificaciones privadas, necesitamos otra room por usuario: `user_123`. Así nadie más ve tu notificación.

---

## 📲 Opciones para WhatsApp y SMS (Elige una para la práctica)

| Proveedor | Canales | Ventaja | Desventaja |
|-----------|---------|---------|------------|
| **Twilio** (Recomendado) | SMS, WhatsApp, Email | API facilísima, SDK de Node muy maduro | Cuesta dinero (sandbox gratis) |
| **Meta WhatsApp API** | Solo WhatsApp | Oficial de Meta, muy barato | Setup inicial burocrático, requiere plantillas pre-aprobadas |
| **MessageBird / Infobip** | SMS, WhatsApp | Buen soporte LATAM | Menos tutoriales que Twilio |

> **Para la práctica (Local):** Usaremos el **Twilio Sandbox for WhatsApp**, que te permite enviar mensajes a tu propio número gratis para hacer pruebas fácilmente.

---

## 📁 Archivos que Crearás

### Backend

```
backend/src/
├── models/pg/
│   └── Notification.pg.ts     ← Guarda { userId, title, body, read, type, refId }
├── services/
│   ├── notification.service.ts  ← Crea la notif en BD y emite el WS
│   └── whatsapp.service.ts      ← Se conecta con Twilio API
├── controllers/
│   └── notification.controller.ts ← Marcar como leída, obtener todas
└── routes/
    └── notification.routes.ts
```

### Frontend

```
frontend/src/
├── components/layout/
│   └── NotificationBell.tsx   ← Icono de campana en el Header con contador (badge)
│   └── NotificationList.tsx   ← Dropdown al hacer clic en la campana
├── hooks/
│   └── useNotifications.ts    ← Trae de API, escucha WS y maneja estado global
```

---

## 🚦 Reglas de Roles (A quién le llega qué)

Para evitar hacer *Spam* (y gastar dinero en WhatsApps inútiles), hay que filtrar bien.

| Evento | ¿Quién recibe In-App? | ¿Quién recibe WhatsApp? | Mensaje WA |
|--------|-----------------------|-------------------------|------------|
| Orden Creada | Dueño / Jefe | Dueño / Jefe | *"Nueva orden #45 creada en GOSYT. Tienes que asignarla."* |
| Orden Asignada | Técnico Asignado | Técnico Asignado | *"Te han asignado la orden #45. Ingresa a GOSYT para verla."* |
| Orden Completada | Dueño / Jefe | Solo si es urgente | *"La orden #45 fue completada por Juan. Revisa las evidencias."* |
| Nuevo Mensaje de Chat | Los participantes | ❌ NUNCA (o te arruinas) | (Mucho ruido, solo enviar In-App) |

---

## ✅ ¿Cómo vas a probar esto localmente?

1. Te crearás una cuenta gratis en Twilio.
2. Activarás el "WhatsApp Sandbox". Esto te dará un número de USA (+1 415 523 8886) y un código (ej. "join modern-lamp").
3. Mandarás un WhatsApp desde tu celular real a ese número con ese código para vincularlo.
4. En tu `.env` pondrás el TWILIO_ACCOUNT_SID y TWILIO_AUTH_TOKEN.
5. Ejecutarás Postman al endpoint de prueba que crearemos y te llegará un WhatsApp real a tu celular.
