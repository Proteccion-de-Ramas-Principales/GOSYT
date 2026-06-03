/**
 * useSocket.ts — Hook de WebSocket para GOSYT
 *
 * ── PRÁCTICA PARA EL ALUMNO ─────────────────────────────────────────────
 *
 * CONCEPTO: ¿Qué es un WebSocket?
 *   HTTP normal:  Cliente ──pide──▶ Servidor ──responde──▶ Cliente (y se cierra)
 *   WebSocket:    Cliente ◀──────── Servidor  (conexión abierta, el server empuja)
 *
 * Este hook crea y mantiene la conexión Socket.io con el backend.
 * Cuando el usuario hace login, se "une" a la sala de su empresa.
 * El servidor podrá enviarle eventos sin que el cliente tenga que pedirlos.
 *
 * FLUJO:
 *   1. Se monta el hook (cuando el usuario está autenticado)
 *   2. Se conecta a ws://backend:4000
 *   3. Emite "join:company" con el companyId del usuario
 *   4. El servidor lo mete en la sala "company_42" (o cualquiera)
 *   5. Cuando otro usuario se actualiza → el servidor emite "employee:updated"
 *   6. Este hook puede escuchar ese evento desde el contexto
 *
 * ────────────────────────────────────────────────────────────────────────
 */

import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

// URL del backend — usa la variable de entorno si existe, sino localhost
const SOCKET_URL = import.meta.env.VITE_API_URL_DEV ? import.meta.env.VITE_API_URL_DEV : import.meta.env.VITE_API_URL

interface UseSocketProps {
    companyId: number | string | null | undefined;
    onEmployeeUpdated: (updatedEmployee: any) => void;
}

export function useSocket({ companyId, onEmployeeUpdated }: UseSocketProps) {

    // useRef guarda la instancia del socket sin causar re-renders
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        // TODO 1: ¿Cuándo debería conectarse el socket?
        // Pista: solo si hay un companyId válido. Si no hay empresa, no tiene
        // sentido conectarse. Completa la condición:
        if (!companyId) return;

        // TODO 2: Crear la conexión al servidor WebSocket.
        // Pista: usa io(SOCKET_URL) para crear el socket.
        // Guárdalo en socketRef.current para poder acceder después.
        // ¿Qué opciones extra necesita? Pista: withCredentials debe ser true
        // para que las cookies funcionen igual que en HTTP.
        socketRef.current = io(SOCKET_URL, {
            withCredentials: true,
            // TODO 2b: ¿Debería reconectar automáticamente si cae la conexión?
            // Busca la opción "reconnection" de socket.io-client
            reconnection: true,
        });

        const socket = socketRef.current;

        // Evento nativo de Socket.io — se dispara cuando la conexión se establece
        socket.on('connect', () => {
            console.log('🔌 WebSocket conectado:', socket.id);

            // TODO 3: Una vez conectado, necesitamos decirle al servidor
            // a qué empresa pertenecemos para unirte a esa sala (room).
            // El servidor espera el evento 'join:company' con el companyId.
            // Pista: socket.emit(nombreEvento, dato)
            socket.emit('join:company', companyId);
        });

        // TODO 4: Escuchar el evento 'employee:updated' que emite el servidor
        // cuando alguien actualiza su perfil. Cuando llegue, llama a
        // onEmployeeUpdated con los datos del empleado actualizado.
        // Pista: socket.on(nombreEvento, callback)
        socket.on('employee:updated', (updatedEmployee: any) => {
            console.log('👤 employee:updated recibido:', updatedEmployee);
            onEmployeeUpdated(updatedEmployee);
        });

        socket.on('disconnect', () => {
            console.log('❌ WebSocket desconectado');
        });

        socket.on('connect_error', (err) => {
            console.warn('⚠️ Error de conexión WebSocket:', err.message);
        });

        // TODO 5: El cleanup de useEffect.
        // Cuando el componente se desmonte (ej. logout), hay que cerrar
        // la conexión para no dejar sockets "zombis" abiertos.
        // Pista: socket.disconnect()
        return () => {
            socket.disconnect();
            console.log('🔌 Socket desconectado (cleanup)');
        };

    }, [companyId]); // ← ¿Por qué companyId en el array de dependencias?

    return socketRef.current;
}
