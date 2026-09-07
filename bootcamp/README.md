# 🏠 Proyecto Semana 08: Autorización RBAC y Capas de Seguridad — Cooperativa de Viviendas

Este proyecto implementa los requisitos de la **Semana 08 del Bootcamp de ExpressJS**, consolidando una arquitectura de seguridad integral que incluye **Control de Acceso Basado en Roles (RBAC)**, protección de cabeceras HTTP con **Helmet**, mitigación de fuerza bruta con **Rate Limiting** diferenciado, control de orígenes cruzados con **CORS Whitelist**, y sanitización contra **NoSQL Injection** con `express-mongo-sanitize`.

---

## 🛡️ Capas de Seguridad Implementadas

```mermaid
flowchart TD
    A["Cliente (Browser / Thunder Client)"] --> B["1. Helmet (Cabeceras HTTP Seguras)"]
    B --> C["2. Global Rate Limiter (100 req / 15 min)"]
    C --> D["3. CORS con Whitelist"]
    D --> E["4. Body & Cookie Parser"]
    E --> F["5. Mongo Sanitize (Previene NoSQL Injection)"]
    F --> G{"6. Enrutamiento"}
    G -->|Ruta Pública| H["Controlador Público"]
    G -->|Auth Endpoint| I["Auth Limiter (5 req / 15 min) -> Auth Controller"]
    G -->|Ruta Protegida| J["authMiddleware (Valida JWT)"]
    J -->|Cualquier Rol| K["Controlador Usuario / Lectura"]
    J -->|requireRole('admin')| L["Controlador Administrador / Escritura"]
```

---

## 🔐 Matriz de Roles y Permisos (RBAC)

| Recurso | Método | Endpoint | Permiso / Rol Requerido | Descripción |
|---|---|---|---|---|
| **Health** | `GET` | `/health` / `/api/v1/health` | Público | Comprobación de estado del servicio |
| **Público** | `GET` | `/api/v1/users/public` | Público | Información general de la cooperativa |
| **Auth** | `POST` | `/api/v1/auth/register` | Público *(Auth Limiter)* | Registro de nuevos usuarios |
| **Auth** | `POST` | `/api/v1/auth/login` | Público *(Auth Limiter)* | Inicio de sesión y emisión de cookies HttpOnly |
| **Auth** | `POST` | `/api/v1/auth/refresh` | Público | Rotación y renovación de tokens |
| **Auth** | `GET` | `/api/v1/auth/me` | Autenticado (`user`, `admin`) | Perfil del usuario en sesión |
| **Auth** | `POST` | `/api/v1/auth/logout` | Autenticado (`user`, `admin`) | Cierre de sesión e invalidación de tokens |
| **Dashboard** | `GET` | `/api/v1/users/dashboard` | Autenticado (`user`, `admin`) | Panel de control de usuario |
| **Admin Users** | `GET` | `/api/v1/users/admin/users` | **Admin Only** | Listado de usuarios del sistema |
| **Viviendas** | `GET` | `/api/v1/viviendas` | Autenticado (`user`, `admin`) | Consulta paginada con populate |
| **Viviendas** | `GET` | `/api/v1/viviendas/:id` | Autenticado (`user`, `admin`) | Detalle de vivienda |
| **Viviendas** | `POST` | `/api/v1/viviendas` | **Admin Only** | Registro de nuevas viviendas |
| **Viviendas** | `PUT/PATCH` | `/api/v1/viviendas/:id` | **Admin Only** | Actualización de viviendas |
| **Viviendas** | `DELETE` | `/api/v1/viviendas/:id` | **Admin Only** | Eliminación de viviendas |
| **Cooperativas** | `GET` | `/api/v1/cooperativas` | Autenticado (`user`, `admin`) | Listado de cooperativas |
| **Cooperativas** | `GET` | `/api/v1/cooperativas/:id` | Autenticado (`user`, `admin`) | Detalle de cooperativa |
| **Cooperativas** | `POST` | `/api/v1/cooperativas` | **Admin Only** | Creación de cooperativa |
| **Cooperativas** | `PUT/PATCH` | `/api/v1/cooperativas/:id` | **Admin Only** | Edición de cooperativa |
| **Cooperativas** | `DELETE` | `/api/v1/cooperativas/:id` | **Admin Only** | Eliminación de cooperativa |

