import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { workOrderRepository } from '../repositories/postgreSQL/workOrder.repository.pg';

export interface SocketUserPayload {
    id: number;
    role: string;
    companyId: number;
}

// Instancia global para usar en los servicios
let io: SocketIOServer;

export const initSocketServer = (httpServer: HttpServer): SocketIOServer => {
    console.log('🚀 Inicializando Socket.io...');
    const corsOrigin = (() => {
        const origins = ([
            process.env.FRONTEND_URL?.trim(),
            "https://torreserver-1.tail336f63.ts.net",
            "https://gosyt.vercel.app",
            "http://localhost:5173",
            "http://localhost:4000",
            "http://100.102.36.67",
            "http://100.102.36.67:5173",
            "http://100.102.36.67:4000",
            "http://192.168.40.150",
            "http://192.168.40.150:5173",
            "http://192.168.40.150:4000",
        ].filter(Boolean) as string[]);
        return [...new Set(origins.map(o => o.endsWith("/") ? o.slice(0, -1) : o))];
    })();

    io = new SocketIOServer(httpServer, {
        cors: {
            origin: corsOrigin,
            credentials: true,
        },
    });

    // Middleware de handshake: valida el JWT antes de aceptar la conexión WebSocket
    io.use((socket, next) => {
        try {
            const secret = process.env.JWT_SECRET;
            if (!secret) {
                return next(new Error('Configuración JWT faltante en el servidor'));
            }

            const rawAuthHeader = socket.handshake.headers?.authorization;
            const headerToken = typeof rawAuthHeader === 'string' && rawAuthHeader.startsWith('Bearer ')
                ? rawAuthHeader.slice(7).trim()
                : undefined;
            const authToken = typeof socket.handshake.auth?.token === 'string'
                ? socket.handshake.auth.token.trim()
                : undefined;

            const token = authToken || headerToken;
            if (!token) {
                return next(new Error('Token requerido'));
            }

            const decoded = jwt.verify(token, secret) as Partial<SocketUserPayload>;
            if (!decoded?.id || !decoded?.role || decoded?.companyId === undefined) {
                return next(new Error('Token inválido o incompleto'));
            }

            socket.data.user = {
                id: Number(decoded.id),
                role: String(decoded.role),
                companyId: Number(decoded.companyId),
            };
            return next();
        } catch {
            return next(new Error('Token inválido o expirado'));
        }
    });

    io.on('connection', (socket: Socket) => {
        const user = socket.data.user as SocketUserPayload;
        console.log(`🔌 Cliente WebSocket autenticado: ${socket.id} (user=${user.id}, company=${user.companyId})`);

        // El servidor asigna las salas autorizadas a partir del JWT (nunca confiando en el cliente)
        socket.join(`company_${user.companyId}`);
        socket.join(`user-socket-${user.id}`);
        if (user.role === 'superadmin') {
            socket.join('superadmin_global');
        }

        // Compatibilidad con clientes que emitan join:company: ignora cualquier companyId ajeno
        socket.on('join:company', (companyId: number) => {
            if (Number(companyId) !== user.companyId) {
                console.warn(`⚠️ Intento bloqueado de join:company(${companyId}) por user=${user.id} de company=${user.companyId}`);
                return;
            }
            socket.join(`company_${user.companyId}`);
        });

        // Unirse a la sala del chat de una orden específica validando empresa y asignación
        socket.on('join:order', async (orderId: number) => {
            try {
                const parsedOrderId = Number(orderId);
                if (!Number.isInteger(parsedOrderId) || parsedOrderId <= 0) return;

                const order = await workOrderRepository.findById(parsedOrderId, user.companyId);
                if (!order) {
                    console.warn(`⚠️ join:order(${parsedOrderId}) rechazado: no pertenece a company=${user.companyId}`);
                    return;
                }

                if (user.role === 'tecnico') {
                    const isAssigned =
                        order.tecnicos?.some((t) => Number(t.id) === user.id) ||
                        Number(order.liderId) === user.id;
                    if (!isAssigned) {
                        console.warn(`⚠️ join:order(${parsedOrderId}) rechazado: tecnico=${user.id} no asignado`);
                        return;
                    }
                }

                const room = `order_${parsedOrderId}`;
                socket.join(room);
                console.log(`💬 Socket ${socket.id} unido a la sala de chat: ${room}`);
            } catch (err) {
                console.error('Error validando join:order:', err);
            }
        });

        // Manejo de desconexión
        socket.on('disconnect', () => {
            console.log(`❌ Cliente WebSocket desconectado: ${socket.id}`);
        });

        // Salir de la sala al cerrar el modal o cambiar de pestaña
        socket.on('leave:order', (orderId: number) => {
            const parsedOrderId = Number(orderId);
            if (!Number.isInteger(parsedOrderId) || parsedOrderId <= 0) return;
            const room = `order_${parsedOrderId}`;
            socket.leave(room);
            console.log(`👋 Socket ${socket.id} salió de la sala de chat: ${room}`);
        });

        // Indicador de "escribiendo..." solo si el socket pertenece a esa sala de orden
        socket.on('chat:typing', (data: { orderId: number; userId: number; userName: string; isTyping: boolean }) => {
            const parsedOrderId = Number(data?.orderId);
            if (!Number.isInteger(parsedOrderId) || parsedOrderId <= 0) return;
            const room = `order_${parsedOrderId}`;
            if (!socket.rooms.has(room)) return;

            socket.to(room).emit('chat:typing', {
                ...data,
                orderId: parsedOrderId,
                userId: user.id,
            });
        });
    });

    return io;
};

/**
 * Devuelve la instancia de Socket.io para emitir eventos desde los servicios.
 * Lanza error si se intenta usar antes de inicializar el servidor.
 */
export const getIO = (): SocketIOServer => {
    if (!io) {
        throw new Error('Socket.io no ha sido inicializado. Llama a initSocketServer primero.');
    }
    return io;
};
