# 🏠 Proyecto Semana 05: PostgreSQL + Prisma ORM — Cooperativa de Viviendas

Este proyecto implementa los requisitos de la **Semana 05 del Bootcamp de ExpressJS**, migrando el almacenamiento en memoria a **PostgreSQL** mediante **Prisma ORM**, incorporando modelado relacional 1:N, claves primarias y foráneas en formato UUID, migraciones versionadas, seed idempotente y manejo robusto de errores de base de datos (`P2002`, `P2025`).

---

## 📋 Dominio y Recursos

- **Dominio Asignado**: Cooperativa de Viviendas
- **Recurso Principal**: Vivienda (`viviendas`)
- **Recurso Secundario (Relación 1:N)**: Cooperativa (`cooperativas`)

### Diagrama Entidad-Relación

```mermaid
erDiagram
    COOPERATIVA ||--o{ VIVIENDA : administra
    COOPERATIVA {
        uuid id PK "Identificador único UUID v4"
        string nombre UK "Nombre único de la cooperativa"
        string nit UK "NIT único empresarial"
        string direccion "Dirección administrativa"
        string telefono "Teléfono de contacto"
        datetime createdAt "Fecha de creación"
        datetime updatedAt "Fecha de última modificación"
    }
    VIVIENDA {
        uuid id PK "Identificador único UUID v4"
        string codigo UK "Código catastral/lote único (ej. MZA-A-LOTE-01)"
        string direccion "Dirección física del inmueble"
        float areaMetrosCuadrados "Área en metros cuadrados"
        float valorEstimado "Avalúo comercial en pesos"
        string asociadoAsignado "Nombre/ID del asociado (opcional)"
        enum estado "Estado: Asignada | Disponible"
        uuid cooperativaId FK "UUID de la Cooperativa administradora"
        datetime createdAt "Fecha de creación"
        datetime updatedAt "Fecha de última modificación"
    }
```

---

## ⚙️ Características Implementadas

1. **Modelos y Tipos Derivados con Prisma**:
   - Cumplimiento de la regla del bootcamp: toda clave primaria y foránea es `UUID` (`id String @id @default(uuid()) @db.Uuid`).
   - Relación 1:N modelada con `@relation(fields: [cooperativaId], references: [id], onDelete: Cascade)`.
   - Tipos TypeScript inferidos y derivados directamente desde `@prisma/client` (`Vivienda`, `Cooperativa`, `EstadoVivienda`, `ViviendaWithCooperativa`) sin duplicar interfaces manuales.

2. **Patrón Singleton de Prisma Client**:
   - Implementado en `src/lib/prisma.ts` usando `globalThis` para evitar saturación de conexiones en recarga rápida durante desarrollo.

3. **Manejo Especializado de Errores Prisma**:
   - `P2002` (Violación de restricción única / Unique constraint) → Capturado y transformado en `AppError(409, 'Ya existe una vivienda con el código...')`.
   - `P2025` (Registro no encontrado en update/delete) → Capturado y transformado en `AppError(404, 'Vivienda con ID ... no encontrada')`.
   - `P2003` (Violación de clave foránea) → Capturado y transformado en `AppError(404, 'La cooperativa con ID ... no existe')`.
   - Middleware centralizado `errorHandler` que procesa tanto `AppError` como `ZodError` y excepciones globales.

4. **Paginación en Base de Datos**:
   - Endpoint `GET /api/v1/viviendas?page=1&limit=10` utiliza `skip`, `take`, `orderBy` y `prisma.vivienda.count()` simultáneos con `Promise.all` para máxima eficiencia sin sobrecarga de memoria.
   - Retorno con contrato `{ data: [...], total, page, limit }`.

5. **Relaciones Eager con `include`**:
   - Consultas de viviendas integran la información completa de su `cooperativa` asociada mediante `include: { cooperativa: true }` evitando el problema de consultas N+1.

---

## 🚀 Instrucciones de Ejecución

### 1. Requisitos Previos
- Docker Desktop en ejecución.
- Node.js versión 22 o superior.

### 2. Variables de Entorno
Copia el archivo de ejemplo si no tienes un `.env`:
```bash
cp .env.example .env
```
Contenido por defecto:
```env
PORT=3001
NODE_ENV=development
DATABASE_URL="postgresql://bootcamp:bootcamp123@localhost:5433/bootcamp_dev?schema=public"
```

### 3. Iniciar el Contenedor PostgreSQL
```bash
docker compose up -d
```
El contenedor se inicia en el puerto `5433` (mapeado al `5432` interno) con volumen persistente.

### 4. Ejecutar Migraciones de Prisma
```bash
npx prisma migrate dev --name init
```
Esto genera la base de datos `bootcamp_dev`, crea las tablas `cooperativas` y `viviendas` e inicializa el cliente Prisma.

