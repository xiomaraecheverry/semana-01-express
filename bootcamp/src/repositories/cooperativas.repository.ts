import { Prisma, Cooperativa } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../errors/AppError';
import { CreateCooperativaDto, UpdateCooperativaDto } from '../schemas/cooperativas.schema';

export async function findAll(): Promise<Cooperativa[]> {
  return prisma.cooperativa.findMany({
    include: { viviendas: true },
    orderBy: { nombre: 'asc' },
  });
}

export async function findById(id: string): Promise<Cooperativa | null> {
  return prisma.cooperativa.findUnique({
    where: { id },
    include: { viviendas: true },
  });
}

export async function create(dto: CreateCooperativaDto): Promise<Cooperativa> {
  try {
    return await prisma.cooperativa.create({
      data: dto,
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') {
        throw new AppError(409, 'Ya existe una cooperativa con ese nombre o NIT');
      }
    }
    throw err;
  }
}

export async function update(id: string, dto: UpdateCooperativaDto): Promise<Cooperativa> {
  try {
    return await prisma.cooperativa.update({
      where: { id },
      data: dto,
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2025') {
        throw new AppError(404, `Cooperativa con ID '${id}' no encontrada`);
      }
      if (err.code === 'P2002') {
        throw new AppError(409, 'Ya existe una cooperativa con ese nombre o NIT');
      }
    }
    throw err;
  }
}

export async function remove(id: string): Promise<void> {
  try {
    await prisma.cooperativa.delete({
      where: { id },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2025') {
        throw new AppError(404, `Cooperativa con ID '${id}' no encontrada`);
      }
    }
    throw err;
  }
}
