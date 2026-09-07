import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import mongoose from 'mongoose';
import { AppError } from '../errors/AppError';
import { logger } from '../config/logger';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isProduction = process.env['NODE_ENV'] === 'production';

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

  // Mongoose CastError (ID inválido)
  if (err instanceof mongoose.Error.CastError) {
    logger.warn(`CastError: ${err.message}`);
    res.status(400).json({
      error: 'Bad Request',
      message: `ID inválido: ${err.value}`,
    });
    return;
  }

  // MongoDB 11000 Duplicate Key Error
  if (err && typeof err === 'object' && 'code' in err && (err as { code: number }).code === 11000) {
    const keyPattern = (err as { keyPattern?: Record<string, unknown> }).keyPattern;
    const field = keyPattern ? Object.keys(keyPattern)[0] : 'campo único';
    logger.warn(`DuplicateKeyError (11000): campo duplicado ${field}`);
    res.status(409).json({
      error: 'Conflict',
      message: `Conflicto: Ya existe un registro con ese valor en el campo ${field}`,
    });
    return;
  }

  // Mongoose ValidationError
  if (err instanceof mongoose.Error.ValidationError) {
    logger.warn(`Mongoose ValidationError: ${err.message}`);
    res.status(400).json({
      error: 'Validation Error',
      message: err.message,
    });
    return;
  }

  const message = err instanceof Error ? err.message : 'Error interno del servidor';
  logger.error(`Unhandled Error: ${message}`, { error: err });

  res.status(500).json({
    error: 'Internal Server Error',
    message: isProduction ? 'Ocurrió un error inesperado' : message,
    ...(isProduction ? {} : { stack: err instanceof Error ? err.stack : undefined }),
  });
}
