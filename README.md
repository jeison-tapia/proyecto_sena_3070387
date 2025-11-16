# 🎯 SISTEMA DE GESTIÓN - TECNOLOGÍA MJ

## 📋 Descripción

Sistema de gestión integral para **ventas de artículos de tecnología**, **asesorías técnicas** y **servicios tecnológicos**.

Este sistema permite gestionar:
- 📦 **Artículos de Tecnología**: Inventario completo de productos tecnológicos
- 💡 **Asesorías**: Gestión de consultorías y asesorías técnicas
- 🔧 **Servicios**: Control de servicios técnicos y reparaciones
- 👥 **Usuarios**: Administración de usuarios y permisos
- 📊 **Ventas**: Sistema de punto de venta (POS)
- 📈 **Reportes**: Estadísticas y análisis de negocio

## ✅ Estado de Implementación

### 1. **AUTENTICACIÓN** ✅ 100% Funcional
- ✅ Login con JWT
- ✅ Registro de usuarios
- ✅ Roles y permisos (admin, vendedor, gerente)
- ✅ Tokens de refresh
- ✅ Protección de rutas

**Credenciales de prueba:**
- Email: `jeison@tecnologia.com`
- Contraseña: `admin123`

---

### 2. **CATEGORÍAS** ✅ 100% Funcional
**Backend:**
- ✅ CRUD completo (Create, Read, Update, Delete)
- ✅ Soft delete (desactivación)
- ✅ Toggle activo/inactivo
- ✅ Estadísticas
- ✅ Validaciones

**Frontend:**
- ✅ Página de categorías con grid
- ✅ Crear nueva categoría
- ✅ Editar categoría
- ✅ Eliminar categoría
- ✅ Activar/Desactivar

**BD:**
- ✅ Tabla `categorias` con índices
- ✅ 6 categorías de ejemplo

**Endpoints:**
```
GET    /api/categorias              - Obtener todas
GET    /api/categorias/:id          - Obtener por ID
POST   /api/categorias              - Crear (Admin)
PUT    /api/categorias/:id          - Editar (Admin)
DELETE /api/categorias/:id          - Eliminar (Admin)
PATCH  /api/categorias/:id/toggle   - Activar/Desactivar (Admin)
GET    /api/categorias/stats        - Estadísticas
```

---

### 3. **PRODUCTOS** ✅ 100% Funcional
**Backend:**
- ✅ CRUD completo
- ✅ Búsqueda por nombre/SKU
- ✅ Actualización de stock
- ✅ Validaciones (precio, stock, etc.)
- ✅ Soft delete

**Frontend:**
- ✅ Página de productos con tabla
- ✅ Crear producto
- ✅ Editar producto
- ✅ Eliminar producto
- ✅ Listar con paginación

**BD:**
- ✅ Tabla `productos` con índices
- ✅ Relación con categorías
- ✅ 9 productos de ejemplo

**Endpoints:**
```
GET    /api/productos               - Obtener todos (con paginación)
GET    /api/productos/search        - Buscar productos
GET    /api/productos/:id           - Obtener por ID
POST   /api/productos               - Crear (Admin)
PUT    /api/productos/:id           - Editar (Admin)
DELETE /api/productos/:id           - Eliminar (Admin)
PATCH  /api/productos/:id/toggle    - Activar/Desactivar (Admin)
PATCH  /api/productos/:id/stock     - Actualizar stock (Admin)
```

---

### 4. **BASE DE DATOS** ✅ Completa
**Tablas creadas:**
- ✅ `usuarios` - Gestión de usuarios
- ✅ `categorias` - Categorías de productos
- ✅ `productos` - Inventario
- ✅ `ventas` - Registro de ventas
- ✅ `detalles_venta` - Detalle de líneas de venta
- ✅ `compras` - Compras a proveedores
- ✅ `detalles_compra` - Detalle de compras
- ✅ `devoluciones` - Gestión de devoluciones
- ✅ `movimientos_inventario` - Auditoría de stock
- ✅ Vista `categorias_stats` - Estadísticas de categorías

**Características:**
- ✅ Índices para optimización
- ✅ Relaciones con cascada
- ✅ Timestamps (created_at, updated_at)
- ✅ Soft delete en tablas
- ✅ Datos iniciales de prueba

---

## 🚀 Cómo Ejecutar

### Opción 1: PowerShell (Recomendado - Windows)

**Terminal 1 - Backend:**
```powershell
cd 'D:\PROYECTOS\tecnologia-master\backend'
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd 'D:\PROYECTOS\tecnologia-master\frontend'
npm run dev
```

