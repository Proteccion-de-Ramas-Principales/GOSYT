import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import routeAuth from '../../routes/auth.routes';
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

describe('Auth Routes — Retiro de rutas de prueba y protección', () => {
    it('responde 404 en las rutas de prueba retiradas (/gosyt/supervisor y /gosyt/tecnico)', async () => {
        const app = createApp();

        const resSupervisor = await request(app).get('/gosyt/supervisor');
        const resTecnico = await request(app).get('/gosyt/tecnico');

        expect(resSupervisor.status).toBe(404);
        expect(resTecnico.status).toBe(404);
    });

    it('rechaza con 401 a usuarios no autenticados en /gosyt/me', async () => {
        const app = createApp();

        const res = await request(app).get('/gosyt/me');

        expect(res.status).toBe(401);
    });
});
