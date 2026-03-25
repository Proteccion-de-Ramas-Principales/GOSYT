import { renderHook, act } from '@testing-library/react';
import { useAuthApi } from '../api/useAuthApi.js';
import { peticionAuth } from '../../utils/http/request.js';
import { vi, describe, beforeEach, it, expect } from 'vitest';

// ─── Mocks ───
// Falsificamos las dependencias externas para aislar la lógica del Hook
vi.mock('../../utils/http/request.js', () => ({
  peticionAuth: vi.fn(),
}));

vi.mock('../../utils/alert.js', () => ({
  showErrorAlert: vi.fn(),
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
    (peticionAuth as any).mockResolvedValueOnce(mockResponse);

    // Renderizamos el hook de React en memoria
    const { result } = renderHook(() => useAuthApi());

    // 2. Act (Actuar)
    let loginData;
    await act(async () => {
      loginData = await result.current.login({ email: 'test@test.com', password: '123' });
    });

    // 3. Assert (Verificar)
    // Verificamos que la petición se hizo al endpoint correcto
    expect(peticionAuth).toHaveBeenCalledWith(
        'login-users', 
        { email: 'test@test.com', password: '123' }, 
        expect.any(Object)
    );
    // Verificamos que el Hook devolvió los datos correctamente extraídos
    expect(loginData).toEqual(mockResponse.data);
  });

  it('debe enviar la petición de borrar usuario al endpoint correcto', async () => {
    // 1. Arrange (Preparar)
    // Tal como dijiste, simulamos una respuesta simple porque borrar no devuelve datos complejos
    const mockResponse = { data: { message: "Usuario eliminado correctamente", id: 99 } };
    (peticionAuth as any).mockResolvedValueOnce(mockResponse);

    const { result } = renderHook(() => useAuthApi());

    // 2. Act (Actuar)
    await act(async () => {
      await result.current.deleteUser(99); 
    });

    // 3. Assert (Verificar)
    // Tal como dijiste, la ruta concreta incluye el ID. El payload es null y usamos DELETE.
    expect(peticionAuth).toHaveBeenCalledWith(
        'users/99', 
        null, 
        expect.objectContaining({ method: 'DELETE' })
    );
  });
});

