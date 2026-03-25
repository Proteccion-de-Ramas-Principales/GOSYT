# 📚 Fase 8 — Gamificación y Rankings: Cómo se Conecta Todo

## ¿Qué vamos a construir?

Un sistema que motiva a los técnicos a trabajar mejor poniendo su desempeño en números visibles:

| Feature | Descripción |
|---------|-------------|
| 🏆 Puntos por orden | Cada orden completada suma puntos según calidad y tiempo |
| 🥇 Rankings | Tabla de posiciones semanal/mensual/anual por empresa |
| 🎖️ Logros (Badges) | Medallas digitales al alcanzar hitos (50 órdenes, 0 retrasos) |
| 📊 Mi desempeño | Dashboard personal del técnico con su progreso |

---

## 🧱 Arquitectura: Cómo se Conecta

```
Al completar una orden:
    orderService.complete(orderId)
        → gamificationService.calculateAndAward(order, technicianId)
            → Calcular puntos (fórmula basada en tiempo + calidad)
            → PointLog.create() en PostgreSQL
            → Verificar si el técnico alcanzó algún logro nuevo
            → Si hay logro nuevo → TechnicianBadge.create()
            → Socket.io: emitir 'gamification:points' al técnico
            → Socket.io: emitir 'gamification:ranking-update' a la empresa

Frontend (técnico):
    MyPerformancePage.tsx
        ← GET /gamification/my-stats
        ← WebSocket: 'gamification:points'  (actualización en tiempo real)
```

---

## 🛠️ Herramientas a Instalar

```bash
# No se requieren nueva instalaciones — usamos las que ya tenemos:
# - Sequelize (modelos PostgreSQL)
# - Socket.io (ya instalado)
# - Jest + Supertest (para tests)
```

---

## 📁 Archivos Nuevos que Crearás

### Backend
```
backend/src/
├── models/pg/
│   ├── PointLog.pg.ts       ← Registro de puntos ganados por orden
│   ├── Badge.pg.ts          ← Definición de logros (50 órdenes, etc.)
│   └── TechnicianBadge.pg.ts ← Logros desbloqueados por cada técnico
├── services/
│   └── gamification.service.ts  ← Lógica de puntos y logros
├── repositories/
│   └── gamificationRepository.pg.ts
├── controllers/
│   └── gamification.controller.ts
└── routes/
    └── gamification.routes.ts
```

### Frontend
```
frontend/src/
├── pages/dashboard/
│   ├── MyPerformancePage.tsx  ← Vista del técnico con sus stats
│   └── RankingPage.tsx        ← Tabla de posiciones del equipo
├── hooks/
│   └── useGamification.ts
└── components/gamification/
    ├── PointsBadge.tsx         ← Badge animado de puntos ganados
    ├── RankingTable.tsx        ← Tabla de posiciones
    └── AchievementCard.tsx     ← Tarjeta de logro desbloqueado
```

---

## 💡 Concepto Clave: La Fórmula de Puntos

```typescript
// Puntos = (puntos base) × (multiplicador de tiempo) × (multiplicador de calidad)

const calculatePoints = (order: Order): number => {
    const BASE_POINTS = 100;

    // Multiplicador de tiempo: completó antes del estimado
    const timeRatio = order.estimatedTime / order.actualTime;
    const timeMult = Math.min(timeRatio, 1.5); // máximo 1.5x

    // Multiplicador de calidad: rating del manager (1-5)
    const qualityMult = (order.managerRating || 3) / 3;

    return Math.round(BASE_POINTS * timeMult * qualityMult);
};
// Ejemplo: orden de 100 puntos base, 20% más rápido de lo estimado, rating 4/5
// = 100 × 1.2 × 1.33 = 160 puntos
```

---

## ✅ Tests que Debes Escribir en Esta Fase

| Test | Tipo | Qué verifica |
|------|------|-------------|
| `gamification.service.test.ts` | Unitario | Fórmula de puntos correcta para distintos escenarios |
| `badge.award.test.ts` | Unitario | Logro se concede al llegar al hito (no antes, no duplicado) |
| `gamification.routes.test.ts` | Integración | Técnico solo ve sus stats, no las de otro técnico |
| `ranking.cy.ts` | E2E | Owner ve tabla de posiciones de su empresa |
| `my-performance.cy.ts` | E2E | Técnico ve sus puntos actualizarse en tiempo real |

---

## 📖 Concepto: ¿Qué es un Logro (Badge)?

Un logro es un objeto predefinido en BD con una **condición**:

```typescript
// Logros predefinidos en seed
const BADGES = [
    { id: 1, name: '🌟 Primer paso',   condition: 'orders_completed >= 1'  },
    { id: 2, name: '🔥 En racha',      condition: 'orders_no_delay >= 10'  },
    { id: 3, name: '⚡ Velocista',     condition: 'avg_time_ratio >= 1.3'  },
    { id: 4, name: '💎 Pro',          condition: 'orders_completed >= 50'  },
    { id: 5, name: '👑 Leyenda',      condition: 'orders_completed >= 200' },
];
```

Cada vez que un técnico completa una orden, el sistema verifica si alcanzó alguna condición nueva.
