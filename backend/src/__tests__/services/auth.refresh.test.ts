import authServices from '../../services/postgreSQL/auth.service';
import { UserPg } from '../../models/postgreSQL/User.pg';
import jwt from 'jsonwebtoken';
import AppError from '../../utils/AppError';

jest.mock('../../models/postgreSQL/User.pg');
jest.mock('jsonwebtoken');
jest.mock('../../config/dbPostgres', () => ({
    __esModule: true,
    default: {
        transaction: jest.fn().mockResolvedValue({
            commit: jest.fn(),
            rollback: jest.fn(),
        }),
    },
}));

describe('AuthService - refreshToken', () => {
    const mockToken = 'mock_refresh_token';

    beforeEach(() => {
        jest.clearAllMocks();
        process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
    });

    it('debe lanzar AppError (401) si no se proporciona token', async () => {
        try {
            await authServices.refreshToken('');
            fail('Debería haber lanzado un error');
        } catch (error: any) {
            expect(error).toBeInstanceOf(AppError);
            expect(error.statusCode).toBe(401);
            expect(error.message).toBe('Refresh token no proporcionado');
        }
    });

    it('debe retornar un nuevo accessToken si el refresh token es válido', async () => {
        // Mock jwt.verify para devolver el payload
        (jwt.verify as jest.Mock).mockReturnValue({ id: '1', role: 'owner', companyId: '10' });
        // Mock jwt.sign para devolver un token ficticio
        (jwt.sign as jest.Mock).mockReturnValue('new_mock_access_token');

        // Mock UserPg.findByPk para devolver el usuario
        (UserPg.findByPk as jest.Mock).mockResolvedValue({
            id: 1,
            role: 'owner',
            companyId: 10,
        });

        const result = await authServices.refreshToken(mockToken);

        expect(result.data).toHaveProperty('accessToken');
        expect(result.data?.accessToken).toBe('new_mock_access_token');
        expect(jwt.verify).toHaveBeenCalledWith(mockToken, 'test_refresh_secret');
    });

    it('debe lanzar AppError (401) si el token es inválido', async () => {
        (jwt.verify as jest.Mock).mockImplementation(() => {
            throw new Error('Invalid token');
        });

        try {
            await authServices.refreshToken(mockToken);
            fail('Debería haber lanzado un error');
        } catch (error: any) {
            expect(error).toBeInstanceOf(AppError);
            expect(error.statusCode).toBe(401);
            expect(error.message).toBe('Refresh token inválido o expirado');
        }
    });

    it('debe lanzar AppError (401) si el usuario ya no existe', async () => {
        (jwt.verify as jest.Mock).mockReturnValue({ id: '1', role: 'owner', companyId: '10' });
        (UserPg.findByPk as jest.Mock).mockResolvedValue(null);

        try {
            await authServices.refreshToken(mockToken);
            fail('Debería haber lanzado un error');
        } catch (error: any) {
            expect(error).toBeInstanceOf(AppError);
            expect(error.statusCode).toBe(401);
            expect(error.message).toBe('Usuario no encontrado');
        }
    });
});

