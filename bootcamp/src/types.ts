export interface Vivienda {
  id: number;
  codigo: string;
  direccion: string;
  areaMetrosCuadrados: number;
  valorEstimado: number;
  asociadoAsignado: string | null;
  estado: 'Asignada' | 'Disponible';
  cooperativaId: string;
}

// DTO para la creación de vivienda (se omite el ID, que se genera automáticamente)
export type CreateViviendaDto = Omit<Vivienda, 'id'>;

// DTO para la actualización de vivienda (todos los campos son opcionales)
export type UpdateViviendaDto = Partial<CreateViviendaDto>;
