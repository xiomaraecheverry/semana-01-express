import type { Vivienda, CreateViviendaDto, UpdateViviendaDto } from './types';

// Store en memoria con 4 viviendas iniciales para preservar el requerimiento
const viviendas: Vivienda[] = [
  {
    id: 1,
    codigo: "MZA-A-LOTE-01",
    direccion: "Calle 10 # 5-20, Manzana A",
    areaMetrosCuadrados: 72.5,
    valorEstimado: 135000000.0,
    asociadoAsignado: "María Fernanda Gómez (Asociada #2089)",
    estado: "Asignada",
    cooperativaId: "COP-01"
  },
  {
    id: 2,
    codigo: "MZA-B-LOTE-14",
    direccion: "Carrera 15 # 8-45, Manzana B",
    areaMetrosCuadrados: 85.0,
    valorEstimado: 160000000.0,
    asociadoAsignado: "Carlos Mendoza (Asociado #1042)",
    estado: "Asignada",
    cooperativaId: "COP-02"
  },
  {
    id: 3,
    codigo: "MZA-C-LOTE-05",
    direccion: "Avenida 4 # 12-30, Manzana C",
    areaMetrosCuadrados: 90.0,
    valorEstimado: 180000000.0,
    asociadoAsignado: null,
    estado: "Disponible",
    cooperativaId: "COP-03"
  },
  {
    id: 4,
    codigo: "MZA-D-LOTE-09",
    direccion: "Calle 18 # 22-10, Manzana D",
    areaMetrosCuadrados: 65.0,
    valorEstimado: 120000000.0,
    asociadoAsignado: null,
    estado: "Disponible",
    cooperativaId: "COP-04"
  }
];

let nextId = 5;

// Obtener todas las viviendas
export function getAll(): Vivienda[] {
  return viviendas;
}

// Obtener vivienda por ID
export function getById(id: number): Vivienda | undefined {
  return viviendas.find(v => v.id === id);
}

// Crear una nueva vivienda
export function create(data: CreateViviendaDto): Vivienda {
  const newVivienda: Vivienda = {
    id: nextId++,
    ...data
  };
  viviendas.push(newVivienda);
  return newVivienda;
}

// Actualizar una vivienda existente
export function update(id: number, data: UpdateViviendaDto): Vivienda | undefined {
  const index = viviendas.findIndex(v => v.id === id);
  if (index === -1) {
    return undefined;
  }
  
  // Filtrar las propiedades undefined de data para evitar sobrescribir con undefined
  const cleanData = Object.fromEntries(
    Object.entries(data).filter(([_, value]) => value !== undefined)
  );

  const updatedVivienda: Vivienda = {
    ...viviendas[index],
    ...cleanData,
    id // El ID original no debe cambiar
  };
  
  viviendas[index] = updatedVivienda;
  return updatedVivienda;
}

// Eliminar una vivienda
export function remove(id: number): boolean {
  const index = viviendas.findIndex(v => v.id === id);
  if (index === -1) {
    return false;
  }
  viviendas.splice(index, 1);
  return true;
}
