# Paginación y manejo eficiente de volumen de datos

## 🧠 Conceptos y Explicación Profunda
Traer datos de una base de datos consume memoria RAM en tres lugares: en el motor de la base de datos, en la red (ancho de banda) y en Node.js (V8 Engine). Si tu colección tiene 50,000 usuarios y haces un `User.find()`, Node.js intentará crear 50,000 objetos JavaScript en RAM. Esto superará el límite (aprox. 1.5GB) y crasheará el backend completo (`FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory`).

**La Paginación limita la cantidad de datos (Chunks)** que viajan a la vez.
- **Offset (page / limit):** Le dice a la BD: "Sáltate 40 registros y dame los siguientes 20". Es ideal para tablas, grids y CRUDS.
- **Cursor (after / limit):** Le dice a la BD: "Dame 20 registros después del ID X". Es ideal para feeds infinitos (estilo TikTok o Twitter) porque si se insertan datos nuevos, los resultados no se desplazan ni se repiten.

## 🚫 El problema (Lo que NO debes hacer)
```typescript
// ❌ Controlador Peligroso (Bomba de tiempo)
export const getAllNotifications = async (req: Request, res: Response) => {
  // Cuando tengas 10,000 notificaciones, esto tirará tu servidor.
  const notifs = await Notification.find({ userId: req.user.id });
  res.json(notifs); 
};
```

## ✅ La solución y Ejemplos Prácticos (GOSYT)

### Paginación robusta en Node.js (Mongoose)
Vamos a implementar un patrón reutilizable que puedes copiar para cualquier entidad.

```typescript
// src/utils/pagination.util.ts
export const getPaginationParams = (query: any) => {
  // Forzamos límites de seguridad. Nadie puede pedir más de 100 de golpe.
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

// src/services/notification.service.ts
import { getPaginationParams } from '../utils/pagination.util';

export const getUserNotifications = async (userId: string, queryParams: any) => {
  const { page, limit, skip } = getPaginationParams(queryParams);
  const filter = { userId }; // Nuestro WHERE

  // Promise.all permite hacer la búsqueda y el conteo total AL MISMO TIEMPO (más rápido)
  const [data, totalDocuments] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 }) // Los más nuevos primero
      .skip(skip)
      .limit(limit)
      .lean(), // lean() apaga la "magia" pesada de mongoose y devuelve JSON puro, ideal para leer.
    
    Notification.countDocuments(filter)
  ]);

  return {
    items: data,
    meta: {
      total: totalDocuments,
      page,
      limit,
      totalPages: Math.ceil(totalDocuments / limit),
      hasNextPage: page * limit < totalDocuments
    }
  };
};
```

## 🚀 Playbook: Cómo aplicarlo en futuras features
Imagina que te piden crear un historial de pagos (`PaymentHistory`).
1. **Nunca crees un endpoint que se llame `getAllPayments`**. Desde el día 1 llámalo `getPayments` e inyéctale la paginación.
2. **Usa la función utilitaria:** Extrae `page` y `limit` de `req.query` usando tu helper de paginación para no repetir el control de límites de seguridad (ese máximo de 100).
3. **Contrato de Interfaz Frontend:** Acostumbra a tu frontend a que las listas SIEMPRE vienen dentro de un objeto `{ items: [], meta: {} }`. Nunca esperes un Array directo `[]` desde el backend.
4. **Implementa en Frontend:** Usa el dato `meta.hasNextPage` para deshabilitar el botón de "Cargar más" o detener el scroll infinito de la UI.

## ✅ Checklist de validación final
- [ ] ¿Hay un límite máximo estricto (`Math.min(limit, 100)`) en el servidor para evitar que un hacker pida `limit=99999999` y tumbe la RAM?
- [ ] ¿Estoy retornando la cantidad total de registros o páginas para que la UI pinte la botonera correctamente?
- [ ] ¿Uso `.lean()` en Mongoose al paginar para que los 100 documentos se procesen en la mitad del tiempo?
