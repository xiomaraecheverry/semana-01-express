import 'dotenv/config';
import bcrypt from 'bcrypt';
import { connectDB, disconnectDB } from './lib/mongoose';
import { Cooperativa } from './models/cooperativa.model';
import { Vivienda } from './models/vivienda.model';
import { UserModel } from './models/user.model';
import { logger } from './config/logger';

const SALT_ROUNDS = 10;

export async function seed(): Promise<void> {
  await connectDB();

  logger.info('--- Limpiando colecciones ---');
  // 1. Limpiar colecciones en orden inverso
  await Vivienda.deleteMany({});
  await Cooperativa.deleteMany({});
  await UserModel.deleteMany({});
  logger.info(' Colecciones limpiadas correctamente');

  logger.info('--- Insertando Usuarios con Contraseñas Hasheadas ---');
  // 2. Insertar usuarios de prueba
  const hashedAdminPassword = await bcrypt.hash('Admin12345!', SALT_ROUNDS);
  const hashedUserPassword = await bcrypt.hash('Asociado12345!', SALT_ROUNDS);

  const [adminUser, normalUser] = await UserModel.insertMany([
    {
      email: 'admin@cooperativa.com',
      password: hashedAdminPassword,
      name: 'Administrador del Sistema',
      role: 'admin',
    },
    {
      email: 'asociado@cooperativa.com',
      password: hashedUserPassword,
      name: 'Carlos Mendoza Asociado',
      role: 'user',
    },
  ]);
  logger.info(` Insertados usuarios: ${adminUser.email} (admin) y ${normalUser.email} (user)`);

  logger.info('--- Insertando Cooperativas ---');
  // 3. Insertar entidades secundarias y capturar sus IDs
  const [coop1, coop2, coop3] = await Cooperativa.insertMany([
    {
      nombre: 'Cooperativa de Vivienda La Esperanza',
      nit: '900.123.456-1',
      direccion: 'Av. Caracas #45-12, Bogotá',
      telefono: '+57 601 2345678',
    },
    {
      nombre: 'Cooperativa Unión y Progreso',
      nit: '900.654.321-2',
      direccion: 'Calle 50 #13-24, Medellín',
      telefono: '+57 604 3456789',
    },
    {
      nombre: 'Cooperativa El Futuro Familiar',
      nit: '900.789.012-3',
      direccion: 'Carrera 27 #36-08, Bucaramanga',
      telefono: '+57 607 6789012',
    },
  ]);
  logger.info(` Insertadas 3 cooperativas con IDs: ${coop1._id}, ${coop2._id}, ${coop3._id}`);

  logger.info('--- Insertando Viviendas ---');
  // 4. Insertar entidades principales referenciando a las secundarias
  const viviendas = await Vivienda.insertMany([
    {
      codigo: 'VIV-001',
      direccion: 'Calle 100 #15-30 Torre 1 Apto 402',
      areaMetrosCuadrados: 72.5,
      valorEstimado: 210000000,
      asociadoAsignado: 'Carlos Mendoza',
      estado: 'Asignada',
      cooperativa: coop1._id,
    },
    {
      codigo: 'VIV-002',
      direccion: 'Calle 100 #15-30 Torre 1 Apto 503',
      areaMetrosCuadrados: 65.0,
      valorEstimado: 195000000,
      asociadoAsignado: null,
      estado: 'Disponible',
      cooperativa: coop1._id,
    },
    {
      codigo: 'VIV-003',
      direccion: 'Carrera 43A #1-50 Casa 12',
      areaMetrosCuadrados: 110.0,
      valorEstimado: 340000000,
      asociadoAsignado: 'Mariana Ríos',
      estado: 'Asignada',
      cooperativa: coop2._id,
    },
    {
      codigo: 'VIV-004',
      direccion: 'Carrera 43A #1-50 Casa 14',
      areaMetrosCuadrados: 95.0,
      valorEstimado: 290000000,
      asociadoAsignado: null,
      estado: 'Disponible',
      cooperativa: coop2._id,
    },
    {
      codigo: 'VIV-005',
      direccion: 'Diagonal 45 #20-10 Bloque B Apto 201',
      areaMetrosCuadrados: 58.0,
      valorEstimado: 160000000,
      asociadoAsignado: null,
      estado: 'Disponible',
      cooperativa: coop2._id,
    },
    {
      codigo: 'VIV-006',
      direccion: 'Avenida Las Palmas #12-80 Casa 5',
      areaMetrosCuadrados: 130.0,
      valorEstimado: 420000000,
      asociadoAsignado: 'Andrés Gómez',
      estado: 'Asignada',
      cooperativa: coop3._id,
    },
    {
      codigo: 'VIV-007',
      direccion: 'Avenida Las Palmas #12-80 Casa 7',
      areaMetrosCuadrados: 125.0,
      valorEstimado: 405000000,
      asociadoAsignado: null,
      estado: 'Disponible',
      cooperativa: coop3._id,
    },
  ]);

  logger.info(` Insertadas ${viviendas.length} viviendas asociadas a sus cooperativas`);
  logger.info(' Seed ejecutado exitosamente con usuarios, cooperativas y viviendas');

  await disconnectDB();
}

if (require.main === module) {
  seed()
    .then(() => {
      logger.info('Proceso de seed finalizado.');
      process.exit(0);
    })
    .catch((err: unknown) => {
      logger.error('Error durante la ejecución del seed:', { error: err });
      process.exit(1);
    });
}
