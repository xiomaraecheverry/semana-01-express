import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as service from '../services/viviendas.service';
import {
  createViviendaSchema,
  updateViviendaSchema,
  CreateViviendaDto,
  UpdateViviendaDto,
} from '../schemas/viviendas.schema';
import { SingleResponse, PaginatedResponse } from '../types';

// Schema para validar :id param
const idSchema = z.coerce.number().int().positive({
  message: 'El id debe ser un número entero positivo',
});

// Helper para extraer issues de un ZodError
function formatIssues(error: z.ZodError): Array<{ field: string; message: string }> {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'id',
    message: issue.message,
  }));
}

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;

    const result = await service.findAll({ page, limit });

    res.json(result satisfies PaginatedResponse<typeof result.data[number]>);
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
        message: 'Parámetro inválido',
        issues: formatIssues(parsed.error),
      });
      return;
    }
    const id = parsed.data;

    const vivienda = await service.findById(id);
    res.json({ data: vivienda } satisfies SingleResponse<typeof vivienda>);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = createViviendaSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: 'Datos de entrada inválidos',
        issues: formatIssues(result.error),
      });
      return;
    }
    const dto: CreateViviendaDto = result.data;

    const newVivienda = await service.create(dto);
    res.status(201).json({ data: newVivienda } satisfies SingleResponse<typeof newVivienda>);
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
        message: 'Parámetro inválido',
        issues: formatIssues(parsedId.error),
      });
      return;
    }
    const id = parsedId.data;

    const result = updateViviendaSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: 'Datos de entrada inválidos',
        issues: formatIssues(result.error),
      });
      return;
    }
    const dto: UpdateViviendaDto = result.data;

    const updatedVivienda = await service.update(id, dto);
    res.json({ data: updatedVivienda } satisfies SingleResponse<typeof updatedVivienda>);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = idSchema.safeParse(req.params.id);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: 'Parámetro inválido',
        issues: formatIssues(parsed.error),
      });
      return;
    }
    const id = parsed.data;

    await service.remove(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
