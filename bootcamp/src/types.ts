export interface Vivienda {
  id: number;
  codigo: string;
  direccion: string;
  areaMetrosCuadrados: number;
  valorEstimado: number;
  asociadoAsignado: string | null;
  estado: 'Asignada' | 'Disponible';
  cooperativaId: string;
  createdAt: string;
}

import { CreateViviendaDto, UpdateViviendaDto } from './schemas/viviendas.schema';

export { CreateViviendaDto, UpdateViviendaDto };

// Contratos de respuesta (no cambiar nombres — son genéricos)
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
