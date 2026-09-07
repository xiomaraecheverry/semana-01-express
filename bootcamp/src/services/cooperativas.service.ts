import { Cooperativa } from '@prisma/client';
import * as repo from '../repositories/cooperativas.repository';
import { AppError } from '../errors/AppError';
import { CreateCooperativaDto, UpdateCooperativaDto } from '../schemas/cooperativas.schema';

export async function findAll(): Promise<Cooperativa[]> {
  return repo.findAll();
}

export async function findById(id: string): Promise<Cooperativa> {
  const coop = await repo.findById(id);
  if (!coop) {
    throw new AppError(404, `Cooperativa con ID '${id}' no encontrada`);
  }
  return coop;
}

export async function create(dto: CreateCooperativaDto): Promise<Cooperativa> {
  return repo.create(dto);
}

export async function update(id: string, dto: UpdateCooperativaDto): Promise<Cooperativa> {
  const exists = await repo.findById(id);
  if (!exists) {
    throw new AppError(404, `Cooperativa con ID '${id}' no encontrada`);
  }
  return repo.update(id, dto);
}

export async function remove(id: string): Promise<void> {
  const exists = await repo.findById(id);
  if (!exists) {
    throw new AppError(404, `Cooperativa con ID '${id}' no encontrada`);
  }
  await repo.remove(id);
}
