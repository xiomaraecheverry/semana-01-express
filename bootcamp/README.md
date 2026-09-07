# 🏠 Proyecto Semana 07: Autenticación con JWT y Cookies HttpOnly — Cooperativa de Viviendas

Este proyecto implementa los requisitos de la **Semana 07 del Bootcamp de ExpressJS**, incorporando un sistema de autenticación completo y seguro basado en **JSON Web Tokens (JWT)**, almacenamiento en **Cookies HttpOnly**, rotación de **Refresh Tokens**, hash de contraseñas con **bcrypt** y protección de rutas del dominio mediante middleware de autenticación (`authMiddleware`).

---

## 🔐 Arquitectura de Seguridad Implementada

| Mecanismo | Implementación | Propósito |
|---|---|---|
| **Hash de Contraseñas** | `bcrypt` con 10 salt rounds | Evita almacenar texto plano y resiste ataques de diccionario/fuerza bruta. |
| **Protección contra User Enumeration** | Mensaje idéntico `"Credenciales inválidas"` (401) | No revela si falló el email o la contraseña. |
| **Cookies HttpOnly** | `httpOnly: true`, `sameSite: 'lax'`, `secure: production` | Inmune al robo de tokens por inyección de scripts (XSS). |
| **Secretos JWT Separados** | `JWT_ACCESS_SECRET` ≠ `JWT_REFRESH_SECRET` | Evita que un token de refresco sea usado como access token. |
| **Access Token de Corta Duración** | Válido por 15 minutos | Limita la ventana de exposición en caso de filtración. |
| **Refresh Token con Rotación** | Válido por 7 días, hasheado con bcrypt en BD | Cada uso genera un nuevo par de tokens e invalida el anterior. |
| **Logout Seguro** | Invalida el hash en BD y limpia las cookies del cliente | Termina la sesión tanto en backend como en frontend. |
| **Protección de Dominio** | `authMiddleware` en `/api/v1/viviendas` y `/api/v1/cooperativas` | Solo usuarios autenticados pueden operar los recursos. |

---

## 📋 Modelo de Usuario (`User`)

```mermaid
erDiagram
    USER {
        ObjectId _id PK "Identificador único BSON"
        string email UK "Correo único (lowercase, trim)"
        string password "Hash bcrypt (select: false)"
        string name "Nombre completo del usuario"
        string role "Enum: 'user' | 'admin' (default: 'user')"
        string refreshToken "Hash bcrypt del refresh token (select: false)"
        Date createdAt "Fecha de registro"
        Date updatedAt "Fecha de actualización"
    }
```

---

## 🚀 Puesta en Marcha

### 1. Iniciar MongoDB en Docker

```bash
docker compose up -d
```

### 2. Configurar Variables de Entorno

Revisa tu archivo `.env`:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://bootcamp:bootcamp123@localhost:27017/cooperativa_db?authSource=admin

# Secretos JWT (deben ser diferentes y seguros)
JWT_ACCESS_SECRET=super_secret_access_key_cooperativa_jwt_2026_access_token
JWT_REFRESH_SECRET=super_secret_refresh_key_cooperativa_jwt_2026_refresh_token
```

### 3. Ejecutar el Seed de Datos

Inserta usuarios de prueba con contraseñas hasheadas, cooperativas y viviendas:

```bash
npm run seed
```

**Credenciales sembradas por defecto:**
- **Administrador:** `admin@cooperativa.com` / `Admin12345!` (Rol: `admin`)
- **Asociado:** `asociado@cooperativa.com` / `Asociado12345!` (Rol: `user`)

### 4. Compilar e Iniciar la API

```bash
# Desarrollo con recarga en caliente:
npm run dev

# Compilar TypeScript:
npm run build

