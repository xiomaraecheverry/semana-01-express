import * as viviendasService from '../services/viviendas.service';
import * as viviendasRepo from '../repositories/viviendas.repository';
import { AppError } from '../errors/AppError';

jest.mock('../repositories/viviendas.repository');

describe('ViviendasService — Unit Tests', () => {
  const mockVivienda = {
    _id: '6732f91a92e10a24b1234567',
    codigo: 'VIV-001',
    direccion: 'Calle 100 #15-30 Torre 1 Apto 402',
    areaMetrosCuadrados: 72.5,
    valorEstimado: 210000000,
    asociadoAsignado: 'Carlos Mendoza',
    estado: 'Asignada' as const,
    cooperativa: '6732f91a92e10a24b7654321',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPaginatedResult = {
    data: [mockVivienda],
    total: 1,
    page: 1,
    limit: 10,
    totalPages: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll()', () => {
    it('debe retornar lista paginada de viviendas', async () => {
      (viviendasRepo.findAll as jest.Mock).mockResolvedValue(mockPaginatedResult);

      const result = await viviendasService.getAll(1, 10, 'Calle 100');

      expect(viviendasRepo.findAll).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: 'Calle 100',
        estado: undefined,
        cooperativaId: undefined,
      });
      expect(result).toEqual(mockPaginatedResult);
    });

    it('debe funcionar con el alias findAll()', async () => {
      (viviendasRepo.findAll as jest.Mock).mockResolvedValue(mockPaginatedResult);

      const result = await viviendasService.findAll({ page: 2, limit: 5 });

      expect(viviendasRepo.findAll).toHaveBeenCalledWith({ page: 2, limit: 5 });
      expect(result).toEqual(mockPaginatedResult);
    });
  });

  describe('getById()', () => {
    it('debe retornar una vivienda por su ID', async () => {
      (viviendasRepo.findById as jest.Mock).mockResolvedValue(mockVivienda);

      const result = await viviendasService.getById('6732f91a92e10a24b1234567');

      expect(viviendasRepo.findById).toHaveBeenCalledWith('6732f91a92e10a24b1234567');
      expect(result).toEqual(mockVivienda);
    });

    it('debe propagar AppError si el repositorio no encuentra la vivienda', async () => {
      (viviendasRepo.findById as jest.Mock).mockRejectedValue(
        new AppError(404, 'Vivienda con ID no encontrada')
      );

      await expect(viviendasService.getById('6732f91a92e10a24b0000000')).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe('createVivienda()', () => {
    it('debe crear una vivienda exitosamente', async () => {
      const dto = {
        codigo: 'VIV-002',
        direccion: 'Carrera 15 #85-12',
        areaMetrosCuadrados: 65,
        valorEstimado: 190000000,
        asociadoAsignado: null,
        estado: 'Disponible' as const,
        cooperativa: '6732f91a92e10a24b7654321',
      };

      (viviendasRepo.create as jest.Mock).mockResolvedValue({ ...dto, _id: '6732f91a92e10a24b1234999' });

      const result = await viviendasService.createVivienda(dto);

      expect(viviendasRepo.create).toHaveBeenCalledWith(dto);
      expect(result).toHaveProperty('_id');
    });

    it('debe propagar error de código duplicado', async () => {
      (viviendasRepo.create as jest.Mock).mockRejectedValue(
        new AppError(409, 'Conflicto: Ya existe una Vivienda con ese código')
      );

      await expect(
        viviendasService.createVivienda({
          codigo: 'VIV-001',
          direccion: 'Calle 100 #15-30',
          areaMetrosCuadrados: 72,
          valorEstimado: 200000000,
          asociadoAsignado: null,
          estado: 'Disponible',
          cooperativa: '6732f91a92e10a24b7654321',
        })
      ).rejects.toMatchObject({
        statusCode: 409,
      });
    });
  });

  describe('updateVivienda()', () => {
    it('debe actualizar la vivienda correctamente', async () => {
      const updateDto = { valorEstimado: 220000000 };
      const updatedVivienda = { ...mockVivienda, valorEstimado: 220000000 };

      (viviendasRepo.update as jest.Mock).mockResolvedValue(updatedVivienda);

      const result = await viviendasService.updateVivienda('6732f91a92e10a24b1234567', updateDto);

      expect(viviendasRepo.update).toHaveBeenCalledWith('6732f91a92e10a24b1234567', updateDto);
      expect(result).toEqual(updatedVivienda);
    });

    it('debe lanzar AppError 404 si la vivienda a actualizar no existe', async () => {
      (viviendasRepo.update as jest.Mock).mockRejectedValue(
        new AppError(404, 'Vivienda no encontrada')
      );

      await expect(
        viviendasService.updateVivienda('6732f91a92e10a24b9999999', { valorEstimado: 100 })
      ).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe('deleteVivienda()', () => {
    it('debe eliminar la vivienda correctamente', async () => {
      (viviendasRepo.remove as jest.Mock).mockResolvedValue(undefined);

      await expect(
        viviendasService.deleteVivienda('6732f91a92e10a24b1234567')
      ).resolves.toBeUndefined();

      expect(viviendasRepo.remove).toHaveBeenCalledWith('6732f91a92e10a24b1234567');
    });

    it('debe lanzar AppError 404 si la vivienda a eliminar no existe', async () => {
      (viviendasRepo.remove as jest.Mock).mockRejectedValue(
        new AppError(404, 'Vivienda no encontrada')
      );

      await expect(viviendasService.deleteVivienda('6732f91a92e10a24b9999999')).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });
});
