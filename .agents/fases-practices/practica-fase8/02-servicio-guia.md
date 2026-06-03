# 02 — Backend: Servicio de Gamificación Integrado (Fase 8)

> Este archivo reemplaza los TODOs del esqueleto con código real que se integra al `workOrder.service.postg.ts` existente.

## 1. Constantes de Puntos (`src/config/gamification.config.ts`)

```typescript
export const GAMIFICATION_CONFIG = {
    // Puntos al completar
    ORDER_COMPLETED:              10,
    ORDER_COMPLETED_EARLY:         5,  // Bonus si completó antes de fechaLimite
    // Penalizaciones
    ORDER_REOPENED:               -5,
    ORDER_CANCELLED:              -3,
    // Badges (condición: ordenes completadas totales)
    BADGES: [
        { key: 'first_step',  label: '🌟 Primer Paso',  threshold: 1   },
        { key: 'on_fire',     label: '🔥 En Racha',     threshold: 10  },
        { key: 'pro',         label: '💎 Pro',          threshold: 50  },
        { key: 'legend',      label: '👑 Leyenda',      threshold: 200 },
    ],
} as const;
```

## 2. Modelos Sequelize (Patrón idéntico a `WorkOrder.pg.ts`)

### `PointLog.pg.ts`
```typescript
import { Table, Column, Model, PrimaryKey, AutoIncrement, AllowNull, DataType, ForeignKey, BelongsTo, CreatedAt } from 'sequelize-typescript';
import { UserPg } from './User.pg';
import { WorkOrderPg } from './WorkOrder.pg';

@Table({ tableName: 'point_logs', timestamps: true, underscored: true })
export class PointLogPg extends Model {
    @PrimaryKey @AutoIncrement @Column(DataType.INTEGER) id!: number;

    @ForeignKey(() => UserPg) @AllowNull(false) @Column(DataType.INTEGER) tecnicoId!: number;
    @BelongsTo(() => UserPg) tecnico!: UserPg;

    @AllowNull(false) @Column(DataType.INTEGER) companyId!: number;
    @AllowNull(false) @Column(DataType.INTEGER) points!: number;  // Puede ser negativo
    @AllowNull(false) @Column(DataType.STRING)  reason!: string;

    @ForeignKey(() => WorkOrderPg) @AllowNull(true) @Column(DataType.INTEGER) orderId!: number | null;

    @CreatedAt createdAt!: Date;
}
```

### `TechnicianBadge.pg.ts`
```typescript
@Table({ tableName: 'technician_badges', timestamps: true, underscored: true })
export class TechnicianBadgePg extends Model {
    @PrimaryKey @AutoIncrement @Column(DataType.INTEGER) id!: number;
    @ForeignKey(() => UserPg) @AllowNull(false) @Column(DataType.INTEGER) tecnicoId!: number;
    @AllowNull(false) @Column(DataType.STRING)  badgeKey!: string;   // ej: 'pro'
    @AllowNull(false) @Column(DataType.INTEGER) companyId!: number;
    @CreatedAt awardedAt!: Date;
}
```

## 3. `gamification.service.ts`

