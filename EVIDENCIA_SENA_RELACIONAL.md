# Evidencia: Diseño y Desarrollo de Base de Datos - Proyecto GOSYT
## GA6-220501096-AA1-EV04

Este documento contiene la documentación técnica requerida para la evidencia del SENA, basada estrictamente en la arquitectura **Relacional (PostgreSQL)** del proyecto **GOSYT**.

---

### 1. Diagrama Relacional (Entidad-Relación)

A continuación se presenta el diagrama de la base de datos de GOSYT, mostrando las relaciones entre empresas, usuarios, órdenes de trabajo y evidencias.

```mermaid
erDiagram
    COMPANIES ||--o{ USERS : "registra"
    COMPANIES ||--o{ WORK_ORDERS : "pertenecen"
    USERS ||--o{ WORK_ORDERS : "crea"
    WORK_ORDERS ||--o{ WORK_ORDER_TECHNICIANS : "asigna técnicos"
    USERS ||--o{ WORK_ORDER_TECHNICIANS : "es asignado"
    WORK_ORDERS ||--o{ EVIDENCES : "contiene"

    COMPANIES {
        int id PK
        string companyName
        date trialExpiresAt
        boolean isActive
    }

    USERS {
        int id PK
        string email
        string firstName
        string passwordHash
        string role "owner | jefe | tecnico"
        int companyId FK
    }

    WORK_ORDERS {
        int id PK
        string numeroOrden "Identificador único (Placa/Referencia)"
        string titulo
        text descripcion
        string estado "pendiente | en_progreso | completada"
        int companyId FK
        int creadoPorId FK
    }

    WORK_ORDER_TECHNICIANS {
        int workOrderId FK
        int userId FK
    }

    EVIDENCES {
        int id PK
        string url
        int workOrderId FK
    }
```

---

### 2. Comandos de Creación (DDL - Data Definition Language)

Para recrear esta base de datos en un entorno local de PostgreSQL, se utilizan los siguientes comandos:

```sql
-- 1. Crear la base de datos
CREATE DATABASE gosyt_db;

-- 2. Conectarse a la base de datos (Comando psql: \c gosyt_db)

-- 3. Crear tabla de Empresas
CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    company_name VARCHAR(255) UNIQUE NOT NULL,
    trial_expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Crear tabla de Usuarios
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) CHECK (role IN ('owner', 'jefe', 'tecnico')),
    company_id INTEGER REFERENCES companies(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Crear tabla de Órdenes de Trabajo (Nuestra colección principal para la evidencia)
CREATE TABLE work_orders (
    id SERIAL PRIMARY KEY,
    numero_orden VARCHAR(50) UNIQUE NOT NULL, -- Equivalente a 'placa'
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    estado VARCHAR(50) DEFAULT 'pendiente',
    company_id INTEGER REFERENCES companies(id) ON DELETE CASCADE,
    creado_por_id INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 3. Manipulación de Datos (DML - Requerimientos SENA)

Siguiendo las pautas de la guía de aprendizaje, se presentan las sentencias de manipulación:

#### A. Inserción de cinco (5) registros
```sql
INSERT INTO work_orders (numero_orden, titulo, descripcion, estado, company_id, creado_por_id)
VALUES 
('ORD-101', 'Mantenimiento General', 'Filtros y bujías', 'pendiente', 1, 1),
('ORD-102', 'Revisión Frenos', 'Pastillas delanteras', 'asignada', 1, 1),
('ORD-103', 'Reparación Eléctrica', 'Corto en alternador', 'en_progreso', 1, 1),
('ORD-104', 'Cambio de Aceite', 'Aceite 10W40 sintético', 'pendiente', 1, 1),
('ORD-105', 'Ajuste de Suspensión', 'Cambio amortiguadores', 'completada', 1, 1);
```

#### B. Actualizar los datos del primer y último registro
```sql
-- Actualizar el primer registro (ID 1)
UPDATE work_orders SET estado = 'completada' WHERE id = (SELECT MIN(id) FROM work_orders);

-- Actualizar el último registro (ID 5)
UPDATE work_orders SET descripcion = 'Actualización técnica completada' WHERE id = (SELECT MAX(id) FROM work_orders);
```

#### C. Listar la colección completa
```sql
SELECT * FROM work_orders ORDER BY id ASC;
```

#### D. Borrar el tercer documento (registro)
```sql
DELETE FROM work_orders WHERE id = (SELECT id FROM work_orders ORDER BY id ASC LIMIT 1 OFFSET 2);
```

#### E. Sentencia para obtener un documento según el número de placa (referencia)
```sql
-- Búsqueda por el identificador único (Número de Orden / Placa)
SELECT * FROM work_orders WHERE numero_orden = 'ORD-102';
```

---

### 4. Resumen de Implementación
*   **Gestor:** PostgreSQL (Relacional).
*   **Conexión:** Se maneja mediante **Sequelize-TypeScript** en el proyecto GOSYT.
*   **Sincronización:** El servidor realiza un `sync({ alter: true })` automáticamente al iniciar, asegurando que las tablas reflejen siempre los modelos definidos en `src/models/postgreSQL/`.
