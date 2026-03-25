# 02 — Servicio, Controller y Rutas: Gamificación (Fase 8)

## `gamification.service.ts`

### 📄 `backend/src/services/gamification.service.ts`

```typescript
// TODO: Importar gamificationRepository, BadgePg, TechnicianBadgePg, getIO

class GamificationService {

    // ── PUNTOS ──────────────────────────────────────────────────────────

    // TODO: Método calculatePoints(order: OrderPg): number
    // Fórmula (ver 00-aprendizaje.md para el detalle):
    // BASE = 100
    // timeMult  = min(estimatedTime / actualTime, 1.5)
    // qualityMult = (managerRating || 3) / 3
    // return Math.round(BASE * timeMult * qualityMult)

    // TODO: Método awardPoints(userId: number, orderId: number, points: number): Promise<void>
    // Crea un PointLog con los puntos ganados y el motivo 'orden_completada'

    // ── LOGROS ──────────────────────────────────────────────────────────

    // TODO: Método checkAndAwardBadges(userId: number, companyId: number): Promise<Badge[]>
    // Pasos:
    //   1. Obtener estadísticas actuales del técnico (total órdenes, racha sin retrasos, etc.)
    //   2. Obtener todos los badges de la BD
    //   3. Obtener los badges que el técnico YA tiene (para no duplicar)
    //   4. Para cada badge que NO tiene aún, verificar si la condición se cumple
    //   5. Por cada badge nuevo → crear TechnicianBadge → agregar a lista de nuevos
    //   6. Retornar array de badges recién ganados (para emitir por Socket)

    // ── ORQUESTADOR PRINCIPAL ────────────────────────────────────────────

    // TODO: Método rewardForOrder(order: OrderPg): Promise<void>
    // Este es el método que llama orderService.complete()
    // 1. const points = this.calculatePoints(order)
    // 2. await this.awardPoints(order.technicianId, order.id, points)
    // 3. const newBadges = await this.checkAndAwardBadges(order.technicianId, order.companyId)
    // 4. Emitir por Socket al técnico: 'gamification:points' { points, orderId }
    // 5. Si hay nuevos badges: emitir 'gamification:badge-unlocked' { badges: newBadges }
    // 6. Emitir al owner/jefe: 'gamification:ranking-update' (para refrescar tabla)

    // ── CONSULTAS ────────────────────────────────────────────────────────

    // TODO: Método getMyStats(userId: number): Promise<MyStats>
    // Retorna: { totalPoints, ordersCompleted, badges, rankPosition }

    // TODO: Método getRanking(companyId: number, period: 'week'|'month'|'all'): Promise<RankingEntry[]>
    // Retorna: [{ position, technicianName, points, ordersCompleted }]
}

const gamificationService = new GamificationService();
export default gamificationService;
```

---

## `gamification.controller.ts`

### 📄 `backend/src/controllers/gamification.controller.ts`

```typescript
// TODO: Importar gamificationService

export class GamificationController {

    // TODO: Método getMyStats(req, res, next)
    // userId viene de req.user.id
    // Retorna 200 con las estadísticas del técnico autenticado

    // TODO: Método getRanking(req, res, next)
    // companyId viene de req.user.companyId
    // period viene de req.query.period (default 'week')
    // Retorna 200 con el ranking
}
```

---

## `gamification.routes.ts`

### 📄 `backend/src/routes/gamification.routes.ts`

```typescript
// TODO: Rutas:
// GET /gamification/my-stats     → Auth + Subscription                → getMyStats
// GET /gamification/ranking      → Auth + Subscription + Role(owner,jefe,tecnico) → getRanking

// NOTA: Los técnicos SÍ pueden ver el ranking (los motiva), pero NO pueden ver el de otras empresas
// El companyId se extrae del token, así que no hay riesgo de filtración entre empresas
```

---

## Tests

### 📄 `backend/src/__tests__/unit/gamification.service.test.ts`

```typescript
describe('GamificationService - calculatePoints', () => {
    // TODO: Test 1 — orden completada exactamente en el tiempo estimado = 100 pts
    // TODO: Test 2 — orden 50% más rápida = 150 pts (1.5x tiempo, cap)
    // TODO: Test 3 — orden tardía (2x el tiempo) = 50 pts
    // TODO: Test 4 — con rating 5 del manager → bonus de calidad aplicado
    // TODO: Test 5 — sin rating del manager → usa valor default de 3
});

describe('GamificationService - checkAndAwardBadges', () => {
    // TODO: Test 1 — técnico con 1 orden completa recibe badge '🌟 Primer Paso'
    // TODO: Test 2 — el mismo badge NO se concede dos veces (idempotente)
    // TODO: Test 3 — técnico con 49 órdenes NO recibe badge '💎 Pro' (aún le falta 1)
    // TODO: Test 4 — técnico con 50 órdenes SÍ recibe badge '💎 Pro'
});
```

### 📄 `backend/src/__tests__/integration/gamification.routes.test.ts`

```typescript
// TODO: Test 1 — GET /gamification/my-stats sin token → 401
// TODO: Test 2 — GET /gamification/my-stats como técnico → 200 con stats propias
// TODO: Test 3 — GET /gamification/ranking → 200 con array de posiciones
// TODO: Test 4 — técnico de empresa A NO ve ranking de empresa B
//               (verificar que companyId del token filtra correctamente)
```

### 📄 `cypress/e2e/ranking.cy.ts`

```typescript
// TODO: Test 1 — Técnico ve su posición en la tabla de ranking
// TODO: Test 2 — Cuando un técnico completa una orden, sus puntos se actualizan en tiempo real
// (interceptar Socket.io 'gamification:points' y verificar que el número cambia)
// TODO: Test 3 — Badge nuevo aparece con animación en el perfil del técnico
```

---

## Checklist de Implementación

- [ ] Crear `gamification.service.ts`
- [ ] Crear `gamificationRepository.pg.ts` (queries de stats y ranking)
- [ ] Crear `gamification.controller.ts`
- [ ] Crear `gamification.routes.ts` y registrar en index de rutas
- [ ] **Integrar `gamificationService.rewardForOrder(order)` en `orderService` al completar**
- [ ] Escribir tests unitarios y de integración
- [ ] Crear `useGamification.ts` en frontend
- [ ] Crear `MyPerformancePage.tsx` y `RankingPage.tsx`
- [ ] Crear componentes `PointsBadge.tsx`, `RankingTable.tsx`, `AchievementCard.tsx`
- [ ] Escuchar eventos Socket: `gamification:points`, `gamification:badge-unlocked`
