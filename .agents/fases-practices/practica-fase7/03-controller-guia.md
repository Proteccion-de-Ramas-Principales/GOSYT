# 03 — Backend: Controladores y Rutas de Analítica (Fase 7)

## 🧠 El Concepto: ¿Cómo se conecta al sistema?
Igual que siempre: conectamos la capa HTTP REST.
La diferencia es que estos endpoints consumirán mucha memoria y procesamiento. Debes asegurarte de aplicar **Rate Limiting (Límite de peticiones)** agresivo a estas rutas específicas para evitar que agoten los tokens de OpenAI.

---

## 🛠️ Esqueleto para la Práctica

### 1. El Controlador (`backend/src/controllers/analytics.controller.ts`)

```typescript
import { Request, Response } from 'express';
import { analyticsService } from '../services/analytics.service';
import { aiService } from '../services/ai.service';

export class AnalyticsController {

    // TODO 1: getKpis(req, res)
    // 💡 Llama a analyticsService.getDashboardKpis(req.user.companyId)
    // Devuelve JSON puro.

    // TODO 2: askAi(req, res)
    // 💡 Llama a aiService.askAssistant(companyId, userId, req.body.prompt)
    // Asegúrate de usar Try/Catch porque la API de OpenAI se puede caer o dar Timeout.
}

export const analyticsController = new AnalyticsController();
```

---

### 2. Las Rutas Protegidas (`backend/src/routes/analytics.routes.ts`)

```typescript
import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller';
// TODO importar middlewares: AuthenticateToken, VerifyRole('Owner', 'Admin')

const router = Router();

// TODO 1: Agregar Rate Limiter específico para IA
// import rateLimit from 'express-rate-limit';
// const aiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: 'Límite de IA' })

// TODO 2: Declarar las rutas (TODAS OBLIGATORIAMENTE DEBEN VERIFICAR ROLE: 'Dueño' o 'Jefe')
// GET /kpis
// POST /ai/chat   <-- A esta le agregas el aiLimiter

export default router;
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. ¿A quién (Owner, Jefe, Técnico) le darías acceso a esta ruta de la IA? ¿Tiene sentido que un técnico pregunte por el rendimiento total de la empresa?
2. Si la API HTTP de OpenAI tarda 15 segundos en responder, nuestro controlador tardará 15 segundos en responder al Frontend. ¿Cómo le dices al usuario en la pantalla de React que no se desespere?
