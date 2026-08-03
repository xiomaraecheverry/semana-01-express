// 1. Cargar variables de entorno desde el archivo .env
require('dotenv').config();

// 2. Importar el módulo de Express
const express = require('express');

// 3. Inicializar la aplicación Express
const app = express();

// 4. Middleware para interpretar peticiones en formato JSON
app.use(express.json());

// 5. Configurar el puerto desde el archivo .env o usar el puerto por defecto (3000)
const PORT = process.env.PORT || 3000;

// 6. Ruta principal (Endpoint de prueba del dominio)
app.get('/', (req, res) => {
  res.json({
    proyecto: "Cooperativa de Vivienda",
    semana: 1,
    estado: "Servidor inicializado correctamente",
    mensaje: "Bienvenido al sistema de la Cooperativa",
    cooperativas: [
      { id: "COP-01", nombre: "Cooperativa de Vivienda La Unión", ubicacion: "Sector Norte" },
      { id: "COP-02", nombre: "Cooperativa de Vivienda El Porvenir", ubicacion: "Sector Sur" },
      { id: "COP-03", nombre: "Cooperativa de Vivienda Bella Vista", ubicacion: "Sector Este" },
      { id: "COP-04", nombre: "Cooperativa de Vivienda Alborada", ubicacion: "Sector Oeste" }
    ],
    viviendas: [
      {
        id: "VIV-001",
        codigo: "MZA-A-LOTE-01",
        direccion: "Calle 10 # 5-20, Manzana A",
        areaMetrosCuadrados: 72.5,
        valorEstimado: 135000000.0,
        asociadoAsignado: "María Fernanda Gómez (Asociada #2089)",
        estado: "Asignada",
        cooperativaId: "COP-01"
      },
      {
        id: "VIV-002",
        codigo: "MZA-B-LOTE-14",
        direccion: "Carrera 15 # 8-45, Manzana B",
        areaMetrosCuadrados: 85.0,
        valorEstimado: 160000000.0,
        asociadoAsignado: "Carlos Mendoza (Asociado #1042)",
        estado: "Asignada",
        cooperativaId: "COP-02"
      },
      {
        id: "VIV-003",
        codigo: "MZA-C-LOTE-05",
        direccion: "Avenida 4 # 12-30, Manzana C",
        areaMetrosCuadrados: 90.0,
        valorEstimado: 180000000.0,
        asociadoAsignado: null,
        estado: "Disponible",
        cooperativaId: "COP-03"
      },
      {
        id: "VIV-004",
        codigo: "MZA-D-LOTE-09",
        direccion: "Calle 18 # 22-10, Manzana D",
        areaMetrosCuadrados: 65.0,
        valorEstimado: 120000000.0,
        asociadoAsignado: null,
        estado: "Disponible",
        cooperativaId: "COP-04"
      }
    ]
  });
});

// 7. Iniciar la escucha del servidor
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
