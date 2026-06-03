# Guía Backend: Servicio de IA y Analítica (Node.js + TypeScript)

## 1. Estructura del AI Service

Crea `backend/src/services/ai.service.ts`:

```typescript
import OpenAI from "openai";
// Importar el repositorio para obtener contexto de la BD
import { AnalyticsRepository } from "../repositories/analyticsRepository.pg";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export class AIService {
  private analyticsRepo: AnalyticsRepository;

  constructor() {
    this.analyticsRepo = new AnalyticsRepository();
  }

  async handleQuery(companyId: number, userMessage: string): Promise<string> {
    // PASO 1: Obtener el contexto real de la empresa desde la BD
    const stats = await this.analyticsRepo.getKpiSummary(companyId);

    // PASO 2: Construir el prompt con ese contexto
    const systemPrompt = `
      Eres un asistente operacional de GOSYT para la empresa ID: ${companyId}.
      Solo respondes sobre la operación de campo. Responde siempre en español, de forma concisa.
      
      Estado actual de operaciones:
      - Órdenes pendientes: ${stats.pendingOrders}
      - Órdenes en progreso: ${stats.inProgressOrders}
      - Órdenes completadas este mes: ${stats.completedThisMonth}
      - Técnicos activos: ${stats.activeTechnicians}
      - Técnico más cargado: ${stats.busiestTechnician ?? 'N/A'}
    `;

    // PASO 3: Llamar a OpenAI
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      max_tokens: 250, // Limitar tokens para reducir costos
    });

    return completion.choices[0].message.content ?? "No pude generar una respuesta.";
  }
}
```

## 2. Repositorio de Analítica

Crea `backend/src/repositories/analyticsRepository.pg.ts`:

```typescript
import { db } from "../config/db"; // Tu instancia de Sequelize o query runner

export class AnalyticsRepository {
  async getKpiSummary(companyId: number) {
    // Ejemplo con Sequelize raw queries
    const [pending] = await db.query(
      `SELECT COUNT(*) as count FROM work_orders WHERE company_id = :companyId AND status = 'pending'`,
      { replacements: { companyId }, type: "SELECT" }
    );
    const [inProgress] = await db.query(
      `SELECT COUNT(*) as count FROM work_orders WHERE company_id = :companyId AND status = 'in_progress'`,
      { replacements: { companyId }, type: "SELECT" }
    );
    const [completed] = await db.query(
      `SELECT COUNT(*) as count FROM work_orders 
       WHERE company_id = :companyId AND status = 'completed' 
       AND created_at >= date_trunc('month', now())`,
      { replacements: { companyId }, type: "SELECT" }
    );
    const [busiest] = await db.query(
      `SELECT u.first_name, u.first_last_name, COUNT(wo.id) as order_count
       FROM work_orders wo JOIN users u ON wo.technician_id = u.id
       WHERE wo.company_id = :companyId AND wo.status IN ('pending', 'in_progress')
       GROUP BY u.id ORDER BY order_count DESC LIMIT 1`,
      { replacements: { companyId }, type: "SELECT" }
    ) as any[];

    return {
      pendingOrders: (pending as any)?.count ?? 0,
      inProgressOrders: (inProgress as any)?.count ?? 0,
      completedThisMonth: (completed as any)?.count ?? 0,
      activeTechnicians: 0, // Add your query
      busiestTechnician: busiest
        ? `${busiest.first_name} ${busiest.first_last_name} (${busiest.order_count} órdenes)`
        : null,
    };
  }

  // KPIs para el Dashboard gráfico
  async getOrdersByWeek(companyId: number) {
    const rows = await db.query(
      `SELECT 
         date_trunc('day', created_at) as day,
         status,
         COUNT(*) as count
       FROM work_orders
       WHERE company_id = :companyId 
         AND created_at >= now() - interval '30 days'
       GROUP BY day, status
       ORDER BY day`,
      { replacements: { companyId }, type: "SELECT" }
    );
    return rows;
  }
}
```

## 3. Controller + Rutas

Crea `backend/src/controllers/ai.controller.ts`:
```typescript
import { Request, Response } from "express";
import { AIService } from "../services/ai.service";

const aiService = new AIService();

export const queryAI = async (req: Request, res: Response) => {
  try {
    const { message } = req.body as { message: string };
    const companyId = (req as any).user?.companyId;

    if (!message || !companyId) {
      return res.status(400).json({ error: "Mensaje y companyId son requeridos" });
    }
    const response = await aiService.handleQuery(companyId, message);
    res.json({ response });
  } catch (error) {
    console.error("Error en AI query:", error);
    res.status(500).json({ error: "Error en el servicio de IA" });
  }
};
```

Registra en `ai.routes.ts`:
```typescript
router.post("/query", verifyToken, queryAI);
router.get("/kpis", verifyToken, verifyRole(["owner", "jefe"]), getKpis);
```

## Mejores Prácticas
1. **NUNCA expongas la API Key en el Frontend**: la Key de OpenAI solo existe en el `.env` del servidor. El Frontend solo habla con TU Backend.
2. **Rate Limiting**: Usa `express-rate-limit` para que un mismo usuario no abuse la IA (ej. máx 10 preguntas por minuto).
3. **Caché de Contexto**: Si el mismo `companyId` hace muchas consultas, guarda el resultado de `getKpiSummary` en Redis con TTL de 60 segundos, evitando consultas repetidas a la BD.