### 5. Poblar la Base de Datos (Seed Idempotente)
```bash
npx prisma db seed
```

**Salida de ejecución del Seed:**
```text
🌱 Iniciando seed para Cooperativa de Viviendas...
🧹 Base de datos limpiada exitosamente
🏢 Cooperativas creadas: 2
🏠 6 viviendas creadas exitosamente
✅ Seed completado con éxito
```

### 6. Iniciar Servidor en Desarrollo
```bash
npm run dev
```
Servidor disponible en `http://localhost:3001`.

---

## 📡 Documentación de Endpoints

### Recurso Principal: Viviendas (`/api/v1/viviendas`)

| Método | Ruta | Descripción | Status Exitoso |
|--------|------|-------------|:--------------:|
| `GET` | `/api/v1/viviendas?page=1&limit=5` | Listar viviendas con paginación y relación de cooperativa | `200 OK` |
| `GET` | `/api/v1/viviendas/:id` | Obtener detalle de una vivienda por UUID con su cooperativa | `200 OK` |
| `POST` | `/api/v1/viviendas` | Crear una nueva vivienda (valida con Zod, verifica código único) | `201 Created` |
| `PUT` | `/api/v1/viviendas/:id` | Actualizar parcialmente o totalmente una vivienda | `200 OK` |
| `DELETE` | `/api/v1/viviendas/:id` | Eliminar una vivienda por UUID | `204 No Content` |

#### Ejemplo: `GET /api/v1/viviendas?page=1&limit=2`
```json
{
  "data": [
    {
      "id": "a823b123-c456-4d78-8e90-123456789abc",
      "codigo": "MZA-F-LOTE-11",
      "direccion": "Calle 63 # 28-19, Manzana F",
      "areaMetrosCuadrados": 78,
      "valorEstimado": 145000000,
      "asociadoAsignado": null,
      "estado": "Disponible",
      "cooperativaId": "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
      "createdAt": "2026-09-06T19:00:00.000Z",
      "updatedAt": "2026-09-06T19:00:00.000Z",
      "cooperativa": {
        "id": "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
        "nombre": "Cooperativa de Hábitat y Desarrollo Andino (COOPANDINA)",
        "nit": "800.987.654-3",
        "direccion": "Calle 72 # 11-20, Bogotá",
        "telefono": "+57 1 7442200"
      }
    }
  ],
  "total": 6,
  "page": 1,
  "limit": 2
}
```

#### Ejemplo: `POST /api/v1/viviendas`
**Payload:**
```json
{
  "codigo": "MZA-G-LOTE-01",
  "direccion": "Avenida Siempre Viva # 123",
  "areaMetrosCuadrados": 82.5,
  "valorEstimado": 155000000,
  "asociadoAsignado": "Laura Restrepo",
  "estado": "Asignada",
  "cooperativaId": "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed"
}
```
**Respuesta `201 Created`:**
```json
{
  "data": {
    "id": "e95a14f2-51ab-41c3-8822-7789a4cdb012",
    "codigo": "MZA-G-LOTE-01",
    "direccion": "Avenida Siempre Viva # 123",
    "areaMetrosCuadrados": 82.5,
    "valorEstimado": 155000000,
    "asociadoAsignado": "Laura Restrepo",
    "estado": "Asignada",
    "cooperativaId": "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
    "createdAt": "2026-09-06T19:15:00.000Z",
    "updatedAt": "2026-09-06T19:15:00.000Z",
    "cooperativa": {
      "id": "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
      "nombre": "Cooperativa de Hábitat y Desarrollo Andino (COOPANDINA)",
      "nit": "800.987.654-3",
      "direccion": "Calle 72 # 11-20, Bogotá",
      "telefono": "+57 1 7442200"
    }
  }
}
```

#### Ejemplo: Respuesta de Conflicto `409 Conflict` (Código duplicado - P2002)
```json
{
  "error": "Application Error",
  "message": "Ya existe una vivienda con el código 'MZA-A-LOTE-01'"
}
```

#### Ejemplo: Respuesta No Encontrado `404 Not Found` (P2025)
```json
{
  "error": "Application Error",
  "message": "Vivienda con ID '00000000-0000-0000-0000-000000000000' no encontrada"
}
```

### Recurso Secundario: Cooperativas (`/api/v1/cooperativas`)
Endpoints disponibles:
- `GET /api/v1/cooperativas`
- `GET /api/v1/cooperativas/:id`
- `POST /api/v1/cooperativas`
- `PUT /api/v1/cooperativas/:id`
- `DELETE /api/v1/cooperativas/:id`
