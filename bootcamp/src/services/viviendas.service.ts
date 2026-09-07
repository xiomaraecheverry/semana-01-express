import * as repo from '../repositories/viviendas.repository';
import type { CreateViviendaDto, UpdateViviendaDto } from '../schemas/viviendas.schema';
import type { EstadoVivienda } from '../models/vivienda.model';

export async function getAll(page = 1, limit = 10, search?: string, estado?: EstadoVivienda, cooperativaId?: string) {
  return repo.findAll({ page, limit, search, estado, cooperativaId });
}

export async function getById(id: string) {
  return repo.findById(id);
}

export async function createVivienda(dto: CreateViviendaDto) {
  return repo.create(dto);
}

export async function updateVivienda(id: string, dto: UpdateViviendaDto) {
  return repo.update(id, dto);
}

export async function deleteVivienda(id: string) {
  return repo.remove(id);
}

export const findAll = (params: { page?: number; limit?: number; search?: string; estado?: EstadoVivienda; cooperativaId?: string } = {}) => {
  return repo.findAll(params);
};

export const findById = getById;
export const create = createVivienda;
export const update = updateVivienda;
export const remove = deleteVivienda;
