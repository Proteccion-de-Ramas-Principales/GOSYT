# practica-fase3b — Avisos de Suscripción (MVP antes de fases futuras)

## ¿Qué vamos a construir?

Alertas proactivas para que el owner nunca se quede bloqueado por sorpresa:

| Aviso | Cuándo se dispara | Canal |
|-------|------------------|-------|
| 🔔 Banner en dashboard | 7 días antes de vencer | Frontend (in-app) |
| 📧 Email de aviso | 7 y 3 días antes de vencer | Backend (nodemailer/Resend) |
| ⚠️ Aviso de límite de usuarios | Al llegar al 80% del maxUsers | Frontend (banner) |
| 🚫 Pantalla de bloqueo mejorada | Al vencerse | Frontend (ya existe, mejorar UX) |

---

## 🧱 Arquitectura

```
Cron Job (cada 24h a las 8am)
    ↓
subscriptionAlertJob.ts
    ↓
subscriptionService.checkExpiringSubscriptions()
    ├── Busca empresas que vencen en 7 días → envía email
    ├── Busca empresas que vencen en 3 días → envía email con urgencia
    └── Busca empresas vencidas hoy → envía email de "acceso bloqueado"

Frontend (al cargar el dashboard):
    ↓
useSubscriptionAlerts.ts
    ├── Calcula días restantes de la expiresAt (ya está en el contexto de Auth)
    └── Muestra banner según urgencia
```

---

## 🛠️ Herramientas a Instalar

```bash
# Opción A — Resend (más moderna, fácil de configurar, 3000 emails/mes gratis)
cd backend
npm install resend

# Opción B — Nodemailer con Gmail (si no quieres cuenta de Resend)
npm install nodemailer
npm install --save-dev @types/nodemailer
```

### ¿Por qué Resend sobre Nodemailer para el MVP?

| | Resend | Nodemailer |
|--|--------|------------|
| Setup | 5 minutos, solo API key | Configurar SMTP, App Password |
| Spam | Mejor entregabilidad | Depende del servidor |
| Gratis | 3000/mes | Sí (límites de Gmail) |
| Para aprender | SDK simple | Más "manual", educativo |

> **Recomendación MVP:** Resend. Cuando escales, migrar a AWS SES o SendGrid.

---

## Variables de Entorno

```env
# backend/.env
RESEND_API_KEY=re_...               # Obtener en resend.com/api-keys
EMAIL_FROM=no-reply@gosyt.com       # Debe ser un dominio verificado en Resend
                                    # Para pruebas gratuitas también puedes usar: onboarding@resend.dev
```

---

## Backend: Job de Alertas

### 📄 `backend/src/jobs/subscriptionAlertJob.ts`

```typescript
import cron from 'node-cron';
// TODO: Importar subscriptionRepository (para buscar empresas por expiresAt)
// TODO: Importar emailService (para enviar emails)

// Corre todos los días a las 8:00 AM
// Expresión cron: '0 8 * * *'

export const startSubscriptionAlertJob = () => {
    cron.schedule('0 8 * * *', async () => {
        console.log('📬 Verificando suscripciones próximas a vencer...');

        // TODO: Paso 1 — Buscar suscripciones que vencen en 7 días
        // const expiringIn7 = await subscriptionRepository.findExpiringIn(7);
        // for (const sub of expiringIn7) {
        //     await emailService.sendExpiryWarning(sub, 7);
        // }

        // TODO: Paso 2 — Buscar suscripciones que vencen en 3 días (recordatorio urgente)
        // const expiringIn3 = await subscriptionRepository.findExpiringIn(3);
        // for (const sub of expiringIn3) {
        //     await emailService.sendExpiryWarning(sub, 3);
        // }

        // TODO: Paso 3 — Buscar suscripciones que vencieron HOY
        // const expiredToday = await subscriptionRepository.findExpiredToday();
        // for (const sub of expiredToday) {
        //     await emailService.sendExpiredNotification(sub);
        // }
    });
};
```

---

## Backend: Repositorio — métodos nuevos en `subscriptionRepository.pg.ts`

