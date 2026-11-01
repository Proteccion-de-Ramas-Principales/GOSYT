import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';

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
        return [ ...new Set(origins.map(o => o.endsWith("/") ? o.slice(0, -1) : o))];
    })();

    io = new SocketIOServer(httpServer, {
        cors: {
            origin: corsOrigin,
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

        // Unirse a la sala del chat de una orden especifica
        socket.on('join:order', (orderId: number) => {
            const room = `order_${orderId}`;
            socket.join(room);
            console.log(`💬 Socket ${socket.id} unido a la sala de chat: ${room}`);
        });


        // Manejo de desconexion
        socket.on('disconnect', () => {
            console.log(`❌ Cliente WebSocket desconectado: ${socket.id}`);
        });

        //Salir de la sala al cerrar el modal o cambiar de pestaña
        socket.on('leave:order', (orderId: number) => {
            const room = `order_${orderId}`;
            socket.leave(room);
            console.log(`👋 Socket ${socket.id} salió de la sala de chat: ${room}`);
        });

        // Indicador de "escribiendo..." para los integrantes de la orden
        socket.on('chat:typing', (data: { orderId: number; userId: number; userName: string; isTyping: boolean }) => {
            if (data?.orderId) {
                socket.to(`order_${data.orderId}`).emit('chat:typing', data);
            }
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
