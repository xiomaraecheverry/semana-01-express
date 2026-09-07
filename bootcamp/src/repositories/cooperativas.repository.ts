import mongoose from 'mongoose';
import { Cooperativa } from '../models/cooperativa.model';
import { Vivienda } from '../models/vivienda.model';
import { AppError } from '../errors/AppError';
import type { CreateCooperativaDto, UpdateCooperativaDto } from '../schemas/cooperativas.schema';

function handleMongoError(error: unknown, entityName = 'Cooperativa'): never {
  if (error instanceof AppError) {
    throw error;
  }
  if (error instanceof mongoose.Error.CastError) {
    throw new AppError(400, `ID inválido: ${error.value}`);
  }
  if (error && typeof error === 'object' && 'code' in error && (error as { code: number }).code === 11000) {
    const keyPattern = (error as { keyPattern?: Record<string, unknown> }).keyPattern;
    const field = keyPattern ? Object.keys(keyPattern)[0] : 'campo único';
    throw new AppError(409, `Conflicto: Ya existe una ${entityName} con ese ${field}`);
  }
  if (error instanceof mongoose.Error.ValidationError) {
    throw new AppError(400, error.message);
  }
  throw error;
}

export class CooperativaRepository {
  async findAll(): Promise<unknown[]> {
    try {
      return await Cooperativa.find().sort({ nombre: 1 }).lean();
    } catch (error) {
      return handleMongoError(error);
    }
  }

  async findById(id: string): Promise<unknown> {
    try {
      const cooperativa = await Cooperativa.findById(id).lean();
      if (!cooperativa) {
        throw new AppError(404, `Cooperativa con ID ${id} no encontrada`);
      }
      return cooperativa;
    } catch (error) {
      return handleMongoError(error);
    }
  }

  async findByNit(nit: string): Promise<unknown | null> {
    try {
      return await Cooperativa.findOne({ nit }).lean();
    } catch (error) {
      return handleMongoError(error);
    }
  }

  async create(data: CreateCooperativaDto): Promise<unknown> {
    try {
      const doc = await Cooperativa.create(data);
      return doc.toObject();
    } catch (error) {
      return handleMongoError(error);
    }
  }

  async update(id: string, data: UpdateCooperativaDto): Promise<unknown> {
    try {
      const cooperativa = await Cooperativa.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true,
      }).lean();

      if (!cooperativa) {
        throw new AppError(404, `Cooperativa con ID ${id} no encontrada`);
      }
      return cooperativa;
    } catch (error) {
      return handleMongoError(error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const deleted = await Cooperativa.findByIdAndDelete(id);
      if (!deleted) {
        throw new AppError(404, `Cooperativa con ID ${id} no encontrada`);
      }
      // Eliminar viviendas asociadas en cascada
      await Vivienda.deleteMany({ cooperativa: id });
    } catch (error) {
      return handleMongoError(error);
    }
  }
}

export const cooperativaRepository = new CooperativaRepository();

export const findAll = () => cooperativaRepository.findAll();
export const findById = (id: string) => cooperativaRepository.findById(id);
export const findByNit = (nit: string) => cooperativaRepository.findByNit(nit);
export const create = (dto: CreateCooperativaDto) => cooperativaRepository.create(dto);
export const update = (id: string, dto: UpdateCooperativaDto) => cooperativaRepository.update(id, dto);
export const remove = (id: string) => cooperativaRepository.delete(id);
export const deleteCooperativa = remove;
