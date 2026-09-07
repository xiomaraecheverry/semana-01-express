import mongoose from 'mongoose';
import { Vivienda, EstadoVivienda } from '../models/vivienda.model';
import { Cooperativa } from '../models/cooperativa.model';
import { AppError } from '../errors/AppError';
import type { CreateViviendaDto, UpdateViviendaDto } from '../schemas/viviendas.schema';

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ViviendaFilters {
  search?: string;
  estado?: EstadoVivienda;
  cooperativaId?: string;
  page?: number;
  limit?: number;
}

function handleMongoError(error: unknown, entityName = 'Vivienda'): never {
  if (error instanceof AppError) {
    throw error;
  }
  if (error instanceof mongoose.Error.CastError) {
    throw new AppError(400, `ID inválido: ${error.value}`);
  }
  if (error && typeof error === 'object' && 'code' in error && (error as { code: number }).code === 11000) {
    const keyPattern = (error as { keyPattern?: Record<string, unknown> }).keyPattern;
    const field = keyPattern ? Object.keys(keyPattern)[0] : 'código';
    throw new AppError(409, `Conflicto: Ya existe una ${entityName} con ese ${field}`);
  }
  if (error instanceof mongoose.Error.ValidationError) {
    throw new AppError(400, error.message);
  }
  throw error;
}

export class ViviendaRepository {
  async findAll(filters: ViviendaFilters = {}): Promise<PaginatedResult<unknown>> {
    try {
      const page = Math.max(1, Number(filters.page) || 1);
      const limit = Math.max(1, Math.min(100, Number(filters.limit) || 10));
      const skip = (page - 1) * limit;

      const queryFilter: Record<string, unknown> = {};

      if (filters.estado) {
        queryFilter['estado'] = filters.estado;
      }

      if (filters.cooperativaId) {
        queryFilter['cooperativa'] = filters.cooperativaId;
      }

      if (filters.search) {
        const regex = { $regex: filters.search, $options: 'i' };
        queryFilter['$or'] = [
          { codigo: regex },
          { direccion: regex },
          { asociadoAsignado: regex },
        ];
      }

      const [data, total] = await Promise.all([
        Vivienda.find(queryFilter)
          .populate('cooperativa')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Vivienda.countDocuments(queryFilter),
      ]);

      const totalPages = Math.ceil(total / limit) || 1;

      return {
        data,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      return handleMongoError(error);
    }
  }

  async findById(id: string): Promise<unknown> {
    try {
      const vivienda = await Vivienda.findById(id).populate('cooperativa').lean();
      if (!vivienda) {
        throw new AppError(404, `Vivienda con ID ${id} no encontrada`);
      }
      return vivienda;
    } catch (error) {
      return handleMongoError(error);
    }
  }

  async findByCodigo(codigo: string): Promise<unknown | null> {
    try {
      return await Vivienda.findOne({ codigo: codigo.toUpperCase() })
        .populate('cooperativa')
        .lean();
    } catch (error) {
      return handleMongoError(error);
    }
  }

  async create(data: CreateViviendaDto): Promise<unknown> {
    try {
      const cooperativaExists = await Cooperativa.exists({ _id: data.cooperativa });
      if (!cooperativaExists) {
        throw new AppError(404, `La cooperativa con ID ${data.cooperativa} no existe`);
      }

      const doc = await Vivienda.create(data);
      const populated = await Vivienda.findById(doc._id).populate('cooperativa').lean();
      return populated;
    } catch (error) {
      return handleMongoError(error);
    }
  }

  async update(id: string, data: UpdateViviendaDto): Promise<unknown> {
    try {
      if (data.cooperativa) {
        const cooperativaExists = await Cooperativa.exists({ _id: data.cooperativa });
        if (!cooperativaExists) {
          throw new AppError(404, `La cooperativa con ID ${data.cooperativa} no existe`);
        }
      }

      const updated = await Vivienda.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true,
      })
        .populate('cooperativa')
        .lean();

      if (!updated) {
        throw new AppError(404, `Vivienda con ID ${id} no encontrada`);
      }
      return updated;
    } catch (error) {
      return handleMongoError(error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const deleted = await Vivienda.findByIdAndDelete(id);
      if (!deleted) {
        throw new AppError(404, `Vivienda con ID ${id} no encontrada`);
      }
    } catch (error) {
      return handleMongoError(error);
    }
  }
}

export const viviendaRepository = new ViviendaRepository();

export const findAll = (filters?: ViviendaFilters) => viviendaRepository.findAll(filters);
export const findById = (id: string) => viviendaRepository.findById(id);
export const findByCodigo = (codigo: string) => viviendaRepository.findByCodigo(codigo);
export const create = (dto: CreateViviendaDto) => viviendaRepository.create(dto);
export const update = (id: string, dto: UpdateViviendaDto) => viviendaRepository.update(id, dto);
export const remove = (id: string) => viviendaRepository.delete(id);
export const deleteVivienda = remove;
