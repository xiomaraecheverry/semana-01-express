# 🏠 Proyecto Semana 06: MongoDB + Mongoose ORM — Cooperativa de Viviendas

Este proyecto implementa los requisitos de la **Semana 06 del Bootcamp de ExpressJS**, migrando el almacenamiento a **MongoDB** utilizando **Mongoose ORM**, incorporando modelado NoSQL por referencia (`ObjectId`), relación 1:N con `populate()`, paginación con `.lean()`, seed con datos de prueba, manejo robusto de errores específicos de MongoDB (`11000` Duplicate Key y `CastError`), y validación con **Zod**.

---

## 📋 Dominio y Recursos

- **Dominio Asignado**: Cooperativa de Viviendas
- **Recurso Principal**: Vivienda (`viviendas`)
- **Recurso Secundario (Referencia 1:N)**: Cooperativa (`cooperativas`)
- **Campo de Referencia**: `cooperativa: Types.ObjectId` con `ref: 'Cooperativa'`

### Diagrama del Modelo de Datos (Documentos Referenciados)

```mermaid
erDiagram
    COOPERATIVAS ||--o{ VIVIENDAS : administra
    COOPERATIVAS {
        ObjectId _id PK "Identificador único BSON (24 caracteres hex)"
        string nombre UK "Nombre único de la cooperativa (trim, max 100)"
        string nit UK "NIT único empresarial (trim, max 20)"
        string direccion "Dirección física (trim, max 200)"
        string telefono "Teléfono de contacto (trim, max 20)"
        Date createdAt "Fecha de creación automática"
        Date updatedAt "Fecha de actualización automática"
    }
    VIVIENDAS {
        ObjectId _id PK "Identificador único BSON (24 caracteres hex)"
        string codigo UK "Código único catastral (trim, uppercase, max 50)"
        string direccion "Dirección del inmueble (trim, max 200)"
        number areaMetrosCuadrados "Área en metros cuadrados (> 0)"
        number valorEstimado "Valor comercial en pesos (>= 0)"
        string asociadoAsignado "Nombre del asociado adjudicatario (opcional)"
        string estado "Enum: Disponible | Asignada"
        ObjectId cooperativa FK "Referencia a Cooperativa (ref: 'Cooperativa')"
        Date createdAt "Fecha de creación automática"
        Date updatedAt "Fecha de actualización automática"
    }
```

---

## ⚙️ Características Técnicas Implementadas

1. **Modelos Mongoose con Validadores y Timestamps**:
   - `Cooperativa`: campos `nombre` y `nit` con índice `unique: true`, validación de `required` y `maxlength`. Timestamps automáticos (`createdAt`, `updatedAt`).
   - `Vivienda`: campo `codigo` único y en mayúsculas (`uppercase: true`), `areaMetrosCuadrados` con mínimo `min: 1`, `valorEstimado` con mínimo `min: 0`, `estado` con validador `enum: ['Disponible', 'Asignada']`.
   - Referencia mediante `Schema.Types.ObjectId` hacia `'Cooperativa'`.

2. **Consultas de Alto Rendimiento con `.lean()` y `populate()`**:
   - Todas las consultas de lectura (`find`, `findById`) utilizan `.lean()` para omitir la instanciación de hidratación de Mongoose, optimizando tiempos de respuesta y uso de memoria.
   - La entidad principal (`Vivienda`) implementa `.populate('cooperativa')` en `findAll` y `findById`, retornando la información completa de la cooperativa administradora.

3. **Manejo Centralizado de Errores de MongoDB**:
   - **Error 11000 (Duplicate Key)**: Capturado en el repositorio y middleware global, transformado en `AppError(409, 'Conflicto: Ya existe un registro con ese...')`.
   - **CastError (ID inválido)**: Capturado cuando se ingresa un ID que no cumple el formato BSON ObjectId de 24 caracteres hex, transformado en `AppError(400, 'ID inválido: ...')`.
   - **ValidationError**: Capturado y respondido con `400 Bad Request`.
   - **Recurso no encontrado (null)**: Transformado en `AppError(404, '... no encontrada')`.

4. **Validación de Esquemas con Zod**:
   - Validación previa a la base de datos para `POST` y `PUT`.
   - `objectIdSchema`: valida mediante expresión regular `/^[0-9a-fA-F]{24}$/`.

5. **Paginación y Filtros**:
   - `GET /api/v1/viviendas?page=1&limit=10&search=torre` ejecuta paralelamente `countDocuments` y `find().skip().limit()` con `Promise.all`.
   - Retorna: `{ data: [...], total, page, limit, totalPages }`.

6. **Seed Idempotente**:
   - Inserción ordenada: limpia primero colecciones dependientes (`Vivienda.deleteMany({})`) y luego secundarias (`Cooperativa.deleteMany({})`).
   - Inserta cooperativas, obtiene sus `_id` e inserta viviendas asociadas con datos realistas.

---

## 🚀 Puesta en Marcha

### 1. Iniciar Base de Datos MongoDB con Docker

