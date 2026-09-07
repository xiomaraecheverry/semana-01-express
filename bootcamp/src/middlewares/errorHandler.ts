import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../errors/AppError';
import { logger } from '../config/logger';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isProduction = process.env.NODE_ENV === 'production';

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation Error',
      message: 'Datos de entrada inválidos',
      issues: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof AppError) {
    logger.warn(`Operational Error [${err.statusCode}]: ${err.message}`);
    res.status(err.statusCode).json({
      error: 'Application Error',
      message: err.message,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2025') {
      res.status(404).json({
        error: 'Not Found',
        message: 'Recurso no encontrado en la base de datos',
      });
      return;
    }
    if (err.code === 'P2002') {
      res.status(409).json({
        error: 'Conflict',
        message: 'Ya existe un registro con ese valor único',
      });
      return;
    }
  }

  const message = err instanceof Error ? err.message : 'Error interno del servidor';
  logger.error(`Unhandled Error: ${message}`, { error: err });

  res.status(500).json({
    error: 'Internal Server Error',
    message: isProduction ? 'Ocurrió un error inesperado' : message,
    ...(isProduction ? {} : { stack: err instanceof Error ? err.stack : undefined }),
  });
}
