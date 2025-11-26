# Manejo de Permisos y Roles en Frontend

## 📚 Concepto: Control de Acceso Basado en Roles (RBAC)

### ¿Qué es RBAC?
**Role-Based Access Control** es un sistema donde los permisos se asignan según el **rol** del usuario:
- **Admin**: Puede ver y gestionar todos los empleados
- **Jefe**: Puede ver su equipo
- **Técnico**: Solo puede ver su propia información

---

## 🎯 El Problema que Resolvimos

### Antes (❌ Incorrecto):
```typescript
useEffect(() => {
    if (user?.company?._id) {
        getAllUsersByCompany(user?.company._id)
            .then(setEmployess)
            .catch(err => console.error("Error cargando empleados", err));
    }
}, [user]);
```

**Problemas:**
1. ❌ Todos los usuarios (admin, jefe, técnico) intentan cargar empleados
2. ❌ El backend rechaza la petición para técnicos
3. ❌ Se muestra error en consola
4. ❌ Petición innecesaria al servidor
5. ❌ Mala experiencia de usuario

---

### Después (✅ Correcto):
```typescript
useEffect(() => {
    // Solo cargar empleados si el usuario es admin
    if (user?.company?._id && user?.role === 'admin') {
        getAllUsersByCompany(user?.company._id)
            .then(setEmployess)
            .catch(err => console.error("Error cargando empleados", err));
    }
}, [user]);
```

**Beneficios:**
1. ✅ Solo los admins cargan empleados
2. ✅ No hay errores de permisos
3. ✅ Menos peticiones al servidor
4. ✅ Mejor rendimiento
5. ✅ Mejor experiencia de usuario

---

## 🛡️ Capas de Seguridad

### Capa 1: Frontend (UX/UI)
**Propósito:** Mejorar experiencia de usuario, no seguridad real

```typescript
// Ocultar botones según rol
{user?.role === 'admin' && (
    <button onClick={verEmpleados}>Ver Empleados</button>
)}

// Evitar peticiones innecesarias
if (user?.role === 'admin') {
    getAllUsersByCompany(companyId);
}
```

**⚠️ IMPORTANTE:** El frontend NO es seguro. Un usuario puede modificar el código JavaScript en el navegador.

---

### Capa 2: Backend (Seguridad Real)
**Propósito:** Seguridad real, validación de permisos

```typescript
// Middleware de verificación de roles
export const VerifyRole = (...rolesPermitidos: string[]) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: "No autenticado" });
        }
        
        if (!rolesPermitidos.includes(req.user.role)) {
            return res.status(403).json({ message: "Acceso denegado" });
        }
        
        next();
    };
};

// Uso en rutas
router.get("/users-company/:id", 
    AuthenticateToken, 
    VerifyRole("admin"),  // Solo admins
    controller.getAllUsers
);
```

**✅ Esta es la seguridad REAL**

---

## 🔄 Flujo Completo de Seguridad

```
1. Usuario hace login
   ↓
2. Backend verifica credenciales
   ↓
3. Backend genera JWT con rol incluido
   ↓
4. Frontend guarda token y user (con rol)
   ↓
5. Frontend verifica rol ANTES de mostrar UI
   ↓
6. Si usuario intenta acción, Frontend verifica rol
   ↓
7. Si tiene permiso, hace petición al Backend
   ↓
8. Backend verifica token (AuthenticateToken)
   ↓
9. Backend verifica rol (VerifyRole)
   ↓
10. Si todo OK, ejecuta acción
```

---

## 💡 Mejores Prácticas

### 1. Siempre valida en el Backend
```typescript
// ❌ MAL - Solo validar en frontend
if (user.role === 'admin') {
    deleteUser(userId); // Cualquiera puede modificar esto
}

// ✅ BIEN - Backend valida
router.delete("/user/:id", 
    AuthenticateToken,
    VerifyRole("admin"),  // Backend valida
    controller.deleteUser
);
```

---

### 2. Usa validación en Frontend para UX
```typescript
// ✅ BIEN - Mejorar experiencia
if (user?.role === 'admin') {
    // Mostrar panel de administración
    return <AdminPanel />;
} else if (user?.role === 'tecnico') {
    // Mostrar panel de técnico
    return <TechnicianPanel />;
}
```

---

### 3. Maneja errores de permisos elegantemente
```typescript
try {
    await getAllUsers();
} catch (error) {
    if (error.message.includes("Acceso denegado")) {
        // No mostrar error, es esperado
        console.log("Usuario sin permisos");
    } else {
        // Mostrar error real
        showError(error.message);
    }
}
```

---

## 🔧 Patrones Comunes

### Patrón 1: Renderizado Condicional
```typescript
{user?.role === 'admin' && <AdminFeature />}
{user?.role === 'tecnico' && <TechnicianFeature />}
```

---

### Patrón 2: Hook Personalizado
```typescript
function usePermissions() {
    const { user } = useAuth();
    
    return {
        canViewAllUsers: user?.role === 'admin',
        canEditProfile: ['admin', 'jefe'].includes(user?.role),
        canCreateTicket: true, // Todos pueden
    };
}

// Uso
const { canViewAllUsers } = usePermissions();
if (canViewAllUsers) {
    getAllUsers();
}
```

---

### Patrón 3: Componente de Protección
```typescript
function ProtectedRoute({ allowedRoles, children }) {
    const { user } = useAuth();
    
    if (!allowedRoles.includes(user?.role)) {
        return <Navigate to="/unauthorized" />;
    }
    
    return children;
}

// Uso
<ProtectedRoute allowedRoles={['admin']}>
    <AdminDashboard />
</ProtectedRoute>
```

---

## 📊 Comparación de Enfoques

| Enfoque | Pros | Contras | Cuándo Usar |
|---------|------|---------|-------------|
| **Validar antes de petición** | Eficiente, sin errores | Requiere lógica duplicada | ✅ Recomendado |
| **Manejar error silenciosamente** | Simple | Peticiones innecesarias | Solo para casos simples |
| **Diferentes endpoints por rol** | Más flexible | Más código backend | Apps complejas |

---

## 🎓 Resumen de Aprendizaje

### Lo que hicimos:
1. ✅ Agregamos validación de rol en el frontend
2. ✅ Evitamos peticiones innecesarias
3. ✅ Eliminamos errores de permisos
4. ✅ Mejoramos la experiencia de usuario

### Lecciones clave:
1. **Frontend = UX**, **Backend = Seguridad**
2. Siempre valida permisos en ambas capas
3. Verifica roles ANTES de hacer peticiones
4. Maneja errores de forma elegante
5. El backend es la única fuente de verdad

---

## 🚀 Próximos Pasos

1. Crear diferentes vistas según rol
2. Implementar permisos granulares
3. Agregar logs de acceso
4. Implementar rate limiting
5. Crear sistema de auditoría
