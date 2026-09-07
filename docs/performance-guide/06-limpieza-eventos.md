# Limpieza de procesos, suscripciones y listeners (Prevención de Memory Leaks)

## 🧠 Conceptos y Explicación Profunda
En JavaScript (tanto Node como el Navegador), existe un "Recolector de Basura" (Garbage Collector). Su trabajo es vaciar la memoria RAM eliminando variables y objetos que ya no se usan.
¿Cómo sabe qué no se usa? Si no hay **referencias** (cables) apuntando a ese objeto.
El problema (Memory Leak o Fuga de Memoria) ocurre cuando creas procesos en segundo plano (como `setInterval`, `addEventListener`, o `Sockets`) que quedan "enganchados" a un componente. Cuando el componente desaparece de la pantalla, el Recolector de Basura no puede borrarlo porque el Intervalo/Evento lo sigue agarrando firmemente. La RAM se va llenando hasta que el navegador o servidor explotan.

## 🚫 El problema (Lo que NO debes hacer)
```tsx
// ❌ Componente React que crea una fuga de memoria
const RelojEnPantalla = () => {
  const [hora, setHora] = useState(new Date());

  useEffect(() => {
    // ⚠️ BOMBA: Este intervalo se crea cuando el componente aparece.
    setInterval(() => {
      setHora(new Date()); // Intenta actualizar el estado
    }, 1000);
    // Pero si el usuario cambia de página y este componente desaparece, 
    // el intervalo SEGUIRÁ CORRIENDO para siempre en el vacío, causando errores en consola.
  }, []);

  return <div>{hora.toISOString()}</div>;
};
```

## ✅ La solución y Ejemplos Prácticos (GOSYT)

### En Frontend (React useEffect Cleanup)
La regla de oro de React: Si enciendes algo asíncrono en un `useEffect`, **debes devolver una función que lo apague**.

```tsx
// ✅ Solución perfecta en React
const RelojEnPantalla = () => {
  const [hora, setHora] = useState(new Date());

  useEffect(() => {
    // 1. Guardamos la referencia del proceso que acabamos de encender
    const intervaloId = setInterval(() => setHora(new Date()), 1000);

    const handleResize = () => console.log('Ventana redimensionada');
    window.addEventListener('resize', handleResize);

    // 2. RETORNO DE LIMPIEZA (Cleanup Function)
    // React ejecutará esto automáticamente milisegundos antes de que el componente sea destruido de la pantalla.
    return () => {
      clearInterval(intervaloId); // Matamos el proceso en segundo plano
      window.removeEventListener('resize', handleResize); // Desenganchamos el listener
    };
  }, []);

  return <div>{hora.toISOString()}</div>;
};
```

### En Backend (Node.js Graceful Shutdown)
Si en el backend matas el servidor de golpe (ej. reiniciando el contenedor de Docker), puedes dejar transacciones de la Base de Datos corruptas a la mitad.

```typescript
// En tu server.ts / index.ts (Backend)
const server = app.listen(8080);

const shutdown = async () => {
  console.log("Cerrando el servidor amablemente...");
  // 1. Dejar de aceptar nuevas peticiones
  server.close(async () => {
    // 2. Desconectar Mongoose sin romper nada
    await mongoose.connection.close(false);
    console.log("MongoDB desconectado.");
    
    // 3. Salir del proceso
    process.exit(0);
  });
};

// Docker y Linux envían estas señales cuando quieren apagar un contenedor
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
```

## 🚀 Playbook: Cómo aplicarlo en futuras features
Digamos que te piden hacer un **"Chat en Vivo"** usando WebSockets (`socket.io` o Pusher).
1. Construyes el componente `ChatBox`.
2. Escribes tu `useEffect` y te conectas: `socket.connect()` y `socket.on('mensaje', ...)`.
3. **Alto ahí:** Inmediatamente escribe el `return () => {}` en el fondo de ese mismo `useEffect`.
4. Dentro del return, desconéctate: `socket.disconnect()` y `socket.off('mensaje')`.
5. Si no haces esto, cada vez que el usuario entre y salga de la vista de Chat, ¡creará una nueva conexión en paralelo duplicando los mensajes que recibe!

## ✅ Checklist de validación final
- [ ] Todo `setInterval` creado en el código tiene su correspondiente `clearInterval` en la función de desmontaje.
- [ ] Todo evento asignado a `window` o `document` tiene su `removeEventListener` correspondiente con la **misma función de referencia**.
- [ ] Todo servicio de WebSocket se desconecta cuando la ruta/pantalla que lo utiliza se cierra.
