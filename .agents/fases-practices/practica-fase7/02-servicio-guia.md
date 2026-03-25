# 02 — Backend: Servicios de Analítica e IA (Fase 7)

## 🧠 El Concepto: ¿Cómo se conecta al sistema?
Estos servicios son los **Analistas de Datos**.
1. **AnalyticsService**: Suma, promedia y cruza datos (Cuántas órdenes completadas hoy, qué técnico tiene más carga).
2. **AiService**: Toma esos números planos, los convierte a texto plano (Prompt) y se lo manda a la API de OpenAI para que devuelva una conclusión en lenguaje humano.

---

## 🛠️ Esqueleto para la Práctica

```bash
# TODO: Recuerda instalar el SDK oficial en Backend
npm install openai
```

### 1. Servicio Analítico (`backend/src/services/analytics.service.ts`)

```typescript
import { WorkOrderPg } from '../models/pg/WorkOrder.pg';
import { UserPg } from '../models/pg/User.pg';

export class AnalyticsService {
    
    // TODO 1: getDashboardKpis()
    // 💡 Implementa lógica para:
    // - Consultas count() de WorkOrders (pendientes vs completadas)
    // - Consultas count() de Técnicos activos
    async getDashboardKpis(companyId: number) {
        // Tu código aquí
    }

    // TODO 2: (Para el futuro) detectAnomalies()
    // Si Juan promedio hace 5 órdenes al día, y lleva 3 días haciendo 0, disparar alerta.
}

export const analyticsService = new AnalyticsService();
```

---

### 2. Servicio de Inteligencia Artificial (`backend/src/services/ai.service.ts`)

```typescript
import OpenAI from 'openai';
import { analyticsService } from './analytics.service';
import { AiQueryModel } from '../models/mongo/AiQuery';

export class AiService {
    // Inicializa el SDK de OpenAI leyendo la .env
    private openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    // TODO 1: Implementar askAssistant()
    // 💡 Pasos:
    // 1. Llama a analyticsService.getDashboardKpis(companyId) para tener "El Contexto Real".
    // 2. Construye un super Prompt: 
    //    `Actúa como analista de GOSYT. Estos son mis datos: ${JSON.stringify(kpis)}. El usuario pregunta: ${pregunta}`
    // 3. const response = await this.openai.chat.completions.create({ model: 'gpt-4o-mini', messages: [...] })
    // 4. Guarda la query en AiQueryModel() de Mongoose para cobrar/historial.
    // 5. Retorna response.choices[0].message.content
    
    async askAssistant(companyId: number, userId: number, userPrompt: string) {
        // Tu código aquí
    }
}

export const aiService = new AiService();
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. Si usamos a OpenAI cada vez que el dueño entra al Dashboard, nuestra factura será millonaria y GOSYT será lentísimo. **¿Cómo haces para que el Resumen Semanal por IA no mate el servidor de node ni tu billetera?**
2. Si la IA alucina y responde "Deberías despedir a Juan", ¿cómo limitas a la IA para que solo hable de los KPIs numéricos y mantenga un tono profesional?
