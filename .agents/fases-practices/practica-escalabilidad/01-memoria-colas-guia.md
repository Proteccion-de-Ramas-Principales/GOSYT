# 01 — Escalabilidad: Memoria y Colas de Trabajo (Message Queues)

## El Problema Actual (Fase 5)
Actualmente en el bulk upload de usuarios usamos `multer.memoryStorage()`.
Esto significa que cuando una empresa sube un Excel con 1,000 empleados, el archivo entero se carga en la memoria RAM de tu servidor Node.js.

- **El Riesgo:** Si 50 empresas suben un archivo grande al mismo tiempo, la RAM del servidor se llenará (Out Of Memory - OOM) y el backend se reiniciará, tumbando a todos los usuarios conectados.
- **El Bloqueo:** Insertar 1,000 usuarios en un solo ciclo `for` bloquea el *Event Loop* de Node.js (que es de un solo hilo). La plataforma se sentirá "congelada" para los demás usuarios.

---

## La Solución: Archivos Temporales + BullMQ (Redis)

Para la **Fase 8/9**, cambiaremos la arquitectura a **procesamiento asíncrono basado en eventos**.

### 1. Cambiar Memory Storage por Disk Storage

En lugar de cargar el Excel a RAM, lo guardamos temporalmente en el disco del servidor.

### 📄 `backend/src/middlewares/upload.ts` (Futuro TODO)

```typescript
import multer from 'multer';
import path from 'path';

// TODO: Reemplazar memoryStorage por diskStorage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, '/tmp/uploads'); // guardar en carpeta temporal
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

export const uploadExcel = multer({ storage });
```

---

## 2. Implementar una Cola de Trabajo (Worker Queue)

Cuando el usuario sube el archivo, **NO** lo procesamos de inmediato. Lo metemos en una "lista de pendientes" (Queue) y le respondemos al frontend: `"Archivo recibido. Te avisaremos cuando termine."`

```bash
# Herramientas a instalar en el futuro:
npm install bullmq ioredis
```

### 📄 `backend/src/queues/bulkUploadQueue.ts` (Archivo Nuevo)

```typescript
import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
// TODO: importar userRepository y servicio de email/sockets

const connection = new IORedis(process.env.REDIS_URL!); // Requiere servidor Redis

// 1. Crear la Cola
export const excelQueue = new Queue('excel-upload', { connection });

// 2. Crear el "Trabajador" (Worker) que procesa en segundo plano
const worker = new Worker('excel-upload', async (job) => {
    const { filePath, companyId, uploaderEmail } = job.data;
    
    console.log(`Procesando Excel para empresa ${companyId}...`);
    
    // TODO: 
    // 1. Leer el archivo desde 'filePath' usando Streams (import fs)
    // 2. Iterar línea por línea sin cargar todo en RAM
    // 3. Hacer el upsert en lotes de 50 (Batch Insert)
    // const users = parseExcel(filePath);
    // await userRepository.bulkUpsert(users);
    
    // 4. Borrar el archivo temporal del disco
    // fs.unlinkSync(filePath);
    
    // 5. Emitir evento por Socket.io o enviar Email al terminar
    // io.to(`company_${companyId}`).emit('bulk_upload:completed', { count: users.length });
    
    return { success: true, count: 500 /* users.length */ };
}, { connection });

worker.on('completed', (job) => {
    console.log(`Job ${job.id} completado con éxito`);
});
```

---

## 3. Actualizar el Controller

### 📄 `backend/src/controllers/user.controller.ts` (Cambio)

```typescript
// TODO: En el método uploadUsers()
async uploadUsers(req: Request, res: Response) {
    if (!req.file) return res.status(400).json({ error: 'No se subió archivo' });

    // En lugar de procesarlo aquí (bloqueando el servidor):
    // const result = await bulkUploadService.processExcelFile(req.file.buffer, req.user!.companyId);
    
    // Lo metemos a la cola de Redis:
    await excelQueue.add('procesar-excel', {
        filePath: req.file.path,
        companyId: req.user!.companyId,
        uploaderEmail: req.user!.email
    });

    // Respondemos INMEDIATAMENTE al frontend
    return res.status(202).json({ 
        message: 'Archivo recibido. El proceso se está ejecutando en segundo plano. Te notificaremos al terminar.' 
    });
}
```

---

## 4. Frontend: Mejor UX para Tareas en Segundo Plano

En el frontend, en lugar de mostrar un spinner infinito que se puede colgar si el internet parpadea:

### 📄 `frontend/src/components/UploadExcelModal.tsx`

```tsx
// TODO: Al recibir el status 202 (Accepted)
const handleUpload = async () => {
    const formData = new FormData();
    formData.append('file', file);
    
    // 1. Enviamos el archivo
    await api.post('/users/bulk', formData);
    
    // 2. Cerramos el modal de inmediato y mostramos un Toast
    toast.info('Carga iniciada. Puedes seguir navegando, te avisaremos cuando termine.');
    closeModal();
};

// TODO: En un hook global (ej. useGlobalNotifications):
// 3. Escuchamos por Socket.io cuando termine
useEffect(() => {
    socket.on('bulk_upload:completed', (data) => {
        toast.success(`Carga completa: ${data.count} usuarios procesados.`);
        // Recargamos la lista de empleados
        refreshEmployees();
    });
}, []);
```

---

## Beneficios Inmediatos de esta Práctica

1. **Cero bloqueo (Zero Blocking):** El backend sigue respondiendo peticiones REST sin retraso mientras procesa excels masivos.
2. **Resiliencia (Retry):** Si la base de datos se cae a mitad del proceso, `bullmq` reinta el trabajo automáticamente.
3. **Control de Memoria:** Usar *Streams* de lectura y `diskStorage` mantiene la RAM estable en ~100MB sin importar el tamaño del Excel.
4. **Escalado Horizontal:** Puedes tener 1 servidor Express recibiendo archivos y 3 servidores "Workers" solo procesando colas de Redis.
