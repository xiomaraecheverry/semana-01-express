import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as service from '../services/cooperativas.service';
import {
  createCooperativaSchema,
  updateCooperativaSchema,
  CreateCooperativaDto,
  UpdateCooperativaDto,
} from '../schemas/cooperativas.schema';
import { idSchema } from '../schemas/viviendas.schema';
import { SingleResponse } from '../types';
import { Cooperativa } from '@prisma/client';

function formatIssues(error: z.ZodError): Array<{ field: string; message: string }> {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'id',
    message: issue.message,
  }));
}

export async function getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const cooperativas = await service.findAll();
    res.json({ data: cooperativas });
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = idSchema.safeParse(req.params.id);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: 'Parámetro inválido: el id debe ser un UUID válido',
        issues: formatIssues(parsed.error),
      });
      return;
    }
    const cooperativa = await service.findById(parsed.data);
    res.json({ data: cooperativa } satisfies SingleResponse<Cooperativa>);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = createCooperativaSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: 'Datos de entrada inválidos',
        issues: formatIssues(result.error),
      });
      return;
    }
    const dto: CreateCooperativaDto = result.data;
    const newCoop = await service.create(dto);
    res.status(201).json({ data: newCoop } satisfies SingleResponse<Cooperativa>);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsedId = idSchema.safeParse(req.params.id);
    if (!parsedId.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: 'Parámetro inválido: el id debe ser un UUID válido',
        issues: formatIssues(parsedId.error),
      });
      return;
    }
    const result = updateCooperativaSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: 'Datos de entrada inválidos',
        issues: formatIssues(result.error),
      });
      return;
    }
    const dto: UpdateCooperativaDto = result.data;
    const updatedCoop = await service.update(parsedId.data, dto);
    res.json({ data: updatedCoop } satisfies SingleResponse<Cooperativa>);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsedId = idSchema.safeParse(req.params.id);
    if (!parsedId.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: 'Parámetro inválido: el id debe ser un UUID válido',
        issues: formatIssues(parsedId.error),
      });
      return;
    }
    await service.remove(parsedId.data);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