---

## ⚙️ Detalle de las Capas Técnicas

1. **Helmet (Cabeceras de Seguridad)**:
   - Añade automáticamente cabeceras como `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy` y `Strict-Transport-Security`.
2. **Rate Limiting Diferenciado (`express-rate-limit`)**:
   - **Global:** Máximo 100 peticiones por ventana de 15 minutos en cualquier endpoint (`standardHeaders: 'draft-7'`).
   - **Autenticación:** Máximo 5 intentos por cada 15 minutos en `/api/v1/auth/login` y `/register`, respondiendo con código HTTP `429 Too Many Requests`.
3. **CORS con Whitelist**:
   - Configurado con lista blanca explícita (`http://localhost:5173`, `http://localhost:3000`, `http://localhost:3001`). No utiliza comodines `*` permisivos.
4. **Sanitización contra Inyección NoSQL**:
   - `express-mongo-sanitize` intercepta y elimina recursivamente operadores maliciosos como `$gt`, `$ne` o claves con `$` de `req.body`, `req.query` y `req.params`.
5. **RBAC con `requireRole`**:
   - Middleware de orden superior (`requireRole('admin')`) que verifica `req.user.role`.
   - Si no hay usuario autenticado: `401 Unauthorized`.
   - Si el rol no tiene permisos suficientes: `403 Forbidden`.

---

## 🚀 Puesta en Marcha

### 1. Iniciar Base de Datos con Docker

```bash
docker compose up -d
```

### 2. Configurar Variables de Entorno

Asegúrate de que tu archivo `.env` contenga:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://bootcamp:bootcamp123@localhost:27017/cooperativa_db?authSource=admin

# Secretos JWT (diferentes entre sí)
JWT_ACCESS_SECRET=super_secret_access_key_cooperativa_jwt_2026_access_token
JWT_REFRESH_SECRET=super_secret_refresh_key_cooperativa_jwt_2026_refresh_token
```

### 3. Ejecutar Seed de Datos

```bash
npm run seed
```

**Usuarios precargados:**
- 🛡️ **Admin:** `admin@cooperativa.com` / `Admin12345!` (Rol: `admin`)
- 👤 **Asociado:** `asociado@cooperativa.com` / `Asociado12345!` (Rol: `user`)

### 4. Iniciar el Servidor

```bash
# Modo desarrollo:
npm run dev

# Compilar producción:
npm run build

# Iniciar producción:
npm start
```

---

## 🧪 Pruebas de Seguridad en Thunder Client / Postman

### Prueba 1: Cabeceras de Seguridad (Helmet)
- Ejecutar `GET http://localhost:3000/health`.
- Verificar en la pestaña Headers:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: SAMEORIGIN`

### Prueba 2: Verificación de Rate Limiting
- Enviar 6 peticiones seguidas a `POST http://localhost:3000/api/v1/auth/login`.
- A partir de la 6ª petición, la respuesta será `429 Too Many Requests`.
- Verificar las cabeceras `RateLimit-Limit`, `RateLimit-Remaining` y `RateLimit-Reset`.

### Prueba 3: Control de Acceso RBAC (403 Forbidden vs 200 OK)
1. Iniciar sesión como usuario normal: `POST /api/v1/auth/login` con `asociado@cooperativa.com`.
2. Intentar registrar una vivienda: `POST /api/v1/viviendas`.
   - **Resultado:** `403 Forbidden` (`"Acceso denegado: permisos insuficientes. Roles requeridos: admin"`).
3. Iniciar sesión como admin: `POST /api/v1/auth/login` con `admin@cooperativa.com`.
4. Reintentar `POST /api/v1/viviendas`.
   - **Resultado:** `201 Created`.

### Prueba 4: Protección contra NoSQL Injection
- Enviar payload malicioso en login: `{"email": {"$gt": ""}, "password": "xyz"}`.
- El middleware `mongoSanitize` desinfecta el cuerpo de la petición evitando la manipulación de la consulta en MongoDB.
