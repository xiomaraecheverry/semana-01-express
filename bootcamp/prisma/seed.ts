// prisma/seed.ts — Datos iniciales del dominio Cooperativa de Viviendas
// Ejecutar con: npx prisma db seed

import { PrismaClient, EstadoVivienda } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('🌱 Iniciando seed para Cooperativa de Viviendas...');

  // 1. Limpieza de datos previa para garantizar idempotencia
  await prisma.vivienda.deleteMany();
  await prisma.cooperativa.deleteMany();
  console.log('🧹 Base de datos limpiada exitosamente');

  // 2. Creación de cooperativas (recurso secundario 1:N)
  const coopNorte = await prisma.cooperativa.create({
    data: {
      nombre: 'Cooperativa Multiactiva de Vivienda del Norte (COOPNORTE)',
      nit: '900.123.456-1',
      direccion: 'Carrera 45 # 80-15, Barranquilla',
      telefono: '+57 5 3850000',
    },
  });

  const coopAndina = await prisma.cooperativa.create({
    data: {
      nombre: 'Cooperativa de Hábitat y Desarrollo Andino (COOPANDINA)',
      nit: '800.987.654-3',
      direccion: 'Calle 72 # 11-20, Bogotá',
      telefono: '+57 1 7442200',
    },
  });

  console.log('🏢 Cooperativas creadas: 2');

  // 3. Creación de viviendas iniciales (mínimo 5 requeridas, creamos 6)
  const viviendasData = [
    {
      codigo: 'MZA-A-LOTE-01',
      direccion: 'Calle 10 # 5-20, Manzana A',
      areaMetrosCuadrados: 72.5,
      valorEstimado: 135000000.0,
      asociadoAsignado: 'María Fernanda Gómez (Asociada #2089)',
      estado: EstadoVivienda.Asignada,
      cooperativaId: coopNorte.id,
    },
    {
      codigo: 'MZA-B-LOTE-14',
      direccion: 'Carrera 15 # 8-45, Manzana B',
      areaMetrosCuadrados: 85.0,
      valorEstimado: 160000000.0,
      asociadoAsignado: 'Carlos Mendoza (Asociado #1042)',
      estado: EstadoVivienda.Asignada,
      cooperativaId: coopNorte.id,
    },
    {
      codigo: 'MZA-C-LOTE-05',
      direccion: 'Avenida 4 # 12-30, Manzana C',
      areaMetrosCuadrados: 90.0,
      valorEstimado: 180000000.0,
      asociadoAsignado: null,
      estado: EstadoVivienda.Disponible,
      cooperativaId: coopNorte.id,
    },
    {
      codigo: 'MZA-D-LOTE-09',
      direccion: 'Calle 18 # 22-10, Manzana D',
      areaMetrosCuadrados: 65.0,
      valorEstimado: 120000000.0,
      asociadoAsignado: null,
      estado: EstadoVivienda.Disponible,
      cooperativaId: coopAndina.id,
    },
    {
      codigo: 'MZA-E-LOTE-02',
      direccion: 'Transversal 30 # 45-12, Manzana E',
      areaMetrosCuadrados: 110.0,
      valorEstimado: 215000000.0,
      asociadoAsignado: 'Andrés Felipe Castro (Asociado #3105)',
      estado: EstadoVivienda.Asignada,
      cooperativaId: coopAndina.id,
    },
    {
      codigo: 'MZA-F-LOTE-11',
      direccion: 'Calle 63 # 28-19, Manzana F',
      areaMetrosCuadrados: 78.0,
      valorEstimado: 145000000.0,
      asociadoAsignado: null,
      estado: EstadoVivienda.Disponible,
      cooperativaId: coopAndina.id,
    },
  ];

  for (const item of viviendasData) {
    await prisma.vivienda.create({ data: item });
  }

  console.log(`🏠 ${viviendasData.length} viviendas creadas exitosamente`);
  console.log('✅ Seed completado con éxito');
}

main()
  .catch((err: unknown) => {
    console.error('❌ Error en seed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
