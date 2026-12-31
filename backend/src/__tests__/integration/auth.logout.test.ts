import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import routeAuth from '../../routes/auth.routes';
import authServices from '../../services/postgreSQL/auth.service';
import { errorHandler } from '../../utils/errorHandler';

jest.mock('../../services/postgreSQL/auth.service', () => ({
    __esModule: true,
    default: {
        login: jest.fn(),
        refreshToken: jest.fn(),
        registerOwnerAndCompany: jest.fn(),
        getMe: jest.fn(),
    },
}));

const createApp = () => {
    const app = express();
    app.use(cookieParser());
    app.use(express.json());
    app.use('/gosyt', routeAuth);
    app.use(errorHandler);
    return app;
};

describe('Auth Logout API Integration (POST /gosyt/logout)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('limpia la cookie refreshToken con el mismo path cuando se llama con cookie presente', async () => {
        const app = createApp();

        const res = await request(app)
            .post('/gosyt/logout')
            .set('Cookie', ['refreshToken=fake-refresh-token']);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            success: true,
            message: 'Sesión cerrada exitosamente',
            data: null,
        });
        expect(res.body.data).toBeNull();

        const setCookies = res.headers['set-cookie'] as unknown as string[] | undefined;
        expect(setCookies).toBeDefined();
        expect(setCookies![0]).toContain('refreshToken=;');
        expect(setCookies![0]).toContain('Path=/gosyt/refresh');
        expect(setCookies![0]).toContain('HttpOnly');
    });

    it('responde 200 y limpia la cookie incluso cuando se llama sin cookie', async () => {
        const app = createApp();

        const res = await request(app).post('/gosyt/logout');

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toBeNull();

        const setCookies = res.headers['set-cookie'] as unknown as string[] | undefined;
        expect(setCookies).toBeDefined();
        expect(setCookies![0]).toContain('refreshToken=;');
        expect(setCookies![0]).toContain('Path=/gosyt/refresh');
    });

    it('impide renovar sesión con /gosyt/refresh después de hacer logout en el mismo agente', async () => {
        const app = createApp();
        const agent = request.agent(app);

        (authServices.login as jest.Mock).mockResolvedValue({
            success: true,
            message: 'Inicio de sesion exitoso',
            data: {
                user: { id: 1, email: 'owner@empresa.com', role: 'owner' },
                accessToken: 'access-token-123',
                refreshToken: 'refresh-token-valid',
            },
        });
        (authServices.refreshToken as jest.Mock).mockResolvedValue({
            success: true,
            message: 'Token refrescado exitosamente',
            data: { accessToken: 'new-access-token-456' },
        });

        const loginRes = await agent
            .post('/gosyt/login-users')
            .send({ email: 'owner@empresa.com', password: 'Password123!' });
        expect(loginRes.status).toBe(200);
        expect(loginRes.body.data.refreshToken).toBeUndefined();

        const refreshBeforeLogout = await agent.post('/gosyt/refresh');
        expect(refreshBeforeLogout.status).toBe(200);
        expect(refreshBeforeLogout.body.data.accessToken).toBe('new-access-token-456');

        const logoutRes = await agent.post('/gosyt/logout');
        expect(logoutRes.status).toBe(200);

        const refreshAfterLogout = await agent.post('/gosyt/refresh');
        expect(refreshAfterLogout.status).toBe(401);
        expect(authServices.refreshToken).toHaveBeenCalledTimes(1);
    });
});
