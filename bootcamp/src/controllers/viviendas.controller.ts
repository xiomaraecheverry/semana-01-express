import { Request, Response, NextFunction } from 'express';
import * as service from '../services/viviendas.service';
import { CreateViviendaDto, UpdateViviendaDto } from '../types';

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;

    const result = await service.findAll({ page, limit });

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = Number(req.params.id);

    const vivienda = await service.findById(id);

    if (!vivienda) {
      res.status(404).json({
        error: 'Not Found',
        message: `Vivienda con ID ${id} no encontrada`
      });
      return;
    }

    res.json({ data: vivienda });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dto = req.body as CreateViviendaDto;

    const newVivienda = await service.create(dto);

    res.status(201).json({ data: newVivienda });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = Number(req.params.id);
    const dto = req.body as UpdateViviendaDto;

    const updatedVivienda = await service.update(id, dto);

    if (!updatedVivienda) {
      res.status(404).json({
        error: 'Not Found',
        message: `Vivienda con ID ${id} no encontrada`
      });
      return;
    }

    res.json({ data: updatedVivienda });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = Number(req.params.id);

    const success = await service.remove(id);

    if (!success) {
      res.status(404).json({
        error: 'Not Found',
        message: `Vivienda con ID ${id} no encontrada`
      });
      return;
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
