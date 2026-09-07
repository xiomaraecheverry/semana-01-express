import type { Vivienda, Cooperativa, EstadoVivienda, Prisma } from '@prisma/client';
import { CreateViviendaDto, UpdateViviendaDto } from './schemas/viviendas.schema';

export type { Vivienda, Cooperativa, EstadoVivienda };
export { CreateViviendaDto, UpdateViviendaDto };

// Tipo extendido que incluye la relación con Cooperativa
export type ViviendaWithCooperativa = Prisma.ViviendaGetPayload<{
  include: { cooperativa: true };
}>;

// Contratos genéricos de respuesta
export interface SingleResponse<T> {
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ErrorResponse {
  error: string;
  message: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}
