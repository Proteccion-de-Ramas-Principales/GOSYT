# Captura de errores (Error Boundaries) y monitoreo con Sentry

## 🧠 Conceptos y Explicación Profunda
**El problema del silencio:** Si tu aplicación sube a producción y a un usuario no le funciona el botón de "Pagar", ¿cómo te enteras? Seguramente no te enteres hasta que el usuario envíe un email enojado a soporte 3 días después. 
Sentry (u otras herramientas como Datadog o LogRocket) son radares telepáticos. Cuando ocurre un error (una excepción, un valor nulo inesperado) en el navegador del cliente o en tu servidor Node, interceptan el error, guardan una foto del contexto (navegador, OS, usuario logueado, parámetros enviados) y te envían una alerta de Slack/Email al instante.

Por otro lado, **Error Boundaries** en React es un mecanismo de resiliencia. Si un botón falla al renderizar, en lugar de destruir TODA la pantalla de React dejándola en blanco para el usuario, envuelve la falla en una "caja de seguridad" y muestra un mensaje elegante.

## 🚫 El problema (Lo que NO debes hacer)
```tsx
// ❌ En Frontend: Dejar a React caer en cascada
const PanelEstadisticas = ({ data }) => {
  // Si 'data' viene null por error del backend, map() tirará una excepción.
  // Como no hay Error Boundary, TODA la aplicación de React colapsará.
  return <div>{data.map(item => <p>{item}</p>)}</div>;
};

// ❌ En Backend: Tragarse el error (Swallowing errors)
app.post('/api/crear', async (req, res) => {
  try {
    await funcionPeligrosa();
  } catch (error) {
    console.log(error); // ❌ El equipo jamás verá este log en un servidor remoto.
    res.status(500).send("Error");
  }
});
```

## ✅ La solución y Ejemplos Prácticos (GOSYT)

### Backend (Node.js) con Controlador Global de Errores
Cualquier error en tus servicios/controladores debe ser propagado hacia arriba para que Express (y Sentry) lo atrapen.

```typescript
// src/controllers/user.controller.ts
import { NextFunction, Request, Response } from 'express';

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userService.update(req.body);
    res.json(user);
  } catch (error) {
    // ✅ BIEN: Pasar el error a la capa superior (Express). 
    // No hagas console.log, delega en el middleware global.
    next(error); 
  }
};

// src/app.ts (Al final de todas tus rutas)
// Este middleware atrapa TODOS los next(error) de la app
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  // 1. Notificar a Sentry para que el equipo lo vea
  if (process.env.NODE_ENV === 'production') {
    Sentry.captureException(err, { user: { id: req.user?.id } });
  } else {
    console.error(err); // Solo en local
  }

  // 2. Responder al cliente de forma segura (sin filtrar info sensible)
  res.status(500).json({
    message: "Ocurrió un error interno.",
    errorId: Sentry.lastEventId() // El usuario puede darle este ID a soporte
  });
});
```

### Frontend (React Error Boundaries Granulares)
No uses un solo ErrorBoundary global. Ponlos estratégicamente.

```tsx
import { ErrorBoundary } from '@sentry/react';

const FallbackWidget = () => (
  <div className="p-4 bg-red-50 border border-red-200 rounded">
    <p>Ocurrió un problema cargando esta sección específica.</p>
  </div>
);

export const DashboardView = () => {
  return (
    <div className="layout">
      <Sidebar />
      <main>
        <Encabezado />
        
        {/* Si los gráficos explotan, el Sidebar y Encabezado SEGUIRÁN FUNCIONANDO */}
        <ErrorBoundary fallback={<FallbackWidget />}>
          <GraficosAvanzadosQuePuedenFallar />
        </ErrorBoundary>
      </main>
    </div>
  );
};
```

## 🚀 Playbook: Cómo aplicarlo en futuras features
Dentro de unos meses crearás una pasarela de **Módulo de Facturación**.
1. **Frontend:** Construyes el componente `<ListaDeFacturas />`. Lo envuelves en un `<ErrorBoundary>` para que, si el parseo de fechas de una factura falla, el usuario aún pueda navegar por el resto del sistema de configuración.
2. **Backend:** Creas el servicio `facturacion.service.ts`. Si ocurre un fallo conectando con Stripe, haces un `throw new Error("Stripe Falló")`.
3. **No te lo tragues:** En el controlador de Express, el bloque `catch (error)` hace `next(error)`. 
4. **Tranquilidad:** Sabes que gracias al Middleware Global, el error irá directo al Slack de tu equipo con toda la traza de ejecución, y el usuario verá un mensaje "500 Internal Error", sin revelar tokens ni llaves secretas.

## ✅ Checklist de validación final
- [ ] ¿Los bloques `catch` en mis controladores backend llaman a `next(error)` en lugar de ocultar el error?
- [ ] ¿Las piezas visuales independientes más complejas (Widgets, Modales, Formularios grandes) están envueltas en un `<ErrorBoundary>`?
- [ ] Cuando desarrollo y pruebo localmente, ¿provoco errores intencionales para verificar que la UI Fallback aparece correctamente y no crashea la pantalla entera?