```typescript
import { PointLogPg } from '../models/postgreSQL/PointLog.pg';
import { TechnicianBadgePg } from '../models/postgreSQL/TechnicianBadge.pg';
import { UserPg } from '../models/postgreSQL/User.pg';
import { getIO } from '../sockets/socketServer';  // Mismo patrón que workOrder.service.postg.ts
import { GAMIFICATION_CONFIG } from '../config/gamification.config';
import { WorkOrderPg } from '../models/postgreSQL/WorkOrder.pg';

class GamificationService {

    // ── Otorgar o quitar puntos ───────────────────────────
    async awardPoints(
        tecnicoId: number,
        companyId: number,
        points: number,
        reason: string,
        orderId?: number
    ) {
        // 1. Guardar historial en PointLog
        await PointLogPg.create({ tecnicoId, companyId, points, reason, orderId });

        // 2. Actualizar puntos totales en UserPg (campo a agregar: totalPoints INTEGER DEFAULT 0)
        const tecnico = await UserPg.findByPk(tecnicoId);
        if (!tecnico) return;

        const nuevoTotal = Math.max(0, (tecnico as any).totalPoints + points); // No puede bajar de 0
        await tecnico.update({ totalPoints: nuevoTotal });

        // 3. Verificar nuevas insignias solo si sumó puntos
        if (points > 0) {
            await this.checkAndAwardBadges(tecnicoId, companyId);
        }

        // 4. WebSocket: avisar al técnico de sus nuevos puntos
        try {
            getIO().to(`user_${tecnicoId}`).emit('gamification:points', { 
                points, 
                total: nuevoTotal,
                reason 
            });
        } catch { /* WebSocket no disponible */ }
    }

    // ── Hook que llama workOrder.service cuando cambia a "completada" ──
    async onOrderCompleted(order: WorkOrderPg) {
        if (!order.tecnicoId) return;

        let points = GAMIFICATION_CONFIG.ORDER_COMPLETED;
        let reason = `Orden completada: ${order.numeroOrden}`;

        // Bonus por rapidez (completó antes de fechaLimite)
        if (order.fechaLimite && new Date() < order.fechaLimite) {
            points += GAMIFICATION_CONFIG.ORDER_COMPLETED_EARLY;
            reason += ' (¡Antes del plazo! +5 bonus)';
        }

        await this.awardPoints(order.tecnicoId, order.companyId, points, reason, order.id);
    }

    // ── Hook para penalizaciones ──────────────────────────
    async onOrderReopened(order: WorkOrderPg) {
        if (!order.tecnicoId) return;
        await this.awardPoints(
            order.tecnicoId, order.companyId,
            GAMIFICATION_CONFIG.ORDER_REOPENED,
            `Orden reabierta: ${order.numeroOrden}`,
            order.id
        );
    }

    // ── Verificar y otorgar insignias por hitos ───────────
    private async checkAndAwardBadges(tecnicoId: number, companyId: number) {
        const tecnico = await UserPg.findByPk(tecnicoId);
        if (!tecnico) return;

        const totalPoints = (tecnico as any).totalPoints as number;
        const existingBadges = await TechnicianBadgePg.findAll({ where: { tecnicoId, companyId } });
        const earnedKeys = existingBadges.map(b => b.badgeKey);

        for (const badge of GAMIFICATION_CONFIG.BADGES) {
            if (totalPoints >= badge.threshold && !earnedKeys.includes(badge.key)) {
                await TechnicianBadgePg.create({ tecnicoId, companyId, badgeKey: badge.key });
                try {
                    // Anuncio a TODA la empresa (es un logro que merece reconocimiento público)
                    getIO().to(`company_${companyId}`).emit('gamification:badge_earned', {
                        tecnicoId,
                        badge: badge.label
                    });
                } catch { /* WebSocket no disponible */ }
            }
        }
    }

    // ── Ranking semanal de la empresa ─────────────────────
    async getLeaderboard(companyId: number, limit = 10) {
        return UserPg.findAll({
            where: { companyId, role: 'tecnico' },
            attributes: ['id', 'firstName', 'firstLastName', 'avatar', 'totalPoints'],
            order: [['totalPoints', 'DESC']],
            limit,
        });
    }
}

export const gamificationService = new GamificationService();
```

## 4. Integración en `workOrder.service.postg.ts` (Existente)
Abre ese archivo y en el método `updateStatus`, justo después del `getIO().emit('order:status_changed')`:

```typescript
// En workOrder.service.postg.ts → updateStatus()
// Disparar gamificación al completar
if (estado === 'completada' && updated?.tecnicoId) {
    await gamificationService.onOrderCompleted(updated);
}
// Disparar penalización al reabrir
if (estado === 'reabierta' && updated?.tecnicoId) {
    await gamificationService.onOrderReopened(updated);
}
```

## 5. Controller + Rutas

```typescript
// gamification.controller.ts
export const getLeaderboard = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const companyId = Number((req as any).user?.companyId);
        const data = await gamificationService.getLeaderboard(companyId);
        res.json({ ok: true, data });
    } catch (e) { next(e); }
};

// gamification.routes.ts
router.get('/leaderboard', verifyToken, verifyRole(['owner', 'jefe', 'tecnico']), getLeaderboard);
```
