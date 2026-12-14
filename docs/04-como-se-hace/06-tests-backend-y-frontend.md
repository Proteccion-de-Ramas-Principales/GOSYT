# 06 — Cómo Escribir Tests en Backend (Jest) y Frontend (Vitest)

---

## 1. Backend — Tests Unitarios de Servicios (`backend/src/__tests__/services/`)

Patrón tomado de `backend/src/__tests__/services/workOrder.service.test.ts`:
- Se mockean los **repositorios** (`jest.mock(...)`), **Socket.io** (`getIO`) y servicios externos (Cloudinary, Resend, Stripe).
- Así las pruebas corren en milisegundos sin necesidad de PostgreSQL ni MongoDB levantados.

```ts
// Esqueleto mínimo
jest.mock('../../repositories/postgreSQL/mi.repository.pg', () => ({
  miRepository: { findById: jest.fn(), create: jest.fn() },
}));

const mockEmit = jest.fn();
jest.mock('../../sockets/socketServer', () => ({
  getIO: jest.fn(() => ({ to: jest.fn(() => ({ emit: mockEmit })) })),
}));

describe('MiService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rechaza acceso si el recurso pertenece a otra empresa (404)', async () => {
    (workOrderRepository.findById as jest.Mock).mockResolvedValue(null);
    await expect(miService.hacerAlgo(99, 2 /* otra company */)).rejects.toThrow('Orden no encontrada');
  });
});
```

### Tests de Integración HTTP (`backend/src/__tests__/integration/`)
Usan **Supertest** montando la app Express o un router con `AuthenticateToken` / tokens de prueba para validar códigos `401`, `403`, `400` y `200`/`201`.

**Ejecutar en backend:**
```bash
cd backend
pnpm test                          # toda la suite
pnpm test -- workOrder.service     # un solo archivo
```

---

## 2. Frontend — Tests con Vitest + Testing Library

Patrón tomado de `frontend/src/features/work-orders/__tests__/WorkOrderDetailModal.test.tsx`:
- Mockea `@/contexts/AuthContexts` (`useAuth`) para simular distintos roles (`owner`, `jefe`, `tecnico`, `superadmin`).
- Mockea `@/config/features` (`isFeatureEnabled`) para probar el componente con el feature flag activado y desactivado.
- Mockea los hooks de `api/` o TanStack Query cuando pruebes componentes de presentación.

```tsx
const mockFeaturesState: Record<string, boolean> = { PHOTOS: true };
vi.mock('@/config/features', () => ({
  isFeatureEnabled: (f: string) => Boolean(mockFeaturesState[f]),
}));
```

**Ejecutar en frontend:**
```bash
cd frontend
pnpm test -- --run                       # toda la suite una vez
pnpm test -- --run ChatTab.test.tsx      # un solo archivo
```

---

## 3. Regla mínima de cobertura por fase

Cada fase nueva debe incluir como mínimo pruebas para:
1. **Camino feliz** (crear, listar, actualizar/borrar).
2. **Validación de entrada** (`400` si faltan campos o hay valores negativos/inválidos).
3. **Permisos por rol** (`403` si un `tecnico` intenta una acción de `owner`/`jefe`, o de una orden donde no está asignado).
4. **Aislamiento multiempresa** (`companyId` distinto no puede ver ni modificar registros).
5. **Frontend:** renderizado en estados de carga, vacío, error y respetando el feature flag.
