# 02 — Frontend: Campanita In-App (Fase 6B)

El objetivo es tener un ícono de campana 🔔 en el Header que muestre un globito rojo (badge) con el conteo de notificaciones sin leer.

---

## 1. El Estado Global de Notificaciones 

Como la campana está en el `Header` (Layout global) pero los eventos que generan notificaciones ocurren en otras páginas, necesitamos un Hook global.

### 📄 `frontend/src/hooks/useNotifications.ts` (NUEVO)

```typescript
import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { socket } from '../services/socket';

export interface AppNotification {
    id: number;
    title: string;
    message: string;
    type: string;
    refId?: number;
    read: boolean;
    createdAt: string;
}

export const useNotifications = (userId?: number) => {
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    // 1. Cargar el historial al iniciar
    useEffect(() => {
        if (!userId) return;
        
        api.get('/notifications/unread').then(res => {
            setNotifications(res.data.notifications);
            setUnreadCount(res.data.count);
        });

        // 2. Unirse a la Room del usuario en Socket.io
        socket.emit('usuario:conectado', userId);

        // 3. Escuchar notificaciones en tiempo real
        socket.on('notification:new', (newNoti: AppNotification) => {
            setNotifications(prev => [newNoti, ...prev]);
            setUnreadCount(prev => prev + 1);
            
            // Opcional: Mostrar un Toast además de subir el contador
            // toast.info(newNoti.title);
        });

        return () => {
            socket.off('notification:new');
        };
    }, [userId]);

    // 4. Marcar como leída
    const markAsRead = async (id: number) => {
        await api.patch(`/notifications/${id}/read`);
        setNotifications(prev => prev.filter(n => n.id !== id));
        setUnreadCount(prev => Math.max(0, prev - 1));
    };

    return { notifications, unreadCount, markAsRead };
};
```

---

## 2. El Componente Visual: Campanita y Menú Desplegable

### 📄 `frontend/src/components/layout/NotificationBell.tsx` (NUEVO)

```tsx
import { useState } from 'react';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../contexts/AuthContexts';
import { useNavigate } from 'react-router-dom';

export const NotificationBell = () => {
    const { user } = useAuth();
    const { notifications, unreadCount, markAsRead } = useNotifications(user?.id);
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();

    const handleNotificationClick = (noti: any) => {
        markAsRead(noti.id);
        setIsOpen(false);
        
        // Redirigir según el tipo
        if (noti.type === 'ORDER_ASSIGNED' && noti.refId) {
            navigate(`/orders/${noti.refId}`); // Te lleva directo a la orden
        }
    };

    return (
        <div className="relative">
            {/* Ícono de Campana (Botón) */}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-500 hover:text-gray-700"
            >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                
                {/* Badge rojo con contador (Si hay notificaciones) */}
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                        {unreadCount}
                    </span>
                )}
            </button>

            {/* Menú Desplegable (Dropdown) */}
            {isOpen && (
                <div className="absolute right-0 w-80 mt-2 bg-white rounded-md shadow-lg overflow-hidden z-20">
                    <div className="py-2 px-4 bg-gray-100 font-bold border-b">
                        Notificaciones
                    </div>
                    
                    <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="p-4 text-center text-gray-500 text-sm">
                                No tienes notificaciones nuevas
                            </div>
                        ) : (
                            notifications.map(noti => (
                                <div 
                                    key={noti.id}
                                    onClick={() => handleNotificationClick(noti)}
                                    className="p-3 border-b hover:bg-blue-50 cursor-pointer"
                                >
                                    <p className="text-sm font-semibold text-gray-800">{noti.title}</p>
                                    <p className="text-xs text-gray-600 mt-1">{noti.message}</p>
                                    <span className="text-[10px] text-gray-400 mt-2 block">
                                        {new Date(noti.createdAt).toLocaleTimeString()}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
```

---

## 3. Integración Final

### 📄 `frontend/src/components/layout/Header.tsx` (Actualización)

Simplemente importas la `<NotificationBell />` y la colocas al lado de la información del usuario en la barra superior.

```tsx
import { NotificationBell } from './NotificationBell';

export const Header = () => {
    return (
        <header className="flex justify-between items-center bg-white shadow p-4">
            <div>Logo GOSYT</div>
            
            <div className="flex items-center space-x-4">
                {/* 🔔 AQUÍ VA LA CAMPANA */}
                <NotificationBell />
                
                <div>Perfil Usuario</div>
            </div>
        </header>
    );
};
```

---

## Resumen del Flujo de la Campanita + WhatsApp

1. Jefe asigna la Orden 45 al Técnico Roberto.
2. Backend hace el `update` en Postgres a la orden.
3. Backend llama `notificationService().notifyUser(...)`.
4. El servicio **guarda la notificación** en la BD de Postgres.
5. El servicio **le manda un WhatsApp real** al celular de Roberto diciéndole: *"Te asignaron la orden 45"*.
6. El servicio **emite un socket** por la sala `user_777` (donde Roberto está conectado).
7. La pantalla del portátil de Roberto recibe el evento, y **el contador rojo de su campana salta de 0 a 1**.
8. Roberto hace clic en la campana, le da clic al mensaje, y el *Frontend* lo navega a `/orders/45` haciendo un `PATCH /read` en el proceso para borrar el globo rojo.
