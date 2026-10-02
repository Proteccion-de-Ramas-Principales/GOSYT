import { renderHook, act } from '@testing-library/react';
import { useLeadApi } from '@/features/lead/api/useLeadApi';
import { request } from '@/services/http/request';
import { vi, describe, beforeEach, it, expect } from 'vitest';

// Falsificamos request para aislar el extractor del endpoint validate-token
vi.mock('@/services/http/request', () => ({
  request: vi.fn(),
}));

vi.mock('@/services/alert', () => ({
  showErrorToast: vi.fn(),
  showSuccessToast: vi.fn(),
}));

describe('useLeadApi.validateInvitationToken', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('llama al endpoint con el token y retorna lead { email, company }', async () => {
    const mockResponse = {
      success: true,
      message: 'Token validado correctamente.',
      data: { lead: { email: 'owner@demo.com', company: 'Demo SAS' } },
    };
    (request as any).mockResolvedValueOnce(mockResponse);

    const { result } = renderHook(() => useLeadApi());

    let lead;
    await act(async () => {
      lead = await result.current.validateInvitationToken('abc123');
    });

    expect(request).toHaveBeenCalledWith(
      'validate-token?token=abc123',
      null,
      expect.objectContaining({ method: 'GET' }),
    );
    expect(lead).toEqual({ email: 'owner@demo.com', company: 'Demo SAS' });
  });
});
