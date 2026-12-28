import { seedDemoData, shouldRunDemoSeed } from '../../seeds/demo.seed';
import { CompanyPg } from '../../models/postgreSQL/Company.pg';
import { PlanPg } from '../../models/postgreSQL/Plan.pg';
import { SubscriptionPg } from '../../models/postgreSQL/Subscription.pg';
import { UserPg } from '../../models/postgreSQL/User.pg';

jest.mock('../../models/postgreSQL/Company.pg', () => ({
    CompanyPg: { findOrCreate: jest.fn() },
}));
jest.mock('../../models/postgreSQL/Plan.pg', () => ({
    PlanPg: { findOrCreate: jest.fn() },
}));
jest.mock('../../models/postgreSQL/Subscription.pg', () => ({
    SubscriptionPg: { findOrCreate: jest.fn() },
}));
jest.mock('../../models/postgreSQL/User.pg', () => ({
    UserPg: { findOrCreate: jest.fn() },
}));

describe('Seguridad de semillas demo (seedDemoData)', () => {
    const originalNodeEnv = process.env.NODE_ENV;

    beforeEach(() => {
        jest.clearAllMocks();
        (CompanyPg.findOrCreate as jest.Mock).mockResolvedValue([{ id: 1 }]);
        (PlanPg.findOrCreate as jest.Mock).mockResolvedValue([{ id: 1 }]);
        (SubscriptionPg.findOrCreate as jest.Mock).mockResolvedValue([{}, true]);
        (UserPg.findOrCreate as jest.Mock).mockResolvedValue([{}, false]);
    });

    afterAll(() => {
        process.env.NODE_ENV = originalNodeEnv;
    });

    it('permite ejecutar semillas únicamente en entornos explícitos de desarrollo', () => {
        expect(shouldRunDemoSeed('development')).toBe(true);
        expect(shouldRunDemoSeed('dev')).toBe(true);
        expect(shouldRunDemoSeed('local')).toBe(true);
    });

    it('bloquea semillas en producción o ante configuración faltante/ambigua', () => {
        expect(shouldRunDemoSeed('production')).toBe(false);
        expect(shouldRunDemoSeed('PRODUCTION')).toBe(false);
        expect(shouldRunDemoSeed('staging')).toBe(false);
        expect(shouldRunDemoSeed('')).toBe(false);
        expect(shouldRunDemoSeed(undefined)).toBe(false);
    });

    it('no crea empresas ni usuarios demo cuando NODE_ENV es production', async () => {
        process.env.NODE_ENV = 'production';
        await seedDemoData();

        expect(CompanyPg.findOrCreate).not.toHaveBeenCalled();
        expect(PlanPg.findOrCreate).not.toHaveBeenCalled();
        expect(SubscriptionPg.findOrCreate).not.toHaveBeenCalled();
        expect(UserPg.findOrCreate).not.toHaveBeenCalled();
    });

    it('no crea datos demo si NODE_ENV está indefinido por error de despliegue', async () => {
        delete process.env.NODE_ENV;
        await seedDemoData();

        expect(CompanyPg.findOrCreate).not.toHaveBeenCalled();
        expect(UserPg.findOrCreate).not.toHaveBeenCalled();
    });

    it('ejecuta las semillas demo en entorno development', async () => {
        process.env.NODE_ENV = 'development';
        await seedDemoData();

        expect(CompanyPg.findOrCreate).toHaveBeenCalledTimes(1);
        expect(PlanPg.findOrCreate).toHaveBeenCalledTimes(1);
        expect(SubscriptionPg.findOrCreate).toHaveBeenCalledTimes(1);
        expect(UserPg.findOrCreate).toHaveBeenCalledTimes(4);
    });
});
