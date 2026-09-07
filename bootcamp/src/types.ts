import type { IVivienda, EstadoVivienda } from './models/vivienda.model';
import type { ICooperativa } from './models/cooperativa.model';
import type { CreateViviendaDto, UpdateViviendaDto } from './schemas/viviendas.schema';
import type { CreateCooperativaDto, UpdateCooperativaDto } from './schemas/cooperativas.schema';

export type {
  IVivienda,
  ICooperativa,
  EstadoVivienda,
  CreateViviendaDto,
  UpdateViviendaDto,
  CreateCooperativaDto,
  UpdateCooperativaDto,
};

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

export interface PaginationParams {
  page: number;
  limit: number;
}
