# 02 — Servicio: IA y Analítica (Fase 7)

## Concepto

En esta fase tienes **2 servicios** separados:

| Servicio | Responsabilidad |
|----------|----------------|
| `ai.service.ts` | Comunicarse con OpenAI + inyectar contexto de la empresa |
| `analytics.service.ts` | Calcular KPIs + detectar anomalías + lanzar alertas |

**Regla:** El servicio NO sabe nada de Express (no toca `req` ni `res`). 
Solo recibe datos puros y retorna datos puros.

---

## Servicio 1: `ai.service.ts`

### 📄 `backend/src/services/ai.service.ts`

```typescript
import OpenAI from 'openai';
// TODO: Importar el repositorio de analytics (para construir contexto)
// TODO: Importar AiQueryModel (para guardar el historial)

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

class AiService {

    // TODO: Método buildContext(companyId: number): Promise<string>
    // Responsabilidad: consultar la BD y construir el "sistema prompt" con datos reales
    // Qué debe incluir el contexto:
    //   - Nombre de la empresa
    //   - Total de órdenes esta semana (pendientes, en progreso, completadas)
    //   - Nombre y número de órdenes de los técnicos más cargados
    //   - Alertas activas
    // Retorna un string con toda esta información formateada

    // TODO: Método query(companyId: number, userId: number, userMessage: string): Promise<string>
    // Pasos:
    //   1. Llamar a buildContext(companyId)
    //   2. Llamar a openai.chat.completions.create() con:
    //      - model: process.env.OPENAI_MODEL || 'gpt-4o-mini'
    //      - messages: [
    //          { role: 'system', content: contexto },
    //          { role: 'user', content: userMessage }
    //        ]
    //   3. Extraer la respuesta del modelo (choices[0].message.content)
    //   4. Guardar en AiQueryModel el par pregunta-respuesta con tokensUsed
    //   5. Retornar la respuesta como string

    // TODO: Método getHistory(companyId: number, userId: number): Promise<AiQuery[]>
    // Obtiene las últimas 20 preguntas del usuario en esa empresa
}

const aiService = new AiService();
export default aiService;
```

---

## Servicio 2: `analytics.service.ts`

### 📄 `backend/src/services/analytics.service.ts`

```typescript
// TODO: Importar analyticsRepository
// TODO: Importar AlertPg
// TODO: Importar getIO (para emitir alertas por WebSocket)

class AnalyticsService {

    // TODO: Método getKpis(companyId: number, period: 'week'|'month'|'year')
    // Retorna un objeto con:
    // {
    //   totalOrders: number,
    //   pendingOrders: number,
    //   completedOrders: number,
    //   avgResolutionTime: number,  ← en horas
    //   technicianLoad: Array<{ name, activeOrders }>,
    //   ordersByDay: Array<{ date, count }>
    // }

    // TODO: Método detectOverload(companyId: number): Promise<void>
    // Lógica:
    //   1. Obtener técnicos con más de 5 órdenes activas
    //   2. Por cada técnico sobrecargado:
    //      a. Verificar que no se creó ya una alerta hoy para ese técnico
    //      b. createAlert({ tipo: 'sobrecarga', severidad: 'alta', ... })
    //      c. Emitir por Socket: getIO().to(`company_${companyId}`).emit('alert:new', alerta)

    // TODO: Método getAlerts(companyId: number): Promise<Alert[]>
    // Retorna las alertas de los últimos 7 días sin leer

    // TODO: Método markAlertRead(alertId: number): Promise<void>
}

const analyticsService = new AnalyticsService();
export default analyticsService;
```

---

## Job: `predictionJob.ts`

### 📄 `backend/src/jobs/predictionJob.ts`

```typescript
import cron from 'node-cron';
// TODO: Importar analyticsService

// TODO: Configurar el cron job para correr cada 6 horas:
// cron.schedule('0 */6 * * *', async () => {
//     // 1. Obtener todas las empresas activas (con suscripción active)
//     // 2. Para cada empresa: await analyticsService.detectOverload(company.id)
//     console.log('🔮 Predicción de sobrecargas ejecutada');
// });

// TODO: Exportar la función de inicialización del job
// para llamarla desde el index.ts principal
```

> **Formato del cron** `'0 */6 * * *'` significa: cada 6 horas, al minuto 0
> Para pruebas en desarrollo usa `'*/30 * * * * *'` (cada 30 segundos)

---

## Tests de los Servicios

### 📄 `backend/src/__tests__/unit/ai.service.test.ts`

```typescript
// TODO: Mock de openai (jest.mock('openai'))
// TODO: Mock de analyticsRepository

// Test 1: buildContext debe incluir el nombre de la empresa
// Test 2: query debe guardar en AiQueryModel si la respuesta llega
// Test 3: query debe lanzar error si OPENAI_API_KEY no está definida
// Test 4: getHistory retorna array vacío si el usuario no tiene preguntas
```

### 📄 `backend/src/__tests__/unit/analytics.service.test.ts`

```typescript
// TODO: Mock de analyticsRepository 
// Mock: 1 técnico con 6 órdenes activas, 1 con 3 órdenes

// Test 1: getKpis retorna objeto con todas las claves esperadas
// Test 2: detectOverload crea AlertPg cuando hay técnico con > 5 órdenes
// Test 3: detectOverload NO crea alerta duplicada si ya existe una hoy
// Test 4: detectOverload emite 'alert:new' por Socket.io si crea alerta
```

---

## Checklist de Implementación

- [ ] Crear `ai.service.ts`
- [ ] Crear `analytics.service.ts`
- [ ] Crear `jobs/predictionJob.ts`
- [ ] Conectar el job en `backend/src/index.ts` (importar y llamar en el arranque)
- [ ] Agregar `OPENAI_API_KEY` y `OPENAI_MODEL` al `.env`
- [ ] Instalar dependencias: `npm install openai node-cron`
- [ ] Escribir tests unitarios
