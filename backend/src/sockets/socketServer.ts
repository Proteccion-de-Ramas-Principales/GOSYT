import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';

// Instancia global para usar en los servicios
let io: SocketIOServer;

export const initSocketServer = (httpServer: HttpServer): SocketIOServer => {
    io = new SocketIOServer(httpServer, {
        cors: {
            origin: [
                process.env.FRONTEND_URL?.trim() || '',
                'http://localhost:5173',
                'http://localhost:4000',
            ].filter(Boolean),
            credentials: true,
        },
    });

    io.on('connection', (socket: Socket) => {
        console.log(`🔌 Cliente WebSocket conectado: ${socket.id}`);

        // El cliente envía su company_id para unirse a su "sala" de empresa
        socket.on('join:company', (companyId: number) => {
            const room = `company_${companyId}`;
            socket.join(room);
            console.log(`✅ Socket ${socket.id} unido a la sala: ${room}`);
        });

        socket.on('disconnect', () => {
            console.log(`❌ Cliente WebSocket desconectado: ${socket.id}`);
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
