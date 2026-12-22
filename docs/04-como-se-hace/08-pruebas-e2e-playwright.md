# 🎭 Cómo hacer pruebas End-to-End (E2E) con Playwright en GOSYT

Mientras **Jest** prueba el backend y **Vitest** prueba componentes React de forma aislada, **Playwright** abre un navegador real (Chromium), hace clics, llena formularios, valida responsive en móvil/escritorio y verifica que **Frontend + Backend + Base de Datos** funcionen juntos de punta a punta.

---

## 1. ¿Cuándo usar Playwright?

| Herramienta | Qué prueba | Velocidad |
|---|---|---|
| **Jest** (`backend/`) | Servicios, validadores y endpoints con mocks | Muy rápida |
| **Vitest** (`frontend/`) | Componentes React, hooks y formularios aislados | Muy rápida |
| **Playwright** (`frontend/e2e/`) | Flujos completos reales (login + F5, crear orden, chat, modal demo, responsive 360px) | Media (segundos/minutos) |

---

## 2. Instalación en `frontend/`

Ejecuta desde la carpeta `frontend/`:

```bash
cd frontend
pnpm add -D @playwright/test
pnpm exec playwright install chromium
```

Agrega estos scripts en `frontend/package.json`:

```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:report": "playwright show-report"
  }
}
```

---

## 3. Configuración recomendada (`frontend/playwright.config.ts`)

```ts
import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:5173";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
    },
    {
      name: "mobile-360",
      use: { ...devices["Pixel 5"], viewport: { width: 360, height: 800 } },
    },
  ],
});
```

---

## 4. Grabar pruebas automáticamente sin escribir código desde cero

Playwright incluye un grabador visual que genera el código TypeScript mientras tú navegas en GOSYT:

```bash
cd frontend
pnpm exec playwright codegen http://localhost:5173
```

---

## 5. Ejemplos reales para GOSYT

### Ejemplo A: Smoke test público y responsive (`frontend/e2e/landing.spec.ts`)

```ts
import { test, expect } from "@playwright/test";

test.describe("Landing y rutas públicas", () => {
  test("carga la landing sin desbordamiento horizontal ni errores de consola", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(consoleErrors).toEqual([]);
  });

  test("la ruta /corregir-solicitud sin token muestra mensaje controlado", async ({ page }) => {
    await page.goto("/corregir-solicitud");
    await expect(page.getByText(/enlace inválido o expirado/i)).toBeVisible();
  });
});
```

### Ejemplo B: Login + persistencia tras F5 (`frontend/e2e/auth-smoke.spec.ts`)

> Usa **únicamente credenciales de prueba** por variables de entorno (`E2E_EMAIL`, `E2E_PASSWORD`), nunca contraseñas reales en el código.

```ts
import { test, expect } from "@playwright/test";

const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;

test.describe("Autenticación y sesión", () => {
  test.skip(!email || !password, "Define E2E_EMAIL y E2E_PASSWORD para correr este test");

  test("inicia sesión y mantiene la sesión al recargar (refreshToken)", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/correo/i).fill(email!);
    await page.getByLabel(/contraseña/i).fill(password!);
    await page.getByRole("button", { name: /iniciar sesión/i }).click();

    await page.waitForURL(/\/dashboard/);
    await page.reload();
    await expect(page).toHaveURL(/\/dashboard/);
  });
});
```

---

## 6. Cómo ejecutar las pruebas

```bash
# Contra desarrollo local (con frontend y backend levantados)
cd frontend
pnpm test:e2e

# Modo visual interactivo paso a paso
pnpm test:e2e:ui

# Contra staging o producción (solo flujos de lectura/públicos)
PLAYWRIGHT_BASE_URL=https://gosyt.vercel.app pnpm test:e2e e2e/landing.spec.ts
```

---

## 7. Buenas prácticas en GOSYT

- **Nunca** ejecutes pruebas de creación de leads o pagos reales contra producción (`main`), para evitar spam de correos en Resend o cobros en Stripe.
- Guarda `playwright-report/` y `test-results/` en `.gitignore` para no subir capturas ni videos al repositorio.
- Prioriza selectores accesibles (`getByRole`, `getByLabel`, `getByText`) igual que en Vitest/Testing Library.
