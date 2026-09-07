import * as repo from '../repositories/cooperativas.repository';
import type { CreateCooperativaDto, UpdateCooperativaDto } from '../schemas/cooperativas.schema';

export async function getAll() {
  return repo.findAll();
}

export async function getById(id: string) {
  return repo.findById(id);
}

export async function createCooperativa(dto: CreateCooperativaDto) {
  return repo.create(dto);
}

export async function updateCooperativa(id: string, dto: UpdateCooperativaDto) {
  return repo.update(id, dto);
}

export async function deleteCooperativa(id: string) {
  return repo.remove(id);
}

export const findAll = getAll;
export const findById = getById;
export const create = createCooperativa;
export const update = updateCooperativa;
export const remove = deleteCooperativa;
