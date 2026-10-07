import { renderHook, act } from '@testing-library/react';
import { useAuthApi } from '@/features/auth/api/useAuthApi';
import { request } from '@/services/http/request';
import { vi, describe, beforeEach, it, expect } from 'vitest';


// ─── Mocks ───
// Falsificamos las dependencias externas para aislar la lógica del Hook
vi.mock('@/services/http/request', () => ({
  request: vi.fn(),
}));

vi.mock('@/services/alert', () => ({
  showErrorToast: vi.fn(),
  showSuccessToast: vi.fn(),
}));

describe('useAuthApi Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks(); // Limpiamos contadores antes de cada test
  });

  it('debe iniciar sesión correctamente y retornar los datos', async () => {
    // 1. Arrange (Preparar)
    const mockResponse = { 
        data: { 
            token: 'fake-jwt', 
            user: { id: 1, email: 'test@test.com' } 
        } 
    };
    // Le decimos al mock qué devolver cuando sea llamado
    (request as any).mockResolvedValueOnce(mockResponse);

    // Renderizamos el hook de React en memoria
    const { result } = renderHook(() => useAuthApi());

    // 2. Act (Actuar)
    let loginData:any;
    await act(async () => {
      loginData = await result.current.login({ email: 'test@test.com', password: '123' });
    });

    // 3. Assert (Verificar)
    // Verificamos que la petición se hizo al endpoint correcto
    expect(request).toHaveBeenCalledWith(
        'login-users', 
        { email: 'test@test.com', password: '123' }, 
        expect.any(Object)
    );
    // Verificamos que el Hook devolvió la respuesta completa,
    // tal como la consume LoginPage (success/message/data)
    expect(loginData).toEqual(mockResponse);
    expect(loginData.data).toEqual({ token: 'fake-jwt', user: { id: 1, email: 'test@test.com' } });
  });

  it('debe enviar la petición de borrar usuario al endpoint correcto', async () => {
    // 1. Arrange (Preparar)
    // Tal como dijiste, simulamos una respuesta simple porque borrar no devuelve datos complejos
    const mockResponse = { data: { message: "Usuario eliminado correctamente", id: 99 } };
    (request as any).mockResolvedValueOnce(mockResponse);

    const { result } = renderHook(() => useAuthApi());

    // 2. Act (Actuar)
    await act(async () => {
      await result.current.deleteUser(99); 
    });

    // 3. Assert (Verificar)
    // Tal como dijiste, la ruta concreta incluye el ID. El payload es null y usamos DELETE.
    expect(request).toHaveBeenCalledWith(
        'users/99', 
        null, 
        expect.objectContaining({ method: 'DELETE' })
    );
  });
});

