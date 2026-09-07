import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../errors/AppError';
import {
  ViviendaWithCooperativa,
  CreateViviendaDto,
  UpdateViviendaDto,
  PaginationParams,
  PaginatedResponse,
} from '../types';

export async function findAll(
  params: PaginationParams
): Promise<PaginatedResponse<ViviendaWithCooperativa>> {
  const { page, limit } = params;
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    prisma.vivienda.findMany({
      skip,
      take: limit,
      include: { cooperativa: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.vivienda.count(),
  ]);

  return {
    data,
    total,
    page,
    limit,
  };
}

export async function findById(id: string): Promise<ViviendaWithCooperativa | null> {
  return prisma.vivienda.findUnique({
    where: { id },
    include: { cooperativa: true },
  });
}

export async function create(dto: CreateViviendaDto): Promise<ViviendaWithCooperativa> {
  try {
    return await prisma.vivienda.create({
      data: {
        codigo: dto.codigo,
        direccion: dto.direccion,
        areaMetrosCuadrados: dto.areaMetrosCuadrados,
        valorEstimado: dto.valorEstimado,
        asociadoAsignado: dto.asociadoAsignado,
        estado: dto.estado,
        cooperativaId: dto.cooperativaId,
      },
      include: { cooperativa: true },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') {
        throw new AppError(409, `Ya existe una vivienda con el código '${dto.codigo}'`);
      }
      if (err.code === 'P2003') {
        throw new AppError(404, `La cooperativa con ID '${dto.cooperativaId}' no existe`);
      }
    }
    throw err;
  }
}

export async function update(
  id: string,
  dto: UpdateViviendaDto
): Promise<ViviendaWithCooperativa> {
  try {
    return await prisma.vivienda.update({
      where: { id },
      data: dto,
      include: { cooperativa: true },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2025') {
        throw new AppError(404, `Vivienda con ID '${id}' no encontrada`);
      }
      if (err.code === 'P2002') {
        throw new AppError(409, `Ya existe una vivienda con el código especificado`);
      }
      if (err.code === 'P2003') {
        throw new AppError(404, `La cooperativa con ID '${dto.cooperativaId}' no existe`);
      }
    }
    throw err;
  }
}

export async function remove(id: string): Promise<void> {
  try {
    await prisma.vivienda.delete({
      where: { id },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2025') {
        throw new AppError(404, `Vivienda con ID '${id}' no encontrada`);
      }
    }
    throw err;
  }
}
