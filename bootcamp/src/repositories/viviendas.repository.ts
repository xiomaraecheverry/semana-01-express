import { Vivienda, CreateViviendaDto, UpdateViviendaDto } from '../types';

const store: Vivienda[] = [
  {
    id: 1,
    codigo: "MZA-A-LOTE-01",
    direccion: "Calle 10 # 5-20, Manzana A",
    areaMetrosCuadrados: 72.5,
    valorEstimado: 135000000.0,
    asociadoAsignado: "María Fernanda Gómez (Asociada #2089)",
    estado: "Asignada",
    cooperativaId: "COP-01",
    createdAt: "2026-08-02T22:32:22.000Z"
  },
  {
    id: 2,
    codigo: "MZA-B-LOTE-14",
    direccion: "Carrera 15 # 8-45, Manzana B",
    areaMetrosCuadrados: 85.0,
    valorEstimado: 160000000.0,
    asociadoAsignado: "Carlos Mendoza (Asociado #1042)",
    estado: "Asignada",
    cooperativaId: "COP-02",
    createdAt: "2026-08-09T21:57:58.000Z"
  },
  {
    id: 3,
    codigo: "MZA-C-LOTE-05",
    direccion: "Avenida 4 # 12-30, Manzana C",
    areaMetrosCuadrados: 90.0,
    valorEstimado: 180000000.0,
    asociadoAsignado: null,
    estado: "Disponible",
    cooperativaId: "COP-03",
    createdAt: "2026-08-10T12:00:00.000Z"
  },
  {
    id: 4,
    codigo: "MZA-D-LOTE-09",
    direccion: "Calle 18 # 22-10, Manzana D",
    areaMetrosCuadrados: 65.0,
    valorEstimado: 120000000.0,
    asociadoAsignado: null,
    estado: "Disponible",
    cooperativaId: "COP-04",
    createdAt: "2026-08-11T12:00:00.000Z"
  }
];

let nextId = 5;

export async function findAll(): Promise<Vivienda[]> {
  return store.map(v => ({ ...v }));
}

export async function findById(id: number): Promise<Vivienda | undefined> {
  const vivienda = store.find(v => v.id === id);
  if (!vivienda) return undefined;
  return { ...vivienda };
}

export async function create(dto: CreateViviendaDto): Promise<Vivienda> {
  const newVivienda: Vivienda = {
    id: nextId++,
    ...dto,
    createdAt: new Date().toISOString()
  };
  store.push(newVivienda);
  return { ...newVivienda };
}

export async function update(id: number, dto: UpdateViviendaDto): Promise<Vivienda | undefined> {
  const index = store.findIndex(v => v.id === id);
  if (index === -1) return undefined;

  const cleanDto = Object.fromEntries(
    Object.entries(dto).filter(([_, value]) => value !== undefined)
  );

  store[index] = {
    ...store[index]!,
    ...cleanDto,
    id
  };

  return { ...store[index]! };
}

export async function remove(id: number): Promise<boolean> {
  const index = store.findIndex(v => v.id === id);
  if (index === -1) return false;
  store.splice(index, 1);
  return true;
}