```typescript
// TODO: Método findExpiringIn(days: number): Promise<SubscriptionWithCompany[]>
// Busca suscripciones que vencen en exactamente 'days' días (con un margen de ±1 hora):
//
// const targetDate = new Date();
// targetDate.setDate(targetDate.getDate() + days);
//
// SubscriptionPg.findAll({
//     where: {
//         status: 'active',
//         expiresAt: {
//             [Op.between]: [startOfDay(targetDate), endOfDay(targetDate)]
//         }
//     },
//     include: [{ model: CompanyPg, include: [UserPg] }]  // para tener el email del owner
// })

// TODO: Método findExpiredToday(): Promise<SubscriptionWithCompany[]>
// Igual pero busca expiresAt dentro de hoy y status aún 'active'
// (las vencidas de ayer ya habrán sido procesadas por el middleware checkSubscription)
```

---

## Backend: Servicio de Email

### 📄 `backend/src/services/email.service.ts`

```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

class EmailService {

    // TODO: Método sendExpiryWarning(subscription, daysLeft: number)
    // Envía email de aviso con plantilla HTML al owner de la empresa
    // El email debe incluir:
    //   - Nombre de la empresa
    //   - Días restantes (7 o 3)
    //   - Botón "Renovar ahora" → link al frontend /upgrade
    //
    // await resend.emails.send({
    //     from: process.env.EMAIL_FROM,
    //     to: ownerEmail,
    //     subject: `⚠️ Tu suscripción de GOSYT vence en ${daysLeft} días`,
    //     html: buildExpiryTemplate(companyName, daysLeft)
    // });

    // TODO: Método sendExpiredNotification(subscription)
    // Asunto: '🚫 Tu suscripción de GOSYT ha expirado'
    // Cuerpo: acceso bloqueado, botón de renovación urgente

    // TODO: Método sendWelcome(ownerEmail, companyName)
    // Para cuando una empresa se registra por primera vez
    // Bonus: mejorar la experiencia de onboarding

    // TODO: Función privada buildExpiryTemplate(companyName, daysLeft): string
    // Retorna HTML del email (puede ser simple, no necesita ser fancy)
}

const emailService = new EmailService();
export default emailService;
```

---

## Frontend: Hook `useSubscriptionAlerts.ts`

### 📄 `frontend/src/hooks/useSubscriptionAlerts.ts`

```typescript
import { useAuth } from '@/contexts/AuthContexts';

interface SubscriptionAlert {
    type: 'expiry-warning' | 'expiry-urgent' | 'expired' | 'user-limit' | null;
    daysLeft?: number;
    usersUsed?: number;
    usersMax?: number;
    message: string;
}

export const useSubscriptionAlerts = (): SubscriptionAlert => {
    const { subscription, company } = useAuth();
    // subscription viene del contexto (ya lo tenemos tras refreshProfile)

    // TODO: Calcular días restantes:
    // const today = new Date();
    // const expiresAt = new Date(subscription.expiresAt);
    // const daysLeft = Math.ceil((expiresAt.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    // TODO: Retornar el alerta correspondiente con prioridad:
    // 1. Si daysLeft <= 0 → { type: 'expired', message: 'Tu suscripción ha expirado. Renueva para continuar.' }
    // 2. Si daysLeft <= 3 → { type: 'expiry-urgent', daysLeft, message: `⚡ Solo quedan ${daysLeft} días. Renueva ahora.` }
    // 3. Si daysLeft <= 7 → { type: 'expiry-warning', daysLeft, message: `Tu suscripción vence en ${daysLeft} días.` }
    // 4. Calcular % de usuarios: usersUsed / subscription.maxUsers
    //    Si >= 80% → { type: 'user-limit', message: 'Estás cerca del límite de usuarios de tu plan.' }
    // 5. Si nada → { type: null, message: '' }
};
```

---

## Frontend: Componente `SubscriptionAlertBanner.tsx`

### 📄 `frontend/src/components/layout/SubscriptionAlertBanner.tsx`