# Iniciar producción:
npm start
```

---

## 📡 Referencia de Endpoints

### 🔑 Autenticación (`/api/v1/auth`)

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Público | Registra un nuevo usuario con contraseña hasheada |
| `POST` | `/api/v1/auth/login` | Público | Autentica y emite cookies HttpOnly (`accessToken` y `refreshToken`) |
| `GET` | `/api/v1/auth/me` | Protegido | Devuelve el perfil del usuario autenticado |
| `POST` | `/api/v1/auth/refresh` | Público | Rota el refresh token y renueva el access token |
| `POST` | `/api/v1/auth/logout` | Protegido | Invalida el refresh token en BD y limpia cookies |

#### 1. Registro (`POST /api/v1/auth/register`)
**Body:**
```json
{
  "email": "nuevo.socio@cooperativa.com",
  "password": "Password123!",
  "name": "Andrea Morales"
}
```
**Respuesta (201 Created):**
```json
{
  "id": "6732f91a92e10a24b1234567",
  "email": "nuevo.socio@cooperativa.com",
  "name": "Andrea Morales",
  "role": "user"
}
```

#### 2. Login (`POST /api/v1/auth/login`)
**Body:**
```json
{
  "email": "nuevo.socio@cooperativa.com",
  "password": "Password123!"
}
```
**Respuesta (200 OK):**
```json
{
  "message": "Login exitoso"
}
```
*Cookies emitidas:*
- `accessToken`: duración 15 minutos, `httpOnly: true`, `path: /`.
- `refreshToken`: duración 7 días, `httpOnly: true`, `path: /api/v1/auth`.

#### 3. Perfil (`GET /api/v1/auth/me`)
*Requiere cookie `accessToken` o header `Authorization: Bearer <token>`.*
**Respuesta (200 OK):**
```json
{
  "id": "6732f91a92e10a24b1234567",
  "email": "nuevo.socio@cooperativa.com",
  "name": "Andrea Morales",
  "role": "user"
}
```

#### 4. Refresh (`POST /api/v1/auth/refresh`)
*Envía automáticamente la cookie `refreshToken`.*
**Respuesta (200 OK):**
```json
{
  "message": "Tokens renovados"
}
```

#### 5. Logout (`POST /api/v1/auth/logout`)
*Requiere autenticación.*
**Respuesta (200 OK):**
```json
{
  "message": "Sesión cerrada"
}
```

---

### 🏠 Recursos Protegidos del Dominio

Todas las operaciones sobre **Viviendas** y **Cooperativas** están protegidas por `authMiddleware`. Si se invocan sin cookie o token válido, retornan `401 Unauthorized`.

#### Viviendas (`/api/v1/viviendas`) — *Protegido*
- `GET    /api/v1/viviendas` (Paginación + búsqueda + `populate`)
- `GET    /api/v1/viviendas/:id` (Consulta con `populate`)
- `POST   /api/v1/viviendas` (Crear vivienda)
- `PUT    /api/v1/viviendas/:id` (Actualizar completa)
- `PATCH  /api/v1/viviendas/:id` (Actualizar parcial)
- `DELETE /api/v1/viviendas/:id` (Eliminar vivienda)

#### Cooperativas (`/api/v1/cooperativas`) — *Protegido*
- `GET    /api/v1/cooperativas` (Listar cooperativas)
- `GET    /api/v1/cooperativas/:id` (Obtener por ID)
- `POST   /api/v1/cooperativas` (Crear cooperativa)
- `PUT    /api/v1/cooperativas/:id` (Actualizar completa)
- `PATCH  /api/v1/cooperativas/:id` (Actualizar parcial)
- `DELETE /api/v1/cooperativas/:id` (Eliminar en cascada)

---

## 🧪 Pruebas con Thunder Client / Postman

1. **Intento sin autenticación:**
   - Enviar `GET http://localhost:3000/api/v1/viviendas`.
   - **Resultado esperado:** `401 Unauthorized` (`"No autenticado — token no encontrado"`).
2. **Iniciar sesión:**
   - Enviar `POST http://localhost:3000/api/v1/auth/login` con `admin@cooperativa.com` y `Admin12345!`.
   - **Resultado esperado:** `200 OK`, con cookies `accessToken` y `refreshToken` asignadas en la respuesta.
3. **Acceso autorizado:**
   - Reintentar `GET http://localhost:3000/api/v1/viviendas`.
   - **Resultado esperado:** `200 OK` con listado paginado y cooperativa populada.
4. **Rotación de tokens:**
   - Enviar `POST http://localhost:3000/api/v1/auth/refresh`.
   - **Resultado esperado:** `200 OK` con nuevo par de tokens.
5. **Cerrar sesión:**
   - Enviar `POST http://localhost:3000/api/v1/auth/logout`.
   - **Resultado esperado:** `200 OK`, cookies eliminadas. Una petición posterior a `/api/v1/viviendas` retornará `401`.
