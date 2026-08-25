# Uso e indexación adecuada de Bases de Datos

## 🧠 Conceptos y Explicación Profunda
Imagina una base de datos como una enciclopedia de 10,000 páginas sin un índice alfabético al final. Si buscas la palabra "JavaScript", tendrías que leer página por página desde la 1 hasta la 10,000 (esto se llama **Full Table Scan** o **Collection Scan**). 
Un **índice** (Index) crea una estructura de datos paralela (generalmente un Árbol-B) mucho más pequeña y ordenada. Esto permite a la base de datos encontrar "JavaScript" en 3 saltos lógicos en lugar de 10,000. 
El costo de tener índices es que las inserciones (`INSERT`, `UPDATE`) toman una fracción de milisegundo extra, porque además de guardar el dato, la DB debe actualizar el árbol del índice. Por eso no indexamos *todo*, solo lo que buscamos con frecuencia.

## 🚫 El problema (Lo que NO debes hacer)
Imagina un servicio donde buscas si un usuario tiene un token de recuperación válido.
```typescript
// Mongoose - Anti-patrón sin índice
const ResetTokenSchema = new Schema({
  token: { type: String, required: true }, // ❌ Sin índice
  userId: { type: String, required: true } // ❌ Sin índice
});
// Cuando hagas ResetToken.findOne({ token: "abc..." }), Mongo recorrerá millones de registros.
```

## ✅ La solución y Ejemplos Prácticos (GOSYT)

### 1. MongoDB (Mongoose) - Modelos de la App
En GOSYT, para los modelos de Mongoose (como `Lead`), los índices se definen directo en el esquema.

```typescript
import { Schema, model } from 'mongoose';

const leadSchema = new Schema({
  // 1. UNIQUE crea un índice automático. Úsalo para emails, usernames.
  email: { type: String, required: true, unique: true },
  
  // 2. INDEX simple. Úsalo para campos que usas en .find({ status: '...' })
  status: { type: String, index: true }, 
  
  // 3. Claves foráneas (Relaciones). SIEMPRE deben llevar índice para hacer $lookup o populate() rápidos.
  companyId: { type: Schema.Types.ObjectId, ref: 'Company', index: true },
  
  createdAt: { type: Date, default: Date.now }
});

// 4. Índice Compuesto: Si en GOSYT siempre consultas "Leads de X compañía ordenados por fecha":
leadSchema.index({ companyId: 1, createdAt: -1 });

export const Lead = model('Lead', leadSchema);
```

### 2. PostgreSQL (TypeORM/Prisma)
Si tienes entidades en Postgres (ej. `Subscription`), usa decoradores.

```typescript
import { Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';

@Entity()
// Índice compuesto: Útil si haces SELECT * FROM subscription WHERE "userId" = X AND "status" = 'active'
@Index(["userId", "status"]) 
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index() // 👈 Fundamental: Toda clave foránea que vayas a usar en un JOIN debe tener índice.
  userId: string;

  @Column()
  status: string;

  @CreateDateColumn()
  createdAt: Date;
}
```

## 🚀 Playbook: Cómo aplicarlo en futuras features
Cuando te toque desarrollar una **nueva feature** (por ejemplo, un sistema de "Comentarios" para los Leads):
1. **Diseña el modelo de datos:** Creas `Comment { id, text, leadId, authorId, createdAt }`.
2. **Hazte la pregunta de acceso:** *"¿Cómo voy a buscar estos datos en la pantalla?"*
   - *Respuesta tuya:* "Voy a cargar la página del Lead, y ahí mostraré todos sus comentarios, del más nuevo al más viejo".
3. **Traduce a Índices:** Necesitas filtrar por `leadId` y ordenar por `createdAt`.
4. **Escribe el código:** Agregas un índice compuesto `{ leadId: 1, createdAt: -1 }`.
5. **Verifica en BD local:** Si usas MongoDB Compass, ve a la pestaña "Indexes" y confirma que se creó.

## ✅ Checklist de validación final
- [ ] Todo campo usado en una consulta `.find({ campo: valor })` o `WHERE campo = valor` tiene índice.
- [ ] Todo campo usado para conectar tablas (`JOIN`, `.populate()`) tiene índice.
- [ ] Evité poner índices a campos booleanos (`isDeleted: true`) solos, porque no ayudan mucho (tienen baja cardinalidad). Mejor ponerlos en un índice compuesto.