```bash
docker compose up -d
```

### 2. Configurar Variables de Entorno

Crea o revisa el archivo `.env`:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://bootcamp:bootcamp123@localhost:27017/cooperativa_db?authSource=admin
```

### 3. Ejecutar el Seed de Datos

```bash
npm run seed
```

### 4. Compilar e Iniciar el Servidor

```bash
# Modo desarrollo con recarga automática:
npm run dev

# Compilar TypeScript:
npm run build

# Iniciar producción:
npm start
```

---

## 📡 Endpoints de la API

### 🏢 Cooperativas (`/api/v1/cooperativas`)

| Método | Endpoint | Descripción | Código Éxito |
|---|---|---|---|
| `GET` | `/api/v1/cooperativas` | Listar todas las cooperativas (ordenadas por nombre) | `200 OK` |
| `GET` | `/api/v1/cooperativas/:id` | Obtener cooperativa por ID ObjectId | `200 OK` |
| `POST` | `/api/v1/cooperativas` | Crear nueva cooperativa | `201 Created` |
| `PUT` | `/api/v1/cooperativas/:id` | Actualizar cooperativa existente | `200 OK` |
| `DELETE`| `/api/v1/cooperativas/:id` | Eliminar cooperativa y sus viviendas en cascada | `204 No Content`|

#### Ejemplo Body `POST /api/v1/cooperativas`:
```json
{
  "nombre": "Cooperativa San Jerónimo",
  "nit": "900.888.777-4",
  "direccion": "Calle 72 #10-34, Bogotá",
  "telefono": "+57 601 4445566"
}
```

---

### 🏠 Viviendas (`/api/v1/viviendas`)

| Método | Endpoint | Descripción | Código Éxito |
|---|---|---|---|
| `GET` | `/api/v1/viviendas` | Listar viviendas con paginación, filtros y `populate('cooperativa')` | `200 OK` |
| `GET` | `/api/v1/viviendas/:id` | Obtener vivienda por ID con `populate('cooperativa')` | `200 OK` |
| `POST` | `/api/v1/viviendas` | Registrar nueva vivienda asociada a una cooperativa | `201 Created` |
| `PUT` | `/api/v1/viviendas/:id` | Actualizar vivienda existente | `200 OK` |
| `DELETE`| `/api/v1/viviendas/:id` | Eliminar vivienda por ID | `204 No Content`|

#### Parámetros de Consulta para `GET /api/v1/viviendas`:
- `page`: Número de página (default: 1).
- `limit`: Cantidad de registros por página (default: 10).
- `search`: Búsqueda textual insensible a mayúsculas sobre `codigo`, `direccion` o `asociadoAsignado`.
- `estado`: Filtrar por `'Disponible'` o `'Asignada'`.
- `cooperativaId`: Filtrar por el ID ObjectId de la cooperativa.

#### Ejemplo Respuesta `GET /api/v1/viviendas?page=1&limit=2`:
```json
{
  "data": [
    {
      "_id": "6732f91a92e10a24b1234567",
      "codigo": "VIV-001",
      "direccion": "Calle 100 #15-30 Torre 1 Apto 402",
      "areaMetrosCuadrados": 72.5,
      "valorEstimado": 210000000,
      "asociadoAsignado": "Carlos Mendoza",
      "estado": "Asignada",
      "cooperativa": {
        "_id": "6732f91a92e10a24b7654321",
        "nombre": "Cooperativa de Vivienda La Esperanza",
        "nit": "900.123.456-1",
        "direccion": "Av. Caracas #45-12, Bogotá",
        "telefono": "+57 601 2345678"
      },
      "createdAt": "2026-09-07T00:30:00.000Z",
      "updatedAt": "2026-09-07T00:30:00.000Z"
    }
  ],
  "total": 7,
  "page": 1,
  "limit": 2,
  "totalPages": 4
}
```

#### Ejemplo Body `POST /api/v1/viviendas`:
```json
{
  "codigo": "VIV-008",
  "direccion": "Carrera 7 #140-20 Apto 901",
  "areaMetrosCuadrados": 88.0,
  "valorEstimado": 310000000,
  "asociadoAsignado": null,
  "estado": "Disponible",
  "cooperativa": "6732f91a92e10a24b7654321"
}
```

---

## 🧪 Pruebas y Códigos de Estado HTTP

- **200 OK**: Petición exitosa de consulta o actualización.
- **201 Created**: Creación exitosa de Cooperativa o Vivienda.
- **204 No Content**: Eliminación exitosa (`DELETE`).
- **400 Bad Request**: Formato inválido de datos (Zod) o `CastError` (ID no es ObjectId hex de 24 caracteres).
- **404 Not Found**: Identificador inexistente en la base de datos o ruta no definida.
- **409 Conflict**: Violación de restricción única (`11000`), como duplicidad de `codigo` en vivienda o `nit`/`nombre` en cooperativa.
- **500 Internal Server Error**: Errores no controlados, capturados y registrados en logs.
