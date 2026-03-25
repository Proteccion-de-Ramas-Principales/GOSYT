# 03, 04 y 05 — Frontend y Tests Completos: Gamificación (Fase 8)

## Frontend: Hook `useGamification.ts`

### 📄 `frontend/src/hooks/useGamification.ts`

```typescript
// TODO: Estado: stats (MyStats | null), ranking (RankingEntry[]), period, loading

// TODO: Función fetchMyStats() → GET /gamification/my-stats
// TODO: Función fetchRanking(period) → GET /gamification/ranking?period={period}

// TODO: useEffect al montar → llamar ambas funciones

// TODO: Escuchar Socket.io 'gamification:points':
//   Al recibir → actualizar stats.totalPoints sumando los puntos del evento
//   Mostrar toast animado "🎉 +150 puntos!"

// TODO: Escuchar Socket.io 'gamification:badge-unlocked':
//   Al recibir → agregar los nuevos badges al estado
//   Mostrar modal de celebración con el logro desbloqueado

export const useGamification = () => {
    return { stats, ranking, period, setPeriod, loading };
};
```

---

## Componente: `PointsBadge.tsx`

### 📄 `frontend/src/components/gamification/PointsBadge.tsx`

```tsx
// TODO: Props: { points: number, animate?: boolean }
// Mostrar el número de puntos en un badge circular
// Si animate=true → usar una animación CSS de "pop" cuando el número cambia
// (keyframe: scale 1 → 1.4 → 1 en 300ms)

// Ejemplo visual:
//    ╔═══╗
//    ║ ⚡║
//    ║1250║
//    ╚═══╝
//    Mis Puntos
```

---

## Componente: `RankingTable.tsx`

### 📄 `frontend/src/components/gamification/RankingTable.tsx`

```tsx
// TODO: Props: { entries: RankingEntry[], currentUserId: number }
// Renderizar una tabla con:
// | # | Avatar | Nombre | Puntos | Órdenes |
// La fila del técnico actual → resaltada con color diferente
// Top 3 → medallas: 🥇 🥈 🥉 en lugar del número de posición

// Incluir selector de período: Semana / Mes / Todo el tiempo
```

---

## Componente: `AchievementCard.tsx`

### 📄 `frontend/src/components/gamification/AchievementCard.tsx`

```tsx
// TODO: Props: { badge: Badge, locked?: boolean }
// Si locked=false → mostrar con color pleno y animación de destellos
// Si locked=true → mostrar en gris con filtro blur leve (sin revelar el nombre)
// Al hacer hover → tooltip con la condición para desbloquearlo
```

---

## Página: `MyPerformancePage.tsx`

### 📄 `frontend/src/pages/dashboard/MyPerformancePage.tsx`

```tsx
import { useGamification } from '@/hooks/useGamification';
// TODO: Importar componentes

export default function MyPerformancePage() {
    const { stats, loading } = useGamification();

    // TODO: Layout de la página:
    // ┌─────────────────────────────────────────────┐
    // │  ⚡ 1,250 pts   │  📋 47 órdenes │  🏅 Pos #3  │
    // ├─────────────────────────────────────────────┤
    // │              Mis Logros                     │
    // │  🌟  🔥  ⚡  [💎 bloqueado]  [👑 bloqueado] │
    // └─────────────────────────────────────────────┘
}
```

---

## Tests de Frontend

### 📄 `frontend/src/__tests__/hooks/useGamification.test.ts`

```typescript
// TODO: Mock de useAuthApi y socket
// Test 1 — fetchMyStats popula estado stats con totalPoints y badges
// Test 2 — evento Socket 'gamification:points' incrementa stats.totalPoints
// Test 3 — evento 'gamification:badge-unlocked' agrega badge al array  
// Test 4 — cambio de period llama fetchRanking con el nuevo valor
```

### 📄 `cypress/e2e/gamification.cy.ts`

```typescript
describe('Gamification', () => {
    // Test 1 — Técnico ve su página de desempeño con puntos y logros
    it('should show technician performance page', () => {
        cy.login('tecnico@test.com', 'password');
        cy.visit('/dashboard/my-performance');
        cy.get('[data-testid="points-badge"]').should('be.visible');
        cy.get('[data-testid="achievement-list"]').should('be.visible');
    });

    // Test 2 — Todos los roles pueden ver el ranking de su empresa
    it('owner can see company ranking', () => {
        cy.login('owner@test.com', 'password');
        cy.visit('/dashboard/ranking');
        cy.get('[data-testid="ranking-table"]').should('be.visible');
        cy.get('[data-testid="ranking-entry"]').should('have.length.greaterThan', 0);
    });

    // Test 3 — Los datos del ranking cambian al cambiar el período
    it('should change ranking when period selector changes', () => {
        cy.get('[data-testid="period-month"]').click();
        cy.get('[data-testid="ranking-table"]').should('be.visible');
    });
});
```

---

## Checklist Final Fase 8

### Backend
- [ ] `Badge.pg.ts`, `TechnicianBadge.pg.ts`, `PointLog.pg.ts`
- [ ] `badges.seed.ts` + ejecutar al arrancar
- [ ] `gamificationRepository.pg.ts`
- [ ] `gamification.service.ts` (calculatePoints + checkAndAwardBadges + rewardForOrder)
- [ ] `gamification.controller.ts`
- [ ] `gamification.routes.ts` registradas
- [ ] `gamificationService.rewardForOrder()` integrado en `orderService.complete()`
- [ ] Events Socket: `gamification:points`, `gamification:badge-unlocked`, `gamification:ranking-update`

### Frontend
- [ ] `useGamification.ts`
- [ ] `PointsBadge.tsx`, `RankingTable.tsx`, `AchievementCard.tsx`
- [ ] `MyPerformancePage.tsx`, `RankingPage.tsx`
- [ ] Rutas `/dashboard/my-performance` y `/dashboard/ranking` en React Router
- [ ] Links en menú lateral del dashboard

### Tests
- [ ] Tests unitarios de fórmula de puntos (edge cases: orden tardía, rating máximo)
- [ ] Tests unitarios de checkAndAwardBadges (idempotencia, condiciones límite)
- [ ] Tests de integración de rutas
- [ ] Tests E2E con Cypress
