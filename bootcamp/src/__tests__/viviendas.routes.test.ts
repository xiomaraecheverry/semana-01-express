import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../app';
import { Cooperativa } from '../models/cooperativa.model';
import { Vivienda } from '../models/vivienda.model';
import { UserModel } from '../models/user.model';

process.env['NODE_ENV'] = 'test';
process.env['JWT_ACCESS_SECRET'] = 'test_jwt_access_secret_for_testing_purposes_only';
process.env['JWT_REFRESH_SECRET'] = 'test_jwt_refresh_secret_for_testing_purposes_only';

describe('Viviendas & Auth Routes — Integration Tests', () => {
  let mongod: MongoMemoryServer;
  let adminCookie: string[];
  let userCookie: string[];
  let testCooperativaId: string;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);

    // 1. Registrar usuario normal
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Usuario Regular',
        email: 'user@test.com',
        password: 'User12345!',
        role: 'user',
      });

    const userLoginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'user@test.com',
        password: 'User12345!',
      });
    userCookie = userLoginRes.headers['set-cookie'] as unknown as string[];

    // 2. Registrar usuario administrador (actualizamos rol directamente en BD para asegurar admin)
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Administrador',
        email: 'admin@test.com',
        password: 'Admin12345!',
      });
    await UserModel.updateOne({ email: 'admin@test.com' }, { role: 'admin' });

    const adminLoginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Admin12345!',
      });
    adminCookie = adminLoginRes.headers['set-cookie'] as unknown as string[];

    // 3. Crear cooperativa de prueba para vincular viviendas
    const coop = await Cooperativa.create({
      nombre: 'Cooperativa Test Integración',
      nit: '900.111.222-3',
      direccion: 'Calle Test #1-2',
      telefono: '1234567',
    });
    testCooperativaId = coop._id.toString();
  });

  afterEach(async () => {
    // Limpiar solo viviendas para mantener usuarios y cooperativa
    await Vivienda.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  describe('Autenticación y Autorización en Rutas', () => {
    it('debe retornar 401 si se intenta listar viviendas sin token o cookie', async () => {
      const res = await request(app).get('/api/v1/viviendas');
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/No autenticado/i);
    });

    it('debe permitir listar viviendas (200) a un usuario autenticado con rol "user"', async () => {
      const res = await request(app)
        .get('/api/v1/viviendas')
        .set('Cookie', userCookie);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('debe retornar 403 Forbidden si un usuario normal ("user") intenta crear una vivienda', async () => {
      const res = await request(app)
        .post('/api/v1/viviendas')
        .set('Cookie', userCookie)
        .send({
          codigo: 'VIV-REGULAR-TEST',
          direccion: 'Calle Falsa 123',
          areaMetrosCuadrados: 50,
          valorEstimado: 100000000,
          estado: 'Disponible',
          cooperativa: testCooperativaId,
        });

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/permisos insuficientes/i);
    });
  });

  describe('CRUD de Viviendas (con Admin)', () => {
    it('debe retornar 201 y crear la vivienda cuando un admin envía datos válidos', async () => {
      const payload = {
        codigo: 'VIV-INT-001',
        direccion: 'Avenida Siempre Viva 742',
        areaMetrosCuadrados: 85.5,
        valorEstimado: 250000000,
        estado: 'Disponible',
        cooperativa: testCooperativaId,
      };

      const res = await request(app)
        .post('/api/v1/viviendas')
        .set('Cookie', adminCookie)
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('_id');
      expect(res.body.codigo).toBe('VIV-INT-001');
      expect(res.body.cooperativa).toHaveProperty('nombre', 'Cooperativa Test Integración');
    });

    it('debe retornar 400 Validation Error si los datos no cumplen el schema Zod', async () => {
      const res = await request(app)
        .post('/api/v1/viviendas')
        .set('Cookie', adminCookie)
        .send({
          codigo: '', // Inválido: min 1
          areaMetrosCuadrados: -10, // Inválido: positivo
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Validation Error');
    });

    it('debe retornar 200 al consultar una vivienda por su ID', async () => {
      const vivienda = await Vivienda.create({
        codigo: 'VIV-INT-002',
        direccion: 'Carrera 7 #45-10',
        areaMetrosCuadrados: 60,
        valorEstimado: 180000000,
        estado: 'Disponible',
        cooperativa: testCooperativaId,
      });

      const res = await request(app)
        .get(`/api/v1/viviendas/${vivienda._id}`)
        .set('Cookie', userCookie);

      expect(res.status).toBe(200);
      expect(res.body.codigo).toBe('VIV-INT-002');
      expect(res.body.cooperativa).toHaveProperty('nombre');
    });

    it('debe retornar 404 si la vivienda consultada no existe', async () => {
      const nonExistentId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/v1/viviendas/${nonExistentId}`)
        .set('Cookie', userCookie);

      expect(res.status).toBe(404);
    });

    it('debe retornar 200 y actualizar la vivienda al enviar PATCH con admin', async () => {
      const vivienda = await Vivienda.create({
        codigo: 'VIV-INT-003',
        direccion: 'Calle 134 #19-40',
        areaMetrosCuadrados: 90,
        valorEstimado: 300000000,
        estado: 'Disponible',
        cooperativa: testCooperativaId,
      });

      const res = await request(app)
        .patch(`/api/v1/viviendas/${vivienda._id}`)
        .set('Cookie', adminCookie)
        .send({ valorEstimado: 320000000, estado: 'Asignada' });

      expect(res.status).toBe(200);
      expect(res.body.valorEstimado).toBe(320000000);
      expect(res.body.estado).toBe('Asignada');
    });

    it('debe retornar 204 y eliminar la vivienda al enviar DELETE con admin', async () => {
      const vivienda = await Vivienda.create({
        codigo: 'VIV-INT-004',
        direccion: 'Calle 80 #68-12',
        areaMetrosCuadrados: 70,
        valorEstimado: 210000000,
        estado: 'Disponible',
        cooperativa: testCooperativaId,
      });

      const res = await request(app)
        .delete(`/api/v1/viviendas/${vivienda._id}`)
        .set('Cookie', adminCookie);

      expect(res.status).toBe(204);

      const check = await Vivienda.findById(vivienda._id);
      expect(check).toBeNull();
    });

    it('debe retornar 403 si un usuario normal intenta eliminar una vivienda', async () => {
      const vivienda = await Vivienda.create({
        codigo: 'VIV-INT-005',
        direccion: 'Calle 26 #50-00',
        areaMetrosCuadrados: 75,
        valorEstimado: 220000000,
        estado: 'Disponible',
        cooperativa: testCooperativaId,
      });

      const res = await request(app)
        .delete(`/api/v1/viviendas/${vivienda._id}`)
        .set('Cookie', userCookie);

      expect(res.status).toBe(403);
    });
  });
});
