import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import sequelize from '../config/dbPostgres';

const routerHealth = express.Router();

routerHealth.get('/', async (_req: Request, res: Response) => {
    let postgresUp = false;
    try {
        await sequelize.authenticate();
        postgresUp = true;
    } catch {
        postgresUp = false;
    }

    const mongoUp = mongoose.connection.readyState === 1;
    const allUp = postgresUp && mongoUp;

    res.status(allUp ? 200 : 503).json({
        success: allUp,
        status: allUp ? 'ok' : 'degraded',
        services: {
            postgres: postgresUp ? 'up' : 'down',
            mongo: mongoUp ? 'up' : 'down',
        },
        timestamp: new Date().toISOString(),
    });
});

export default routerHealth;
