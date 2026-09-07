# 🏠 Proyecto Semana 09: Testing Automatizado con Jest y Supertest — Cooperativa de Viviendas

Este proyecto implementa los requisitos de la **Semana 09 del Bootcamp de ExpressJS**, incorporando una suite completa de pruebas automatizadas con **Jest**, **Supertest** y **MongoDB Memory Server**, cubriendo tanto la lógica de negocio en la capa de servicios mediante **tests unitarios con mocks** como el ciclo de vida HTTP y seguridad en **tests de integración**.

---

## 🧪 Estrategia y Pirámide de Pruebas

```mermaid
flowchart TD
    subgraph "Pruebas de Integración (Supertest + MongoMemoryServer)"
        A["viviendas.routes.test.ts"] -->|"HTTP Endpoints, RBAC, Cookies, Zod"| B["Express App"]
    end
    subgraph "Pruebas Unitarias (Jest Mocks)"
        C["auth.service.test.ts"] -->|"Mock Repositories, Bcrypt, JWT"| D["AuthService (Lógica de autenticación)"]
        E["viviendas.service.test.ts"] -->|"Mock Viviendas Repository"| F["ViviendasService (Lógica de dominio)"]
    end
```

---

## 📋 Suites de Pruebas Implementadas (31 Tests en Total)

### 1. Unit Tests — Servicio de Autenticación (`auth.service.test.ts`)
- **`register()`**:
  - ✅ Registro exitoso de usuario con contraseña hasheada (salt rounds = 10).
  - ❌ Manejo de conflicto y rechazo con `AppError(409)` si el email ya existe.
- **`login()`**:
  - ✅ Emisión y retorno exitoso de access y refresh tokens.
  - ❌ Rechazo seguro con `AppError(401)` si el usuario no existe (prevención de user enumeration).
  - ❌ Rechazo seguro con `AppError(401)` si la contraseña no coincide.
- **`refresh()`**:
  - ✅ Rotación e invalidación de refresh tokens antiguos en base de datos.
  - ❌ Rechazo con `AppError(401)` ante refresh tokens expirados o adulterados.
  - ❌ Rechazo con `AppError(401)` si el token recibido no coincide con el hash en BD.
- **`logout()`**:
  - ✅ Anulación del hash del refresh token del usuario en la base de datos.
- **`getMe()`**:
  - ✅ Retorno del perfil del usuario autenticado.
  - ❌ Retorno de `AppError(404)` si el usuario ya no existe.

### 2. Unit Tests — Servicio de Viviendas (`viviendas.service.test.ts`)
- **`getAll()` & `findAll()`**:
  - ✅ Retorno de listado paginado y reenvío de parámetros de búsqueda y filtros.
- **`getById()`**:
  - ✅ Retorno de vivienda por ID.
  - ❌ Propagación de `AppError(404)` ante IDs inexistentes.
- **`createVivienda()`**:
  - ✅ Creación y persistencia de nueva vivienda asociada.
  - ❌ Propagación de `AppError(409)` ante duplicidad de código catastral.
- **`updateVivienda()`**:
  - ✅ Actualización de campos de vivienda.
  - ❌ Retorno de `AppError(404)` si la vivienda no existe.
- **`deleteVivienda()`**:
  - ✅ Eliminación exitosa de vivienda.
  - ❌ Retorno de `AppError(404)` si la vivienda no existe.

### 3. Integration Tests — Rutas HTTP y Seguridad RBAC (`viviendas.routes.test.ts`)
- **Aislamiento en Memoria:** Ejecutado sobre **MongoDB Memory Server** sin tocar la base de datos real.
- **Flujos Validados:**
  - 🔒 **401 Unauthorized:** Intento de consulta a `/api/v1/viviendas` sin token.
  - 👤 **200 OK:** Consulta paginada permitida para usuario regular autenticado (`user`).
  - 🚫 **403 Forbidden:** Usuario regular no puede registrar viviendas (restringido a `admin`).
  - 🛡️ **201 Created:** Administrador registra vivienda con payload válido y relación populada.
  - ⚠️ **400 Validation Error:** Rechazo inmediato por esquema Zod si faltan campos obligatorios.
  - 🔍 **200 OK & 404 Not Found:** Consulta de vivienda por ID existente y no existente.
  - ✏️ **200 OK:** Administrador actualiza vivienda mediante `PATCH`.
  - 🗑️ **204 No Content:** Administrador elimina vivienda mediante `DELETE`.
  - 🚫 **403 Forbidden:** Usuario regular no puede eliminar viviendas.

---

## 🚀 Comandos para Ejecutar las Pruebas

```bash
# Ejecutar todas las pruebas (unitarias + integración):
npm test

# Ejecutar pruebas en modo observador (watch):
npm run test:watch

# Generar reporte de cobertura de código:
npm run test:coverage
```

---

## ⚙️ Configuración de Jest (`jest.config.js`)

```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.ts', '**/*.spec.ts'],
  testTimeout: 300000,
  clearMocks: true,
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/server.ts',
    '!src/seed.ts',
    '!src/types/**',
    '!src/**/*.d.ts',
  ],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 70,
      functions: 80,
      lines: 80,
    },
  },
};
```
