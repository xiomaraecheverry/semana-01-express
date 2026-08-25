import { CreateViviendaDto, UpdateViviendaDto, Vivienda, PaginatedResponse, PaginationParams } from '../types';
import * as repo from '../repositories/viviendas.repository';
import { AppError } from '../errors/AppError';

export async function findAll(params: PaginationParams): Promise<PaginatedResponse<Vivienda>> {
  const { page, limit } = params;
  const all = await repo.findAll();
  
  const start = (page - 1) * limit;
  const data = all.slice(start, start + limit);
  
  return {
    data,
    total: all.length,
    page,
    limit
  };
}

export async function findById(id: number): Promise<Vivienda> {
  const vivienda = await repo.findById(id);
  if (!vivienda) {
    throw new AppError(404, `Vivienda con ID ${id} no encontrada`);
  }
  return vivienda;
}

export async function create(dto: CreateViviendaDto): Promise<Vivienda> {
  return repo.create(dto);
}

export async function update(id: number, dto: UpdateViviendaDto): Promise<Vivienda> {
  const exists = await repo.findById(id);
  if (!exists) {
    throw new AppError(404, `Vivienda con ID ${id} no encontrada`);
  }
  const updated = await repo.update(id, dto);
  return updated!;
}

export async function remove(id: number): Promise<void> {
  const exists = await repo.findById(id);
  if (!exists) {
    throw new AppError(404, `Vivienda con ID ${id} no encontrada`);
  }
  await repo.remove(id);
}
