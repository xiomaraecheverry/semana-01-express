import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as service from '../services/viviendas.service';
import {
  createViviendaSchema,
  updateViviendaSchema,
  idSchema,
  CreateViviendaDto,
  UpdateViviendaDto,
} from '../schemas/viviendas.schema';
import { SingleResponse, PaginatedResponse, ViviendaWithCooperativa } from '../types';

// Helper para extraer issues de un ZodError
function formatIssues(error: z.ZodError): Array<{ field: string; message: string }> {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'id',
    message: issue.message,
  }));
}

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 10);

    const result = await service.findAll({ page, limit });

    res.json(result satisfies PaginatedResponse<ViviendaWithCooperativa>);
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
    const id = parsed.data;

    const vivienda = await service.findById(id);
    res.json({ data: vivienda } satisfies SingleResponse<ViviendaWithCooperativa>);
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
    res.status(201).json({ data: newVivienda } satisfies SingleResponse<ViviendaWithCooperativa>);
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
    res.json({ data: updatedVivienda } satisfies SingleResponse<ViviendaWithCooperativa>);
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
        message: 'Parámetro inválido: el id debe ser un UUID válido',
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