```tsx
import { useSubscriptionAlerts } from '@/hooks/useSubscriptionAlerts';
import { useNavigate } from 'react-router-dom';

// Colores según urgencia:
// expiry-warning → fondo amarillo suave, texto oscuro
// expiry-urgent  → fondo naranja, texto blanco
// expired        → fondo rojo, texto blanco
// user-limit     → fondo azul suave

export default function SubscriptionAlertBanner() {
    const alert = useSubscriptionAlerts();
    const navigate = useNavigate();

    // TODO: Si alert.type === null → no renderizar nada (return null)

    // TODO: Renderizar banner fijo en la parte superior del dashboard:
    // ┌─────────────────────────────────────────────────────────────────┐
    // │ ⚠️ Tu suscripción vence en 5 días.    [Renovar ahora →]   [✕] │
    // └─────────────────────────────────────────────────────────────────┘

    return (
        <div className={`alert-banner alert-banner--${alert.type}`}>
            <span>{alert.message}</span>
            {alert.type !== 'user-limit' && (
                <button onClick={() => navigate('/upgrade')}>
                    Renovar ahora →
                </button>
            )}
            {alert.type === 'user-limit' && (
                <button onClick={() => navigate('/upgrade')}>
                    Ampliar plan →
                </button>
            )}
            {/* TODO: Botón X para cerrar el banner temporalmente */}
            {/* (guardar en sessionStorage para no volver a mostrarlo hasta la próxima sesión) */}
        </div>
    );
}
```

---

## Integrar en el Layout del Dashboard

```tsx
// TODO: En el componente raíz del dashboard (DashboardLayout.tsx o similar):
// Agregar <SubscriptionAlertBanner /> ENCIMA del contenido principal
// Solo renderizar si el usuario es owner o jefe (técnicos no gestionan pagos)

// Ejemplo:
// <SubscriptionAlertBanner />      ← nuevo
// <Sidebar />
// <main>{children}</main>
```

---

## Tests

### Backend
```typescript
// subscriptionAlertJob.test.ts (unitario):
// TODO: Test 1 — findExpiringIn(7) retorna solo empresas que vencen en 7 días
// TODO: Test 2 — Si no hay empresas por vencer, NO se llama a emailService
// TODO: Test 3 — sendExpiryWarning llama a resend.emails.send con el email correcto

// subscriptionRepository.test.ts (integración):
// TODO: Test 4 — findExpiringIn(7) no retorna suscripciones con status='cancelled'
// TODO: Test 5 — findExpiredToday no retorna las de ayer (ya procesadas)
```

### Frontend
```typescript
// useSubscriptionAlerts.test.ts (unitario):
// TODO: Test 1 — 5 días restantes → type: 'expiry-warning', daysLeft: 5
// TODO: Test 2 — 2 días restantes → type: 'expiry-urgent'
// TODO: Test 3 — 0 días restantes → type: 'expired'
// TODO: Test 4 — usuarios al 85% del límite → type: 'user-limit'
// TODO: Test 5 — status 'cancelled' con días positivos → type: 'expired'

// E2E Cypress:
// TODO: Owner con 5 días restantes → banner amarillo visible en dashboard
// TODO: Clic en "Renovar ahora" → navega a /upgrade
// TODO: Clic en ✕ → banner desaparece, no vuelve en la misma sesión
```

---

## Checklist de Implementación

**Backend (2–3 horas):**
- [ ] `npm install resend node-cron` (si no está instalado)
- [ ] Agregar `RESEND_API_KEY` y `EMAIL_FROM` en `.env`
- [ ] Crear `email.service.ts` con los 3 métodos
- [ ] Agregar `findExpiringIn(days)` y `findExpiredToday()` en `subscriptionRepository`
- [ ] Crear `subscriptionAlertJob.ts` con el cron a las 8am
- [ ] Llamar `startSubscriptionAlertJob()` desde `index.ts` al arrancar
- [ ] **Opcional pero recomendado:** `sendWelcome()` al registrar empresa nueva

**Frontend (1–2 horas):**
- [ ] Crear `useSubscriptionAlerts.ts` (lógica pura, no hace fetch)
- [ ] Crear `SubscriptionAlertBanner.tsx` con 3 estilos de urgencia
- [ ] Integrar banner en el layout del dashboard
- [ ] Botón X que cierra y guarda en `sessionStorage`
- [ ] Solo mostrar para role owner/jefe

> 💡 **No hace falta un endpoint nuevo** — toda la info necesaria ya viene en el
> JWT/perfil (`subscription.expiresAt`, `subscription.maxUsers`, `company.userCount`).
> El hook solo hace cálculos en el cliente.
