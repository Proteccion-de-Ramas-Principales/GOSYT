import express from 'express';
import request from 'supertest';
import http from 'http';
import jwt from 'jsonwebtoken';
import { helmetMiddleware, authLimiter } from '../../middlewares/security';
import { workOrderRepository } from '../../repositories/postgreSQL/workOrder.repository.pg';
import { initSocketServer } from '../../sockets/socketServer';

// Capturamos los middlewares y listeners registrados sobre SocketIOServer
let registeredUseMiddleware: ((socket: any, next: (err?: Error) => void) => void) | null = null;
let registeredConnectionHandler: ((socket: any) => void) | null = null;

jest.mock('socket.io', () => ({
    Server: jest.fn().mockImplementation(() => ({
        use: jest.fn((fn) => {
            registeredUseMiddleware = fn;
        }),
        on: jest.fn((event, fn) => {
            if (event === 'connection') {
                registeredConnectionHandler = fn;
            }
        }),
    })),
}));

jest.mock('../../repositories/postgreSQL/workOrder.repository.pg', () => ({
    workOrderRepository: {
        findById: jest.fn(),
    },
}));

describe('MVP-F11A — Endurecimiento de Seguridad (HTTP y WebSockets)', () => {
    const originalSecret = process.env.JWT_SECRET;

    beforeEach(() => {
        jest.clearAllMocks();
        process.env.JWT_SECRET = 'test_secret_f11a';
        registeredUseMiddleware = null;
        registeredConnectionHandler = null;
    });

    afterAll(() => {
        process.env.JWT_SECRET = originalSecret;
    });

    describe('HTTP Hardening (Helmet, Rate Limit y límite JSON)', () => {
        it('SEC-HTTP-01: debe incluir cabeceras de Helmet y rechazar JSON > 1mb con 413', async () => {
            const app = express();
            app.use(helmetMiddleware);
            app.use(express.json({ limit: '1mb' }));
            app.get('/ping', (_req, res) => res.json({ ok: true }));
            app.post('/echo', (req, res) => res.json(req.body));

            const getRes = await request(app).get('/ping');
            expect(getRes.status).toBe(200);
            expect(getRes.headers['x-content-type-options']).toBe('nosniff');

            const largeString = 'a'.repeat(1024 * 1024 + 500);
            const postRes = await request(app)
                .post('/echo')
                .send({ data: largeString });
            expect(postRes.status).toBe(413);
        });

        it('SEC-HTTP-02: debe responder 429 Too Many Requests al superar authLimiter', async () => {
            const app = express();
            app.use('/login-test', authLimiter, (_req, res) => res.status(200).json({ ok: true }));

            for (let i = 0; i < 20; i++) {
                const res = await request(app).post('/login-test');
                expect(res.status).toBe(200);
            }

            const blockedRes = await request(app).post('/login-test');
            expect(blockedRes.status).toBe(429);
            expect(blockedRes.body.success).toBe(false);
        });
    });

    describe('WebSocket Auth & Aislamiento de Salas (socketServer.ts)', () => {
        const createFakeSocket = (overrides: Partial<any> = {}) => {
            const events: Record<string, (...args: any[]) => any> = {};
            const rooms = new Set<string>();
            return {
                id: 'sock-1',
                handshake: { auth: {}, headers: {} },
                data: {} as Record<string, any>,
                rooms,
                join: jest.fn((room: string) => rooms.add(room)),
                leave: jest.fn((room: string) => rooms.delete(room)),
                on: jest.fn((ev: string, cb: (...args: any[]) => any) => {
                    events[ev] = cb;
                }),
                to: jest.fn(() => ({ emit: jest.fn() })),
                _events: events,
                ...overrides,
            };
        };

        it('SEC-WS-01: rechaza el handshake si falta el token o es inválido', () => {
            initSocketServer(http.createServer());
            expect(registeredUseMiddleware).toBeTruthy();

            const nextMissing = jest.fn();
            registeredUseMiddleware!(createFakeSocket(), nextMissing);
            expect(nextMissing).toHaveBeenCalledWith(expect.objectContaining({ message: 'Token requerido' }));

            const nextInvalid = jest.fn();
            const badSocket = createFakeSocket({ handshake: { auth: { token: 'token.falso.123' }, headers: {} } });
            registeredUseMiddleware!(badSocket, nextInvalid);
            expect(nextInvalid).toHaveBeenCalledWith(expect.objectContaining({ message: 'Token inválido o expirado' }));
        });

        it('SEC-WS-02: acepta token válido, une automáticamente a su empresa e ignora join:company ajeno', () => {
            initSocketServer(http.createServer());
            const token = jwt.sign({ id: 7, role: 'owner', companyId: 2 }, process.env.JWT_SECRET!);
            const socket = createFakeSocket({ handshake: { auth: { token }, headers: {} } });
            const next = jest.fn();

            registeredUseMiddleware!(socket, next);
            expect(next).toHaveBeenCalledWith();
            expect(socket.data.user).toEqual({ id: 7, role: 'owner', companyId: 2 });

            registeredConnectionHandler!(socket);
            expect(socket.join).toHaveBeenCalledWith('company_2');
            expect(socket.join).toHaveBeenCalledWith('user-socket-7');
            expect(socket.join).not.toHaveBeenCalledWith('superadmin_global');

            // Intento de unirse a empresa ajena
            socket._events['join:company'](99);
            expect(socket.join).not.toHaveBeenCalledWith('company_99');
        });

        it('SEC-WS-03: bloquea join:order de otra empresa o técnico no asignado, y permite técnico asignado', async () => {
            initSocketServer(http.createServer());
            const token = jwt.sign({ id: 15, role: 'tecnico', companyId: 2 }, process.env.JWT_SECRET!);
            const socket = createFakeSocket({ handshake: { auth: { token }, headers: {} } });
            registeredUseMiddleware!(socket, jest.fn());
            registeredConnectionHandler!(socket);

            // Orden no existe en company 2
            (workOrderRepository.findById as jest.Mock).mockResolvedValueOnce(null);
            await socket._events['join:order'](100);
            expect(socket.join).not.toHaveBeenCalledWith('order_100');

            // Orden existe pero técnico 15 no está asignado ni es líder
            (workOrderRepository.findById as jest.Mock).mockResolvedValueOnce({
                id: 101,
                liderId: 99,
                tecnicos: [{ id: 88 }],
            });
            await socket._events['join:order'](101);
            expect(socket.join).not.toHaveBeenCalledWith('order_101');

            // Orden existe y técnico 15 sí está asignado
            (workOrderRepository.findById as jest.Mock).mockResolvedValueOnce({
                id: 102,
                liderId: null,
                tecnicos: [{ id: 15 }],
            });
            await socket._events['join:order'](102);
            expect(socket.join).toHaveBeenCalledWith('order_102');
        });
    });
});
