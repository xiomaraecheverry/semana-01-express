import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as service from '../services/viviendas.service';
import {
  createViviendaSchema,
  updateViviendaSchema,
  objectIdSchema,
  CreateViviendaDto,
  UpdateViviendaDto,
} from '../schemas/viviendas.schema';
import { EstadoVivienda } from '../models/vivienda.model';

function formatIssues(error: z.ZodError): Array<{ field: string; message: string }> {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'id',
    message: issue.message,
  }));
}

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Math.max(1, Number(req.query['page']) || 1);
    const limit = Math.max(1, Math.min(100, Number(req.query['limit']) || 10));
    const search = req.query['search'] as string | undefined;
    const estado = req.query['estado'] as EstadoVivienda | undefined;
    const cooperativaId = (req.query['cooperativaId'] ?? req.query['cooperativa']) as string | undefined;

    const result = await service.getAll(page, limit, search, estado, cooperativaId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = objectIdSchema.safeParse(req.params['id']);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: 'Parámetro inválido: el id debe ser un ObjectId válido de 24 caracteres',
        issues: formatIssues(parsed.error),
      });
      return;
    }
    const id = parsed.data;
    const vivienda = await service.getById(id);
    res.json(vivienda);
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
    const newVivienda = await service.createVivienda(dto);
    res.status(201).json(newVivienda);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsedId = objectIdSchema.safeParse(req.params['id']);
    if (!parsedId.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: 'Parámetro inválido: el id debe ser un ObjectId válido de 24 caracteres',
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
    const updatedVivienda = await service.updateVivienda(id, dto);
    res.json(updatedVivienda);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsedId = objectIdSchema.safeParse(req.params['id']);
    if (!parsedId.success) {
      res.status(400).json({
        error: 'Validation Error',
        message: 'Parámetro inválido: el id debe ser un ObjectId válido de 24 caracteres',
        issues: formatIssues(parsedId.error),
      });
      return;
    }
    const id = parsedId.data;
    await service.deleteVivienda(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