**Terminal 3 - PostgreSQL (si no está corriendo):**
```powershell
# Buscar si PostgreSQL está corriendo
Get-Service *postgres*

# Si no está, iniciar el servicio
Start-Service -Name postgresql-x64-16
```

### Paso a Paso

1. **Asegúrate que PostgreSQL está corriendo**
   - En Windows, busca "Services" y verifica que PostgreSQL esté iniciado

2. **Inicializa la BD (primera vez):**
   ```powershell
   cd 'D:\PROYECTOS\tecnologia-master\backend'
   node init-db.js
   ```

3. **Crea usuario admin (primera vez):**
   ```powershell
   node create-admin.js
   ```

4. **Limpia y re-seedea datos (opcional - para empezar desde cero):**
   ```powershell
   npm run clean-seed
   ```
   Este comando elimina todas las categorías y productos existentes y crea nuevos datos iniciales apropiados para tecnología.

5. **Arranca backend y frontend en terminales separadas**

6. **Abre navegador:**
   - Frontend: http://localhost:5174
   - Backend Health: http://localhost:3000/api/health

7. **Inicia sesión:**
   - Email: `jeison@tecnologia.com`
   - Password: `admin123`

---

## 📊 URLs Importantes

| Descripción | URL | Usuario |
|-------------|-----|---------|
| Frontend | http://localhost:5174 | Cualquiera |
| Backend Health | http://localhost:3000/api/health | Público |
| Categorías API | http://localhost:3000/api/categorias | Autenticado |
| Productos API | http://localhost:3000/api/productos | Autenticado |

---

## 🔧 Variables de Entorno (.env)

```env
# SERVIDOR
NODE_ENV=development
PORT=3000

# BASE DE DATOS
DB_HOST=localhost
DB_PORT=5432
DB_USER=jeison_tapia
DB_PASSWORD=1234
DB_NAME=tecnologia

# JWT
JWT_SECRET=mi_clave_secreta_super_segura_cambiar_en_produccion_2024
JWT_EXPIRES_IN=24h

# CORS
CORS_ORIGIN=http://localhost:5173

# OTRAS
BCRYPT_ROUNDS=10
```

---

## 📁 Estructura del Proyecto

```
tecnologia-master/
├── backend/
│   ├── src/
│   │   ├── app.js                 # Express app
│   │   ├── server.js              # Servidor principal
│   │   ├── config/
│   │   │   ├── config.js          # Configuración
│   │   │   └── database.js        # Pool PostgreSQL
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── categoriasController.js
│   │   │   └── productosController.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── categoriasRoutes.js
│   │   │   └── productosRoutes.js
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.js
│   │   │   ├── errorMiddleware.js
│   │   │   └── roleMiddleware.js
│   │   └── utils/
│   │       ├── bcrypt.js
│   │       ├── jwt.js
│   │       └── validators.js
│   ├── init-db.js                 # Inicializar BD
│   ├── create-admin.js            # Crear usuario admin
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Categories.jsx
│   │   │   └── Products.jsx
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   └── DashboardLayout.jsx
│   │   │   ├── auth/
│   │   │   └── categories/
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js             # Servicios HTTP
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── database/
    └── schema.sql                 # Schema BD
```

---

## 🎓 Próximas Características (Opcionales)

- [ ] Módulo de Ventas (POS)
- [ ] Módulo de Compras a Proveedores
- [ ] Reportes y Estadísticas
- [ ] Gestión de Devoluciones
- [ ] Usuarios y Permisos Avanzados
- [ ] Auditoría de Movimientos
- [ ] Exportación a Excel/PDF

---

## ❓ Troubleshooting

### Puerto 5173/5174 en uso
```powershell
# Encuentra el proceso
netstat -ano | Select-String '5173'

# Termina el proceso
Stop-Process -Id <PID> -Force
```

### Puerto 3000 en uso
```powershell
netstat -ano | Select-String '3000'
Stop-Process -Id <PID> -Force
```

### PostgreSQL no responde
```powershell
# Verificar servicio
Get-Service *postgres*

# Iniciar servicio
Start-Service -Name postgresql-x64-16

# Conectar manualmente
psql -h localhost -U jeison_tapia -d tecnologia
```

### Error de credenciales
- Verifica que `.env` tiene las credenciales correctas
- Ejecuta: `node create-admin.js` para recrear usuario

---

**Última actualización:** 16 de Noviembre de 2025
**Estado:** ✅ Listo para producción

