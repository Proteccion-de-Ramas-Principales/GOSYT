import express from 'express';
import request from 'supertest';
import mongoose from 'mongoose';
import routerHealth from '../../routes/health.routes';
import sequelize from '../../config/dbPostgres';

jest.mock('../../config/dbPostgres', () => ({
    __esModule: true,
    default: {
        authenticate: jest.fn(),
    },
}));

describe('Healthcheck API (GET /gosyt/health)', () => {
    const originalReadyState = mongoose.connection.readyState;

    afterEach(() => {
        jest.clearAllMocks();
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: originalReadyState,
            configurable: true,
        });
    });

    it('responde 200 ok cuando PostgreSQL y MongoDB están conectados', async () => {
        (sequelize.authenticate as jest.Mock).mockResolvedValue(undefined);
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: 1,
            configurable: true,
        });

        const app = express();
        app.use('/gosyt/health', routerHealth);

        const res = await request(app).get('/gosyt/health');
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.status).toBe('ok');
        expect(res.body.services).toEqual({ postgres: 'up', mongo: 'up' });
    });

    it('responde 503 degraded si PostgreSQL falla o MongoDB está desconectado', async () => {
        (sequelize.authenticate as jest.Mock).mockRejectedValue(new Error('PG down'));
        Object.defineProperty(mongoose.connection, 'readyState', {
            value: 0,
            configurable: true,
        });

        const app = express();
        app.use('/gosyt/health', routerHealth);

        const res = await request(app).get('/gosyt/health');
        expect(res.status).toBe(503);
        expect(res.body.success).toBe(false);
        expect(res.body.status).toBe('degraded');
        expect(res.body.services).toEqual({ postgres: 'down', mongo: 'down' });
    });
});
