import {
  CreateViviendaDto,
  UpdateViviendaDto,
  ViviendaWithCooperativa,
  PaginatedResponse,
  PaginationParams,
} from '../types';
import * as repo from '../repositories/viviendas.repository';
import { AppError } from '../errors/AppError';

export async function findAll(
  params: PaginationParams
): Promise<PaginatedResponse<ViviendaWithCooperativa>> {
  return repo.findAll(params);
}

export async function findById(id: string): Promise<ViviendaWithCooperativa> {
  const vivienda = await repo.findById(id);
  if (!vivienda) {
    throw new AppError(404, `Vivienda con ID '${id}' no encontrada`);
  }
  return vivienda;
}

export async function create(dto: CreateViviendaDto): Promise<ViviendaWithCooperativa> {
  return repo.create(dto);
}

export async function update(
  id: string,
  dto: UpdateViviendaDto
): Promise<ViviendaWithCooperativa> {
  const exists = await repo.findById(id);
  if (!exists) {
    throw new AppError(404, `Vivienda con ID '${id}' no encontrada`);
  }
  return repo.update(id, dto);
}

export async function remove(id: string): Promise<void> {
  const exists = await repo.findById(id);
  if (!exists) {
    throw new AppError(404, `Vivienda con ID '${id}' no encontrada`);
  }
  await repo.remove(id);
}
