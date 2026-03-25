# 02 — Backend: Servicio y Controlador de Gamificación (Fase 8)

## 🧠 El Concepto: Intercepción de Eventos
La Gamificación no es algo que el usuario llame haciendo clic en un botón "Dame puntos". Es una reacción en cadena. 
Cuando el Jefe hace `completeOrder()` en el *Módulo de Órdenes*, ESE módulo llama en secreto al *Módulo de Gamificación* para que le asigne los puntos.

---

## 🛠️ Esqueleto para la Práctica

### 1. El Servicio `gamification.service.ts`

```typescript
import { PointLogPg, BadgePg, TechnicianBadgePg } from '../models/pg/...';
import { UserPg } from '../models/pg/User.pg';
import { io } from '../sockets/socketServer'; // 💡 ¡La gamificación necesita efectos de sonido visuales en vivo!

export class GamificationService {
    
    // TODO 1: addPoints(userId, companyId, points, reason)
    async addPoints(userId: number, companyId: number, points: number, reason: string) {
        // 💡 Pasos:
        // 1. Guardar en PointLogPg.create({ ... })
        // 2. Traer los puntos actuales del usuario: UserPg.findByPk(userId)
        // 3. Sumar `points` a su `totalPoints` en la tabla UserPg. (UserPg.update({ totalPoints: current + points }))
        // 4. Llamar a this.checkLevelUp(userId, companyId) -> (Verifica si le toca una medalla nueva)
        // 5. Emitir websocket: io.to(`user_${userId}`).emit('gamification:points_earned', points);
    }

    // TODO 2: checkLevelUp(userId, companyId)
    private async checkLevelUp(userId: number, companyId: number) {
        // 💡 Súper Lógica:
        // 1. Buscar los puntos totales actuales del User.
        // 2. Buscar en la tabla global `BadgePg` TODAS las medallas que pidan (requiredPoints <= puntos Actuales).
        // 3. Buscar en la tabla `TechnicianBadgePg` las medallas que el User YA tiene.
        // 4. Filtrar: ¿Hay alguna medalla en (2) que NO esté en (3)?
        // 5. Si SÍ la hay: 
        //    - Registrar en TechnicianBadgePg
        //    - Hacer un mega emit: io.to(`company_${companyId}`).emit('gamification:new_badge', { userId, badgeName })
    }

    // TODO 3: getLeaderboard(companyId)
    // 💡 Simplemente retorna los top 10 técnicos de la empresa, ordenados por UserPg.totalPoints (DESC)
}

export const gamificationService = new GamificationService();
```

---

### 2. El Disparador
Vete a tu viejo archivo `backend/src/services/workOrder.service.ts` de la Fase 6, busca la función `completeOrder()`, y añade:

```typescript
// Justo después de cambiar el status de la orden a 'completada'
await gamificationService.addPoints(
    order.technicianId,
    order.companyId,
    50, // Puntos base por orden completada
    `Orden completada: ${order.title}`
);
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. ¿Por qué usamos un evento Websocket SÚPER GLOBAL `io.to('company_X')` cuando el técnico desbloquea un nivel, pero un evento privado `io.to('user_X')` cuando simplemente gana 5 puntitos?
2. Si un Jefe "des-completa" una orden por error, ¿cómo harías la lógica para restarle (quitarle) los puntos al técnico y que quede registrado que hubo un debito de puntos por trampa o error?
