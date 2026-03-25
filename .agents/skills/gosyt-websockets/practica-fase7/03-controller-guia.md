# 03 — Controller y Rutas: IA y Analítica (Fase 7)

## Concepto

El Controller es el **portero**: recibe la petición HTTP, valida lo mínimo (que existan los campos),
llama al servicio, y devuelve la respuesta. Nada más.

---

## Rutas Nuevas

| Método | Ruta | Descripción | Middlewares |
|--------|------|-------------|-------------|
| `POST` | `/gosyt/ai/query` | Envía pregunta al asistente IA | Auth + Subscription + Role(owner,jefe) |
| `GET` | `/gosyt/ai/history` | Obtiene historial de preguntas | Auth + Subscription |
| `GET` | `/gosyt/analytics/kpis` | KPIs del dashboard | Auth + Subscription + Role(owner,jefe) |
| `GET` | `/gosyt/analytics/alerts` | Alertas activas | Auth + Subscription + Role(owner,jefe) |
| `PATCH` | `/gosyt/analytics/alerts/:id/read` | Marcar alerta como leída | Auth |

---

## Controller: `ai.controller.ts`

### 📄 `backend/src/controllers/ai.controller.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
// TODO: Importar aiService

export class AiController {

    // TODO: Método query(req, res, next)
    // 1. Extraer companyId y userId de req.user (ya lo pone el middleware de Auth)
    // 2. Extraer message del req.body — si no existe, lanzar BadRequest
    // 3. Llamar a aiService.query(companyId, userId, message)
    // 4. Retornar 200 con la respuesta
    // Recuerda: envolver en try/catch con next(error)

    // TODO: Método getHistory(req, res, next)
    // 1. Extraer companyId y userId de req.user
    // 2. Llamar a aiService.getHistory(companyId, userId)
    // 3. Retornar 200 con el historial
}

const aiController = new AiController();
export default aiController;
```

---

## Controller: `analytics.controller.ts`

### 📄 `backend/src/controllers/analytics.controller.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
// TODO: Importar analyticsService

export class AnalyticsController {

    // TODO: Método getKpis(req, res, next)
    // 1. Extraer companyId de req.user
    // 2. Extraer period de req.query (default: 'week')
    // 3. Validar que period sea 'week' | 'month' | 'year', si no → BadRequest
    // 4. Llamar a analyticsService.getKpis(companyId, period)
    // 5. Retornar 200 con los KPIs

    // TODO: Método getAlerts(req, res, next)
    // 1. Extraer companyId de req.user
    // 2. Llamar a analyticsService.getAlerts(companyId)
    // 3. Retornar 200 con lista de alertas

    // TODO: Método markAlertRead(req, res, next)
    // 1. Extraer alertId de req.params.id — convertir a number
    // 2. Llamar a analyticsService.markAlertRead(alertId)
    // 3. Retornar 200 con mensaje de éxito
}

const analyticsController = new AnalyticsController();
export default analyticsController;
```

---

## Rutas: `ai.routes.ts` y `analytics.routes.ts`

### 📄 `backend/src/routes/ai.routes.ts`

```typescript
import { Router } from 'express';
// TODO: Importar aiController
// TODO: Importar middlewares: AuthenticateToken, checkSubscription, VerifyRole

const router = Router();

// TODO: Definir las rutas usando los middlewares en cadena:
// router.post('/query', AuthenticateToken, checkSubscription, VerifyRole(['owner','jefe']), aiController.query)
// router.get('/history', AuthenticateToken, checkSubscription, aiController.getHistory)

export default router;
```

### 📄 `backend/src/routes/analytics.routes.ts`

```typescript
// TODO: Igual que ai.routes.ts pero para las 3 rutas de analytics
```

### Registrar en el index de rutas principal

```typescript
// TODO: En el archivo principal de rutas (app.ts o index.ts)
// app.use('/gosyt/ai', aiRoutes);
// app.use('/gosyt/analytics', analyticsRoutes);
```

---

## Tests de los Controllers (Integración)

### 📄 `backend/src/__tests__/integration/ai.routes.test.ts`

```typescript
// TODO: Usar supertest + jest
// TODO: Mock completo de aiService (no queremos llamar a OpenAI en tests)

// Test 1: POST /ai/query sin token → 401
// Test 2: POST /ai/query sin body.message → 400
// Test 3: POST /ai/query con token válido y message → 200 + { response: string }
// Test 4: GET /ai/history con token válido → 200 + array
// Test 5: POST /ai/query con rol 'tecnico' → 403 (sin permiso)
```

### 📄 `backend/src/__tests__/integration/analytics.routes.test.ts`

```typescript
// Test 1: GET /analytics/kpis sin token → 401
// Test 2: GET /analytics/kpis con period inválido → 400
// Test 3: GET /analytics/kpis con token de owner → 200 + objeto con totalOrders
// Test 4: PATCH /analytics/alerts/:id/read → 200
// Test 5: PATCH /analytics/alerts/9999/read (no existe) → 404
```

---

## Checklist de Implementación

- [ ] Crear `ai.controller.ts`
- [ ] Crear `analytics.controller.ts`
- [ ] Crear `ai.routes.ts`
- [ ] Crear `analytics.routes.ts`
- [ ] Registrar ambas rutas en el archivo principal
- [ ] Probar con Postman/Thunder Client: `POST /gosyt/ai/query`
- [ ] Verificar que el middleware de roles bloquea técnicos en `/analytics/kpis`
- [ ] Escribir tests de integración
