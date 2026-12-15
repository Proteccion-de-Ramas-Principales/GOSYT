//  SocketContext — Contexto Global de WebSocket para GOSYT
//    - SocketProvider crea UNA SOLA conexión autenticada con JWT al iniciar sesión.
//    - Cualquier componente puede acceder al socket con useSocketCtx().
//    - Al cerrar sesión, la conexión se cierra automáticamente.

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

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

interface SocketProviderProps {
  children: React.ReactNode;
  // companyId y accessToken vienen del AuthProvider una vez autenticado el usuario.
  // Si alguno falta, el socket NO se conecta.
  companyId: number | string | null | undefined;
  accessToken?: string | null;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({
  children,
  companyId,
  accessToken,
}) => {
  const socketRef = useRef<Socket | null>(null);
  const accessTokenRef = useRef<string | null | undefined>(accessToken);
  const isConnectedRef = useRef(false);
  const [socketReady, setSocketReady] = useState(false);

  const hasToken = Boolean(accessToken);

  // Si el accessToken se refresca silenciosamente, actualizamos socket.auth sin recrear toda la instancia
  useEffect(() => {
    accessTokenRef.current = accessToken;
    if (socketRef.current && accessToken) {
      socketRef.current.auth = { token: accessToken };
      if (!socketRef.current.connected) {
        socketRef.current.connect();
      }
    }
  }, [accessToken]);

  useEffect(() => {
    if (!companyId || !hasToken) return;

    const newSocket = io(SOCKET_URL, {
      withCredentials: true,
      auth: {
        token: accessTokenRef.current,
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = newSocket;

    newSocket.on("connect", () => {
      console.log("🔌 Socket conectado:", newSocket.id);
      isConnectedRef.current = true;
      setSocketReady(true);
    });

    newSocket.on("disconnect", () => {
      console.log("❌ Socket desconectado");
      isConnectedRef.current = false;
    });

    newSocket.on("connect_error", (err) => {
      console.warn("⚠️ Error WebSocket:", err.message);
      isConnectedRef.current = false;
    });

    return () => {
      newSocket.disconnect();
      socketRef.current = null;
      isConnectedRef.current = false;
      setSocketReady(false);
    };
  }, [companyId, hasToken]);

  return (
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

export const useSocketCtx = (): SocketContextType => {
  return useContext(SocketContext);
};
