import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as service from '../services/cooperativas.service';
import {
  createCooperativaSchema,
  updateCooperativaSchema,
  objectIdSchema,
  CreateCooperativaDto,
  UpdateCooperativaDto,
} from '../schemas/cooperativas.schema';

function formatIssues(error: z.ZodError): Array<{ field: string; message: string }> {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'id',
    message: issue.message,
  }));
}

export async function getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const cooperativas = await service.getAll();
    res.json(cooperativas);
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
    const cooperativa = await service.getById(parsed.data);
    res.json(cooperativa);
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
    const newCoop = await service.createCooperativa(dto);
    res.status(201).json(newCoop);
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
    const updatedCoop = await service.updateCooperativa(parsedId.data, dto);
    res.json(updatedCoop);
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
    await service.deleteCooperativa(parsedId.data);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
