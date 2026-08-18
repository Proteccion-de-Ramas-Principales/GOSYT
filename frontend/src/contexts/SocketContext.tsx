//  SocketContext — Contexto Global de WebSocket para GOSYT
//    - SocketProvider crea UNA SOLA conexión al iniciar sesión.
//    - Cualquier componente puede acceder al socket con useSocketCtx().
//    - Al cerrar sesión, la conexión se cierra automáticamente.
//
//  Uso:
//    const { socket, isConnected } = useSocketCtx();
//    socket?.on('mi:evento', handler);
//
//  Eventos base gestionados aquí:
//    - connect / disconnect / connect_error   (logs)
//    - join:company                           (unirse a la sala multiempresa)

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { io, Socket } from "socket.io-client";

// URL del servidor WebSocket
const SOCKET_URL = (import.meta.env.DEV
  ? (import.meta.env.VITE_API_URL_DEV ?? import.meta.env.VITE_API_URL)
  : import.meta.env.VITE_API_URL) || window.location.origin;


// ── Tipos del contexto
interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

// Crear el contexto
const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

// Props del Provider
interface SocketProviderProps {
  children: React.ReactNode;
  // companyId: se pasa desde el AuthProvider una vez que el usuario está logueado.
  // Si es null/undefined, el socket NO se conecta (sesión no iniciada).
  companyId: number | string | null | undefined;
}

// SocketProvider — Singleton de conexión WebSocket

export const SocketProvider: React.FC<SocketProviderProps> = ({
  children,
  companyId,
}) => {
  // Refs: no causan re-renders al cambiar
  // El socket se guarda en ref para que los consumidores siempre
  // accedan a la instancia actual sin provocar renders del árbol.
  const socketRef = useRef<Socket | null>(null);

  // isConnected como ref: solo nos interesa para lógica interna,
  // NO queremos que un connect/disconnect re-renderice toda la app.
  const isConnectedRef = useRef(false);

  // Estado mínimo: solo para forzar un re-render cuando el socket
  // esté listo la PRIMERA vez (para que los consumidores vean el socket).
  const [socketReady, setSocketReady] = useState(false);

  useEffect(() => {
    // No conectar si no hay companyId (usuario no logueado)
    if (!companyId) return;

    // Crear la conexión UNA SOLA VEZ
    const newSocket = io(SOCKET_URL, {
      withCredentials: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = newSocket;

    // Al conectar → unirse a la sala de la empresa
    newSocket.on("connect", () => {
      console.log("🔌 Socket conectado:", newSocket.id);
      isConnectedRef.current = true;
      // Unirse a la sala multiempresa para recibir eventos de la organización
      newSocket.emit("join:company", companyId);

      // Solo forzamos re-render UNA VEZ para que los consumidores
      // reciban la referencia al socket (no en cada reconexión).
      setSocketReady(true);
    });

    // disconnect/connect_error: no actualizamos estado → no hay re-renders
    newSocket.on("disconnect", () => {
      console.log("❌ Socket desconectado");
      isConnectedRef.current = false;
    });

    newSocket.on("connect_error", (err) => {
      console.warn("⚠️ Error WebSocket:", err.message);
      isConnectedRef.current = false;
    });

    // Cleanup: desconectar al cambiar de empresa o cerrar sesión
    return () => {
      newSocket.disconnect();
      socketRef.current = null;
      isConnectedRef.current = false;
      setSocketReady(false);
    };
  }, [companyId]); // Se reconecta solo si cambia la empresa

  return (
    // socketRef.current: acceso directo al socket sin re-renders extras
    // socketReady: true solo cuando el socket ya se conectó la primera vez
    <SocketContext.Provider
      value={{
        socket: socketReady ? socketRef.current : null,
        isConnected: isConnectedRef.current,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

//  useSocketCtx — Hook de acceso al socket global
//
//  Uso en cualquier componente del árbol:
//    const { socket, isConnected } = useSocketCtx();
export const useSocketCtx = (): SocketContextType => {
  return useContext(SocketContext);
};
