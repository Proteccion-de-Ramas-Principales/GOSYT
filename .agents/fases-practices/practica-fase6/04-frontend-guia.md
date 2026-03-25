# 04 — Frontend: UI de Órdenes y React hooks (Fase 6)

## 🧠 El Concepto: ¿Cómo se conecta al sistema?
Llegamos al final del circuito: **El Frontend**.
React no puede pedirle a la base de datos la orden 45. Tiene que usar un Hook (`useOrders.ts`) que hace peticiones HTTP a la ruta que acabamos de crear en el paso 03.
Además, este Frontend necesita "escuchar" la radio de Socket.io por si el jefe (desde su casa) le asigna una nueva orden al técnico.

---

## 🛠️ Esqueleto para la Práctica

### 1. El Hook `useOrders.ts`
Crea este archivo en `frontend/src/hooks/`.

```typescript
import { useState, useEffect } from 'react';
import { api } from '../services/api'; 
// TODO Asegúrate de que importas también tu variable 'socket' global.

export const useOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // TODO 1: Cargar la lista inicial al montar (useEffect)
    // api.get('/orders').then(data => setOrders(data));

    // TODO 2: Escuchar el nuevo Web Socket
    // 💡 Cuando el server emita 'order:created', agregarla al estado de orders.
    // socket.on('order:created', (newOrder) => { ... })
    // IMPORTANTE: En el return del useEffect(), haz socket.off('order:created') para no duplicar.

    // TODO 3: Función createOrder(data) que haga api.post('/orders', data)
    const createOrder = async (data) => {
        // Tu código aquí
    }

    // TODO 4: Función completeOrder(id) que haga api.patch(`/orders/${id}/complete`)
    const completeOrder = async (id) => {
        // Tu código aquí
    }

    return { orders, loading, createOrder, completeOrder };
};
```

---

### 2. El Componente Visual
Crea `OrdersPage.tsx` en `frontend/src/pages/dashboard/`.

```tsx
import { useOrders } from '../../hooks/useOrders';

export const OrdersPage = () => {
    // TODO 1: Desestructurar el array orders de tu Hook
    const { orders, loading, completeOrder } = useOrders();

    if (loading) return <div>Cargando Caja de Órdenes...</div>;

    return (
        <div className="p-4">
            <h1 className="text-xl font-bold">Listado de Órdenes de Trabajo</h1>
            
            {/* TODO 2: Hacer un .map sobre `orders` */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                {orders.map((order) => (
                    <div key={order.id} className="border p-4 shadow rounded bg-white">
                        <h2 className="font-semibold">{order.title}</h2>
                        <p className="text-sm text-gray-600">{order.status}</p>
                        
                        {/* 💡 Exclusivo para técnicos: Botón de completar */}
                        {order.status !== 'completada' && (
                            <button 
                                onClick={() => completeOrder(order.id)}
                                className="mt-2 bg-green-500 text-white px-2 py-1 rounded"
                            >
                                Marcar Completada
                            </button>
                        )}
                    </div>
                ))}
            </div>
            
        </div>
    );
};
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. El jefe crea la orden número "50" desde su PC en su oficina. El técnico está navegando en la app desde su celular en la calle. Automáticamente, aparece la tarjeta "50" en el celular del técnico sin que él recargue la página. **¿Qué dos archivos (Back y Front) hicieron posible esta magia?**
2. Si cometes el error de olvidar poner `socket.off('order:created')` en el `useEffect` cleanup. ¿Qué pasaría en tu frontend si el usuario navega a 5 páginas diferentes y luego alguien crea 1 orden?
