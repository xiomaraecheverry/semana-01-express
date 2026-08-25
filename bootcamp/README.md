# 🏠 Proyecto Semana 04: Validación, Errores y Logging — Cooperativa de Viviendas

Este proyecto implementa los requisitos de la Semana 4 del Bootcamp de ExpressJS utilizando el dominio asignado de **Cooperativa de Viviendas**.

## 📋 Dominio y Recurso

- **Dominio**: Cooperativa de Viviendas
- **Recurso Principal**: Vivienda (`viviendas`)

### Campos del Esquema de Vivienda y Validaciones (Zod)

El esquema de validación para la creación de viviendas (`createViviendaSchema`) define las siguientes reglas:

| Campo | Tipo | Validación (Zod) | Descripción |
|---|---|---|---|
| `codigo` | `string` | `.min(1).trim()` (Obligatorio) | Identificador catastral/interno (ej. `MZA-A-LOTE-01`). |
| `direccion` | `string` | `.min(1).trim()` (Obligatorio) | Dirección física del inmueble. |
| `areaMetrosCuadrados` | `number` | `.positive()` (Obligatorio) | Área de la vivienda en metros cuadrados. |
| `valorEstimado` | `number` | `.positive()` (Obligatorio) | Valor estimado de la vivienda en pesos. |
| `asociadoAsignado` | `string \| null`| `.trim().nullable().default(null)` | Nombre/ID del asociado asignado (opcional). |
| `estado` | `enum` | `'Asignada' \| 'Disponible'` (Obligatorio) | Estado actual de ocupación/asignación de la vivienda. |
| `cooperativaId` | `string` | `.min(1).trim()` (Obligatorio) | ID de la cooperativa administradora. |

Para las actualizaciones, se utiliza `updateViviendaSchema`, el cual hace que todos los campos del esquema original sean opcionales mediante el método `.partial()`.

## ⚙️ Características Implementadas

1. **Validación activa con Zod**:
   - Validación robusta tanto en el cuerpo de las peticiones (`req.body`) como en los parámetros de ruta (`:id`), asegurando que este último sea siempre un entero positivo (`z.coerce.number().int().positive()`).
   - Retornos descriptivos de error con código `400` y listados de `issues[]` cuando fallan los datos recibidos.

2. **Manejo Centralizado de Errores**:
   - Clase personalizada `AppError` para errores operacionales controlados (como recursos no encontrados con código `404`).
   - Middleware `notFound` para atrapar peticiones a rutas inexistentes y enviarlas al gestor de errores.
   - Middleware `errorHandler` de 4 parámetros para formatear errores y discernir entre `ZodError` (400), `AppError` (código dinámico) y errores internos del servidor genéricos (500).

3. **Logging Profesional**:
   - Integración de **Winston** para un registro estructurado y configurable.
     - Formato colorizado e interactivo en entorno de desarrollo.
     - Formato JSON y registro en archivo de logs (`logs/error.log`) en producción.
   - Middleware **Morgan** redirigido al stream de Winston para un registro automático de peticiones HTTP en nivel `http`.

---

## 🚀 Instrucciones de Ejecución

### Requisitos Previos

Asegúrate de contar con NodeJS instalado (versión 22 o superior recomendable).

### Instalación de Dependencias

Ejecuta el siguiente comando dentro de la carpeta `bootcamp` para instalar todas las dependencias del proyecto:

```bash
npm install
```

### Ejecutar en Desarrollo

Para iniciar el servidor en modo de desarrollo con recarga automática:

```bash
npm run dev
```

El servidor estará escuchando por defecto en `http://localhost:3000`.
